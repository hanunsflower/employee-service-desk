

import pool from '../../db/db.js';

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// --- PIECE 1: CREATE, CLAIM, STATUS MOVES ---

export async function createRequestForUser(userId, { categoryId, priority, title, description }, db = pool) {
  const client = await db.connect();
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
      [Number(userId), Number(categoryId), cat.rows[0].department_id, priority, title, description,
       String(sla.rows[0].resolution_hours)]
    );
    const request = result.rows[0];

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, details)
       VALUES ($1, 'request_created', 'request', $2, $3::jsonb)`,
      [Number(userId), request.id, JSON.stringify({ priority, departmentId: request.department_id })]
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

export async function claimRequestForAgent(requestId, agent, db = pool) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const found = await client.query(
      'SELECT id, department_id, status FROM requests WHERE id = $1 FOR UPDATE',
      [Number(requestId)]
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
      [Number(agent.id), Number(requestId)]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id)
       VALUES ($1, 'request_claimed', 'request', $2)`,
      [Number(agent.id), Number(requestId)]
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

export async function changeRequestStatus(requestId, user, newStatus, db = pool) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const found = await client.query(
      'SELECT id, requester_id, assigned_to, status FROM requests WHERE id = $1 FOR UPDATE',
      [Number(requestId)]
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

    const updated = await client.query(
      `UPDATE requests
       SET status = $1::varchar,
           updated_at = now(),
           resolved_at = CASE WHEN $1::varchar = 'resolved' THEN now()
                              WHEN $1::varchar = 'in_progress' THEN NULL
                              ELSE resolved_at END
       WHERE id = $2
       RETURNING id, status, assigned_to, due_at, resolved_at`,
      [newStatus, Number(requestId)]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, details)
       VALUES ($1, 'request_status_changed', 'request', $2, $3::jsonb)`,
      [Number(user.id), Number(requestId), JSON.stringify({ from: row.status, to: newStatus })]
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

// --- PIECE 2: REQUEST DETAIL & COMMENTS ---

export async function getRequestById(requestId, user, db = pool) {
  const client = await db.connect();
  try {
    const result = await client.query(
      `SELECT r.id, r.title, r.description, r.priority, r.status, r.due_at, r.created_at, r.department_id, 
              c.name AS category, d.name AS department, 
              req.full_name AS requester_name, req.id AS requester_id,
              ag.full_name AS assignee_name, ag.id AS assignee_id,
              (r.due_at < now() AND r.status NOT IN ('resolved','closed','cancelled')) AS breached
       FROM requests r
       JOIN categories c ON c.id = r.category_id
       JOIN departments d ON d.id = r.department_id
       JOIN users req ON req.id = r.requester_id
       LEFT JOIN users ag ON ag.id = r.assigned_to
       WHERE r.id = $1`,
      [Number(requestId)]
    );

    const row = result.rows[0];
    if (!row) throw httpError(404, 'Request not found');

    // Employees may only access their own requests. Agents are restricted to
    // requests belonging to their department, even when an ID is guessed.
    // Admins retain cross-department visibility for operational oversight.
    if (
      (user.role === 'employee' && Number(row.requester_id) !== Number(user.id)) ||
      (user.role === 'agent' && Number(row.department_id) !== Number(user.departmentId))
    ) {
      throw httpError(404, 'Request not found');
    }

    return row;
  } finally {
    client.release();
  }
}

export async function getRequestComments(requestId, user, db = pool) {
  await getRequestById(requestId, user, db);

  const client = await db.connect();
  try {
    // FIXED: Changed 'comments' to 'request_comments' to match your migration
    const result = await client.query(
      `SELECT c.id, c.body, c.created_at, u.full_name AS author_name, u.role AS author_role
       FROM request_comments c
       JOIN users u ON u.id = c.author_id
       WHERE c.request_id = $1
       ORDER BY c.created_at ASC`,
      [Number(requestId)]
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export async function addComment(requestId, user, body, db = pool) {
  await getRequestById(requestId, user, db);

  if (typeof body !== 'string' || body.trim().length === 0) {
    throw httpError(400, 'Comment body cannot be empty');
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    
    // FIXED: Changed 'comments' to 'request_comments' to match your migration
    const result = await client.query(
      `INSERT INTO request_comments (request_id, author_id, body)
       VALUES ($1, $2, $3)
       RETURNING id, body, created_at`,
      [Number(requestId), Number(user.id), body.trim()]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, details)
       VALUES ($1, 'request_comment_added', 'request', $2, $3::jsonb)`,
      [Number(user.id), Number(requestId), JSON.stringify({ commentId: result.rows[0].id })]
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// --- PIECE 3: ADMIN & AGENT LISTS, REASSIGN, DASHBOARD ---

export async function reassignRequest(requestId, adminUser, newAgentId, db = pool) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    // Check request exists and is assigned
    const found = await client.query(
      'SELECT id, department_id, status, assigned_to FROM requests WHERE id = $1 FOR UPDATE',
      [Number(requestId)]
    );
    const row = found.rows[0];
    if (!row) throw httpError(404, 'Request not found');
    if (row.status !== 'assigned' && row.status !== 'in_progress') {
      throw httpError(409, `Cannot reassign a request that is ${row.status}`);
    }

    // Check new agent exists, is an agent, and is in the same department
    const agent = await client.query(
      'SELECT id, department_id, role FROM users WHERE id = $1 AND status = $2',
      [Number(newAgentId), 'approved']
    );
    const agentRow = agent.rows[0];
    if (!agentRow || agentRow.role !== 'agent') {
      throw httpError(400, 'New assignee must be an approved agent');
    }
    if (Number(agentRow.department_id) !== Number(row.department_id)) {
      throw httpError(400, 'Agent must belong to the same department as the request');
    }

    const updated = await client.query(
      `UPDATE requests
       SET assigned_to = $1, updated_at = now()
       WHERE id = $2
       RETURNING id, status, assigned_to, due_at`,
      [Number(newAgentId), Number(requestId)]
    );

    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity, entity_id, details)
       VALUES ($1, 'request_reassigned', 'request', $2, $3::jsonb)`,
      [Number(adminUser.id), Number(requestId), JSON.stringify({ from: row.assigned_to, to: newAgentId })]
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

export async function listAllRequests(db = pool) {
  const client = await db.connect();
  try {
    const result = await client.query(
      `SELECT r.id, r.title, r.priority, r.status, r.due_at, r.created_at,
              c.name AS category, d.name AS department,
              req.full_name AS requester_name,
              ag.full_name AS assignee_name,
              (r.due_at < now() AND r.status NOT IN ('resolved','closed','cancelled')) AS breached
       FROM requests r
       JOIN categories c ON c.id = r.category_id
       JOIN departments d ON d.id = r.department_id
       JOIN users req ON req.id = r.requester_id
       LEFT JOIN users ag ON ag.id = r.assigned_to
       ORDER BY r.created_at DESC`
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export async function getAgentAssigned(agentId, db = pool) {
  const client = await db.connect();
  try {
    const result = await client.query(
      `SELECT r.id, r.title, r.priority, r.status, r.due_at, r.created_at,
              c.name AS category, req.full_name AS requester_name,
              (r.due_at < now() AND r.status NOT IN ('resolved','closed','cancelled')) AS breached
       FROM requests r
       JOIN categories c ON c.id = r.category_id
       JOIN users req ON req.id = r.requester_id
       WHERE r.assigned_to = $1 AND r.status NOT IN ('closed', 'cancelled')
       ORDER BY r.due_at ASC`,
      [Number(agentId)]
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export async function getDashboardStats(db = pool) {
  const client = await db.connect();
  try {
    const counts = await client.query(
      `SELECT status, COUNT(*)::int AS count FROM requests GROUP BY status`
    );
    const breached = await client.query(
      `SELECT COUNT(*)::int AS count FROM requests
       WHERE due_at < now() AND status NOT IN ('resolved','closed','cancelled')`
    );
    const workload = await client.query(
      `SELECT u.full_name, d.name AS department, COUNT(r.id)::int AS open_requests
       FROM users u
       JOIN departments d ON d.id = u.department_id
       LEFT JOIN requests r ON r.assigned_to = u.id AND r.status NOT IN ('resolved','closed','cancelled')
       WHERE u.role = 'agent' AND u.status = 'approved'
       GROUP BY u.id, u.full_name, d.name
       ORDER BY open_requests DESC`
    );

    return {
      statuses: counts.rows,
      breachedCount: breached.rows[0].count,
      agentWorkload: workload.rows,
    };
  } finally {
    client.release();
  }
}

export async function getRequestActivity(requestId, user, db = pool) {
  await getRequestById(requestId, user, db);

  const client = await db.connect();
  try {
    const result = await client.query(
      `SELECT a.id, a.action, a.details, a.created_at,
              u.full_name AS actor_name, u.role AS actor_role
       FROM audit_logs a
       LEFT JOIN users u ON u.id = a.actor_id
       WHERE a.entity = 'request' AND a.entity_id = $1
       ORDER BY a.created_at ASC, a.id ASC`,
      [Number(requestId)]
    );
    return result.rows;
  } finally {
    client.release();
  }
}
