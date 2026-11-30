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

    // Department and deadline are decided here, from the data (routing + SLA snapshot)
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
       VALUES ($1, 'request_created', 'request', $2, $3)`,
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

    // The lock makes a second agent wait, then see the new status
    const found = await client.query(
      'SELECT id, department_id, status FROM requests WHERE id = $1 FOR UPDATE',
      [requestId]
    );
    const row = found.rows[0];

    // Same answer for "missing" and "other department": do not reveal other queues
    if (!row || row.department_id !== agent.departmentId) {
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