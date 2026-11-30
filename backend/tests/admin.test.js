import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, createUser, createRequest, pool } from './helpers.js';

describe('Admin & Agent Lists', () => {
  let admin;
  let employee;
  let agent1;
  let agent2;

  before(async () => {
    admin = await createUser({ role: 'admin', label: 'admin' });
    employee = await createUser({ role: 'employee', label: 'emp' });
    agent1 = await createUser({ role: 'agent', department: 'IT', label: 'ag1' });
    agent2 = await createUser({ role: 'agent', department: 'IT', label: 'ag2' });
  });

  after(async () => {
    await pool.end();
  });

  it('lets an admin reassign a request to another agent in the same department', async () => {
    const created = await createRequest(employee.token);
    const id = created.data.id;
    await api('POST', `/api/requests/${id}/claim`, { token: agent1.token });

    const res = await api('PATCH', `/api/requests/${id}/reassign`, {
      token: admin.token,
      body: { newAgentId: agent2.id }
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.assigned_to, agent2.id);
  });

  it('blocks reassign to an agent in a different department', async () => {
    const hrAgent = await createUser({ role: 'agent', department: 'HR', label: 'hr' });
    const created = await createRequest(employee.token);
    const id = created.data.id;
    await api('POST', `/api/requests/${id}/claim`, { token: agent1.token });

    const res = await api('PATCH', `/api/requests/${id}/reassign`, {
      token: admin.token,
      body: { newAgentId: hrAgent.id }
    });
    assert.equal(res.status, 400);
  });

  it('lets an agent view their assigned requests', async () => {
    const created = await createRequest(employee.token);
    const id = created.data.id;
    await api('POST', `/api/requests/${id}/claim`, { token: agent1.token });

    const res = await api('GET', '/api/requests/assigned', { token: agent1.token });
    assert.equal(res.status, 200);
    assert.ok(res.data.length > 0);
  });

  it('lets an admin view all requests and dashboard stats', async () => {
    const all = await api('GET', '/api/requests/all', { token: admin.token });
    assert.equal(all.status, 200);
    assert.ok(all.data.length > 0);

    const stats = await api('GET', '/api/requests/dashboard', { token: admin.token });
    assert.equal(stats.status, 200);
    assert.ok(Array.isArray(stats.data.statuses));
    assert.equal(typeof stats.data.breachedCount, 'number');
    assert.ok(Array.isArray(stats.data.agentWorkload));
  });
});