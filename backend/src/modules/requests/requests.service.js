import pool from '../../db/db.js';

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export async function createRequestForUser(userId, { categoryId, priority, title, description }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cat = await client.query(
      'SELECT id, department_id FROM categories WHERE id = $1 AND is_active = true',
      [categoryId]
    );
    if (cat.rows.length === 0) throw httpError(400, 'Unknown or inactive category');

    const sla = await client.query(
      'SELECT resolution_hours FROM sla_policies WHERE priority = $1',
      [priority]
    );
    if (sla.rows.length === 0) throw httpError(400, 'Unknown priority');

    const result = await client.query(
      `INSERT INTO requests
         (requester_id, category_id, department_id, priority, title, description, due_at)
       VALUES ($1, $2, $3, $4, $5, $6, now() + ($7 || ' hours')::interval)
       RETURNING id, status, department_id, priority, title, due_at, created_at`,
      [userId, categoryId, cat.rows[0].department_id, priority, title, description,
       String(sla.rows[0].resolution_hours)]
    );
    const request = result.rows[0];

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, details)
       VALUES ($1, 'request_created', 'request', $2, $3::jsonb)`,
      [userId, request.id, JSON.stringify({ priority, departmentId: request.department_id })]
    );

    await client.query('COMMIT');
    return request;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function claimRequestForAgent(requestId, agent) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const found = await client.query(
      'SELECT id, department_id, status FROM requests WHERE id = $1 FOR UPDATE',
      [requestId]
    );
    const row = found.rows[0];

    if (!row || Number(row.department_id) !== Number(agent.departmentId)) {
      throw httpError(404, 'Request not found');
    }
    if (row.status !== 'open') {
      throw httpError(409, `Request is already ${row.status}`);
    }

    const updated = await client.query(
      `UPDATE requests
       SET status = 'assigned', assigned_to = $1, updated_at = now()
       WHERE id = $2
       RETURNING id, status, assigned_to, due_at`,
      [agent.id, requestId]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id)
       VALUES ($1, 'request_claimed', 'request', $2)`,
      [agent.id, requestId]
    );

    await client.query('COMMIT');
    return updated.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

const MOVES = [
  { role: 'agent',    from: 'assigned',    to: 'in_progress' },
  { role: 'agent',    from: 'in_progress', to: 'resolved' },
  { role: 'employee', from: 'open',        to: 'cancelled' },
  { role: 'employee', from: 'resolved',    to: 'closed' },
  { role: 'employee', from: 'resolved',    to: 'in_progress' },
];

export async function changeRequestStatus(requestId, user, newStatus) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const found = await client.query(
      'SELECT id, requester_id, assigned_to, status FROM requests WHERE id = $1 FOR UPDATE',
      [requestId]
    );
    const row = found.rows[0];

    const isOwner =
      row &&
      ((user.role === 'employee' && Number(row.requester_id) === Number(user.id)) ||
       (user.role === 'agent' && Number(row.assigned_to) === Number(user.id)));
       
    if (!isOwner) throw httpError(404, 'Request not found');

    const allowed = MOVES.some(
      (m) => m.role === user.role && m.from === row.status && m.to === newStatus
    );
    if (!allowed) {
      throw httpError(409, `A request that is ${row.status} cannot move to ${newStatus}`);
    }

    // FIX: Cast $1 explicitly to varchar in all three places to resolve type conflict
    const updated = await client.query(
      `UPDATE requests
       SET status = $1::varchar,
           updated_at = now(),
           resolved_at = CASE WHEN $1::varchar = 'resolved' THEN now()
                              WHEN $1::varchar = 'in_progress' THEN NULL
                              ELSE resolved_at END
       WHERE id = $2
       RETURNING id, status, assigned_to, due_at, resolved_at`,
      [newStatus, requestId]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, details)
       VALUES ($1, 'request_status_changed', 'request', $2, $3::jsonb)`,
      [user.id, requestId, JSON.stringify({ from: row.status, to: newStatus })]
    );

    await client.query('COMMIT');
    return updated.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}