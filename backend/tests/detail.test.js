import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, createUser, createRequest, pool } from './helpers.js';

describe('Request Detail and Comments', () => {
  let employee;
  let agent;
  let otherDepartmentAgent;
  let otherEmployee;
  let requestId;

  before(async () => {
    employee = await createUser({ role: 'employee', label: 'demp' });
    otherEmployee = await createUser({ role: 'employee', label: 'dother' });
    agent = await createUser({ role: 'agent', department: 'IT', label: 'dagent' });
    otherDepartmentAgent = await createUser({ role: 'agent', department: 'HR', label: 'dhragent' });

    const created = await createRequest(employee.token);
    requestId = created.data.id;
  });

  after(async () => {
    await pool.end();
  });

  it('lets the owner view the request detail', async () => {
    const res = await api('GET', `/api/requests/${requestId}`, { token: employee.token });
    assert.equal(res.status, 200);
    assert.equal(res.data.id, requestId);
    assert.equal(res.data.requester_id, employee.id);
  });

  it('hides the detail from other employees (404)', async () => {
    const res = await api('GET', `/api/requests/${requestId}`, { token: otherEmployee.token });
    assert.equal(res.status, 404);
  });

  it('hides the detail and comments from agents in other departments (404)', async () => {
    const detail = await api('GET', `/api/requests/${requestId}`, { token: otherDepartmentAgent.token });
    const comments = await api('GET', `/api/requests/${requestId}/comments`, { token: otherDepartmentAgent.token });
    const activity = await api('GET', `/api/requests/${requestId}/activity`, { token: otherDepartmentAgent.token });
    const post = await api('POST', `/api/requests/${requestId}/comments`, {
      token: otherDepartmentAgent.token,
      body: { body: 'This should not be allowed.' },
    });
    assert.equal(detail.status, 404);
    assert.equal(comments.status, 404);
    assert.equal(activity.status, 404);
    assert.equal(post.status, 404);
  });

  it('lets people add and view comments', async () => {
    const c1 = await api('POST', `/api/requests/${requestId}/comments`, { 
      token: employee.token, 
      body: { body: 'This is urgent, please help.' } 
    });
    assert.equal(c1.status, 201);

    const c2 = await api('POST', `/api/requests/${requestId}/comments`, { 
      token: agent.token, 
      body: { body: 'Looking into it now.' } 
    });
    assert.equal(c2.status, 201);

    const list = await api('GET', `/api/requests/${requestId}/comments`, { token: employee.token });
    assert.equal(list.status, 200);
    assert.equal(list.data.length, 2);
    assert.equal(list.data[0].body, 'This is urgent, please help.');
    assert.equal(list.data[1].author_name, 'Test dagent');

    const activity = await api('GET', `/api/requests/${requestId}/activity`, { token: employee.token });
    assert.equal(activity.status, 200);
    assert.ok(activity.data.some((item) => item.action === 'request_comment_added'));
  });

  it('rejects an empty comment (400)', async () => {
    const res = await api('POST', `/api/requests/${requestId}/comments`, { 
      token: employee.token, 
      body: { body: '   ' } 
    });
    assert.equal(res.status, 400);
  });
});