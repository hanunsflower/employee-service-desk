import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, createUser, createRequest, pool } from './helpers.js';

describe('Claiming requests', () => {
  let employee;
  let itAgentA;
  let itAgentB;
  let hrAgent;

  before(async () => {
    employee = await createUser({ role: 'employee', label: 'emp' });
    itAgentA = await createUser({ role: 'agent', department: 'IT', label: 'itA' });
    itAgentB = await createUser({ role: 'agent', department: 'IT', label: 'itB' });
    hrAgent = await createUser({ role: 'agent', department: 'HR', label: 'hr' });
  });

  after(async () => {
    await pool.end();
  });

  it('lets an agent claim an open request in their department (200)', async () => {
    const created = await createRequest(employee.token);
    const { status, data } = await api('POST', `/api/requests/${created.data.id}/claim`, {
      token: itAgentA.token,
    });
    assert.equal(status, 200);
    assert.equal(data.status, 'assigned');
    assert.equal(data.assigned_to, itAgentA.id);
  });

  it('refuses a second claim on the same request (409)', async () => {
    const created = await createRequest(employee.token);
    const id = created.data.id;
    await api('POST', `/api/requests/${id}/claim`, { token: itAgentA.token });
    const second = await api('POST', `/api/requests/${id}/claim`, { token: itAgentB.token });
    assert.equal(second.status, 409);
  });

  it('lets only one of two simultaneous agents claim the request', async () => {
    const created = await createRequest(employee.token);
    const id = created.data.id;

    // Both agents claim at the same moment
    const results = await Promise.all([
      api('POST', `/api/requests/${id}/claim`, { token: itAgentA.token }),
      api('POST', `/api/requests/${id}/claim`, { token: itAgentB.token }),
    ]);
    const statuses = results.map((r) => r.status).sort();
    assert.deepEqual(statuses, [200, 409]);

    // The database agrees: exactly one owner
    const { rows } = await pool.query('SELECT status, assigned_to FROM requests WHERE id = $1', [id]);
    assert.equal(rows[0].status, 'assigned');
    assert.ok([itAgentA.id, itAgentB.id].includes(rows[0].assigned_to));
  });

  it('hides other departments: an HR agent gets 404 on an IT request', async () => {
    const created = await createRequest(employee.token);
    const id = created.data.id;
    const { status } = await api('POST', `/api/requests/${id}/claim`, { token: hrAgent.token });
    assert.equal(status, 404);

    const { rows } = await pool.query('SELECT status, assigned_to FROM requests WHERE id = $1', [id]);
    assert.equal(rows[0].status, 'open');
    assert.equal(rows[0].assigned_to, null);
  });

  it('keeps other departments out of the queue', async () => {
    const created = await createRequest(employee.token, { categoryId: 4, priority: 'low', title: 'Leave balance' });
    const id = created.data.id;

    const hrQueue = await api('GET', '/api/requests/queue', { token: hrAgent.token });
    const itQueue = await api('GET', '/api/requests/queue', { token: itAgentA.token });
    assert.ok(hrQueue.data.some((r) => r.id === id));
    assert.ok(!itQueue.data.some((r) => r.id === id));
  });

  it('blocks an employee from claiming (403)', async () => {
    const created = await createRequest(employee.token);
    const { status } = await api('POST', `/api/requests/${created.data.id}/claim`, {
      token: employee.token,
    });
    assert.equal(status, 403);
  });
});