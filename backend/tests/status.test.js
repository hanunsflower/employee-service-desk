import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, createUser, createRequest, pool } from './helpers.js';

describe('Request status moves', () => {
  let employee;
  let otherEmployee;
  let agent;
  let otherAgent;

  before(async () => {
    employee = await createUser({ role: 'employee', label: 'stemp' });
    otherEmployee = await createUser({ role: 'employee', label: 'stother' });
    agent = await createUser({ role: 'agent', department: 'IT', label: 'stagent' });
    otherAgent = await createUser({ role: 'agent', department: 'IT', label: 'stagent2' });
  });

  after(async () => {
    await pool.end();
  });

  const move = (id, token, status) =>
    api('PATCH', `/api/requests/${id}/status`, { token, body: { status } });

  // Creates a request and has `agent` claim it
  async function claimed() {
    const created = await createRequest(employee.token);
    const id = created.data.id;
    await api('POST', `/api/requests/${id}/claim`, { token: agent.token });
    return id;
  }

  it('runs the full lifecycle: assigned, in_progress, resolved, closed', async () => {
    const id = await claimed();
    assert.equal((await move(id, agent.token, 'in_progress')).status, 200);
    const resolved = await move(id, agent.token, 'resolved');
    assert.equal(resolved.status, 200);
    assert.ok(resolved.data.resolved_at);
    const closed = await move(id, employee.token, 'closed');
    assert.equal(closed.status, 200);
    assert.equal(closed.data.status, 'closed');
  });

  it('lets the employee reopen a resolved request', async () => {
    const id = await claimed();
    await move(id, agent.token, 'in_progress');
    await move(id, agent.token, 'resolved');
    const reopened = await move(id, employee.token, 'in_progress');
    assert.equal(reopened.status, 200);
    assert.equal(reopened.data.resolved_at, null);
  });

  it('lets the employee cancel only while open', async () => {
    const open = await createRequest(employee.token);
    assert.equal((await move(open.data.id, employee.token, 'cancelled')).status, 200);

    const id = await claimed();
    assert.equal((await move(id, employee.token, 'cancelled')).status, 409);
  });

  it('refuses a move that skips a step (409)', async () => {
    const id = await claimed();
    assert.equal((await move(id, agent.token, 'resolved')).status, 409);
  });

  it('refuses a closed request moving again (409)', async () => {
    const id = await claimed();
    await move(id, agent.token, 'in_progress');
    await move(id, agent.token, 'resolved');
    await move(id, employee.token, 'closed');
    assert.equal((await move(id, employee.token, 'in_progress')).status, 409);
  });

  it('hides the request from people who do not own it (404)', async () => {
    const id = await claimed();
    assert.equal((await move(id, otherAgent.token, 'in_progress')).status, 404);
    assert.equal((await move(id, otherEmployee.token, 'cancelled')).status, 404);
  });

  it('stops an employee doing agent moves and the reverse (409)', async () => {
    const id = await claimed();
    assert.equal((await move(id, employee.token, 'in_progress')).status, 409);
    await move(id, agent.token, 'in_progress');
    await move(id, agent.token, 'resolved');
    assert.equal((await move(id, agent.token, 'closed')).status, 409);
  });

  it('rejects an unknown status (400)', async () => {
    const id = await claimed();
    assert.equal((await move(id, agent.token, 'banana')).status, 400);
  });

  it('records each move in the audit log', async () => {
    const id = await claimed();
    await move(id, agent.token, 'in_progress');
    const { rows } = await pool.query(
      `SELECT details FROM audit_logs
       WHERE entity = 'request' AND entity_id = $1 AND action = 'request_status_changed'`,
      [id]
    );
    assert.equal(rows.length, 1);
    assert.deepEqual(rows[0].details, { from: 'assigned', to: 'in_progress' });
  });
});