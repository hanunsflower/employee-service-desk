
import { 
  createRequestForUser, 
  claimRequestForAgent, 
  changeRequestStatus,
  getRequestById,
  getRequestComments,
  getRequestActivity,
  addComment,
  reassignRequest,        // <-- NEW
  listAllRequests,        // <-- NEW
  getAgentAssigned,       // <-- NEW
  getDashboardStats
} from './requests.service.js';

const PRIORITIES = ['urgent', 'high', 'medium', 'low'];
const STATUSES = ['open', 'assigned', 'in_progress', 'resolved', 'closed', 'cancelled'];

export async function listCategories(req, res) {
  try {
    const result = await req.db.query(
      `SELECT c.id, c.name, d.name AS department
       FROM categories c JOIN departments d ON d.id = c.department_id
       WHERE c.is_active = true
       ORDER BY d.name, c.name`
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function createRequest(req, res) {
  const { categoryId, priority, title, description } = req.body ?? {};

  if (!Number.isInteger(categoryId)) return res.status(400).json({ error: 'categoryId must be an integer' });
  if (!PRIORITIES.includes(priority)) return res.status(400).json({ error: 'priority must be urgent, high, medium or low' });
  if (typeof title !== 'string' || title.trim().length < 3 || title.length > 200) return res.status(400).json({ error: 'title must be 3 to 200 characters' });
  if (typeof description !== 'string' || description.trim().length < 5) return res.status(400).json({ error: 'description must be at least 5 characters' });

  try {
    const request = await createRequestForUser(req.user.id, {
      categoryId, priority, title: title.trim(), description: description.trim(),
    }, req.db);
    res.status(201).json(request);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listMyRequests(req, res) {
  try {
    const result = await req.db.query(
      `SELECT r.id, r.title, r.description, r.priority, r.status, r.due_at, r.created_at,
              c.name AS category, d.name AS department, u.full_name AS assignee,
              (r.due_at < now() AND r.status NOT IN ('resolved','closed','cancelled')) AS breached
       FROM requests r
       JOIN categories c ON c.id = r.category_id
       JOIN departments d ON d.id = r.department_id
       LEFT JOIN users u ON u.id = r.assigned_to
       WHERE r.requester_id = $1
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listQueue(req, res) {
  try {
    const result = await req.db.query(
      `SELECT r.id, r.title, r.description, r.priority, r.status, r.due_at, r.created_at,
              c.name AS category, u.full_name AS requester,
              (r.due_at < now()) AS breached
       FROM requests r
       JOIN categories c ON c.id = r.category_id
       JOIN users u ON u.id = r.requester_id
       WHERE r.department_id = $1 AND r.status = 'open'
       ORDER BY r.due_at`,
      [req.user.departmentId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function claimRequest(req, res) {
  const { id } = req.params;
  if (!Number.isInteger(Number(id))) return res.status(400).json({ error: 'id must be a number' });

  try {
    const claimed = await claimRequestForAgent(Number(id), {
      id: req.user.id,
      departmentId: req.user.departmentId,
    }, req.db);
    res.json(claimed);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function changeStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body ?? {};

  if (!Number.isInteger(Number(id))) return res.status(400).json({ error: 'id must be a number' });
  if (!STATUSES.includes(status)) return res.status(400).json({ error: `status must be one of: ${STATUSES.join(', ')}` });

  try {
    const updated = await changeRequestStatus(Number(id), req.user, status, req.db);
    res.json(updated);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function getDetail(req, res) {
  const { id } = req.params;
  if (!Number.isInteger(Number(id))) return res.status(400).json({ error: 'id must be a number' });

  try {
    const request = await getRequestById(Number(id), req.user, req.db);
    res.json(request);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listComments(req, res) {
  const { id } = req.params;
  if (!Number.isInteger(Number(id))) return res.status(400).json({ error: 'id must be a number' });

  try {
    const comments = await getRequestComments(Number(id), req.user, req.db);
    res.json(comments);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function postComment(req, res) {
  const { id } = req.params;
  const { body } = req.body ?? {};
  if (!Number.isInteger(Number(id))) return res.status(400).json({ error: 'id must be a number' });

  try {
    const comment = await addComment(Number(id), req.user, body, req.db);
    res.status(201).json(comment);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

// --- PIECE 3: ADMIN & AGENT LISTS ---

export async function reassign(req, res) {
  const { id } = req.params;
  const { newAgentId } = req.body ?? {};

  if (!Number.isInteger(Number(id))) return res.status(400).json({ error: 'id must be a number' });
  if (!Number.isInteger(Number(newAgentId))) return res.status(400).json({ error: 'newAgentId must be a number' });

  try {
    const updated = await reassignRequest(Number(id), req.user, Number(newAgentId), req.db);
    res.json(updated);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listAll(req, res) {
  try {
    const rows = await listAllRequests(req.db);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listAssigned(req, res) {
  try {
    const rows = await getAgentAssigned(req.user.id, req.db);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function dashboard(req, res) {
  try {
    const stats = await getDashboardStats(req.db);
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function listActivity(req, res) {
  const { id } = req.params;
  if (!Number.isInteger(Number(id))) return res.status(400).json({ error: 'id must be a number' });

  try {
    const activity = await getRequestActivity(Number(id), req.user, req.db);
    res.json(activity);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}
