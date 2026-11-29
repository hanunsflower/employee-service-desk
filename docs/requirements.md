# Requirements: Employee Service Request System

**Author:** Reyhana Hamza
**Version:** 1.0

## 1. Stakeholder
The primary stakeholder is the operations or office manager of a simulated
company, who is responsible for how quickly internal IT, HR and facility
requests are handled. Secondary users are employees who raise requests and
the agents (IT, HR, Facilities staff) who resolve them.

## 2. Problems the system solves
1. **Lost requests:** requests sent by email or chat get lost, and employees
   do not know their status.
2. **No clear owner:** nobody knows which person or department is handling a
   request, so two people may work on it or nobody does.
3. **Missed deadlines:** there is no deadline per request, so urgent problems
   wait as long as minor ones, and managers cannot see what is overdue.

## 3. Roles and permissions

### Employee
**Can:**
- Register (then wait for admin approval) and log in
- Raise a request with a category, priority, title and description
- See only their own requests and their history
- Add comments to their own requests
- Cancel their own request while it is still open
- Confirm a resolved request (closing it) or reopen it

**Cannot:**
- See other employees' requests
- Assign, claim or resolve requests
- Change priority or deadlines after creation

### Agent (belongs to one department)
**Can:**
- See the queue of their own department's requests
- Claim an open request from their department
- Start work, comment, and mark a request resolved
- See requests assigned to them

**Cannot:**
- See or claim requests from other departments
- Claim a request that another agent already holds
- Manage users, departments or SLA settings

### Admin
**Can:**
- Approve or reject registrations
- Create agents and set their department
- Manage departments, categories and SLA hours
- See all requests and reassign them
- View the dashboard (counts, breached requests, workload per agent)

**Cannot:**
- Raise requests as an employee

## 4. Request flow
`open` -> `assigned` -> `in_progress` -> `resolved` -> `closed`

Other statuses: `cancelled`.

1. The employee raises a request. It is `open` and routed to a department.
2. An agent of that department claims it (`assigned`), or an admin assigns it.
3. The agent starts work (`in_progress`).
4. The agent marks it `resolved` with a comment.
5. The employee confirms (`closed`), or reopens it (back to `in_progress`
   with the same agent).
6. The employee can cancel only while it is `open`.

Moves that are not in this list are refused with 409.

## 5. Routing and SLA rules
- **Routing:** each category belongs to one department (for example "Laptop
  issue" -> IT, "Leave question" -> HR, "Broken chair" -> Facilities). Choosing
  a category puts the request in that department's queue automatically.
- **SLA:** the priority sets the resolution time. Default hours: urgent 4,
  high 8, medium 24, low 72. They are stored in a table, so the admin can change
  them.
- **Deadline:** `due_at` = creation time + SLA hours, saved when the request is
  created. Later SLA changes do not alter existing requests.
- **Breached:** a request is breached when the current time is past `due_at` and
  it is not yet resolved, closed or cancelled.

## 6. Success metrics
The system is successful if:
1. An employee cannot see another employee's request.
2. An agent sees only their own department's queue.
3. Two agents cannot claim the same request (one gets 201, the other 409).
4. A request past `due_at` and not resolved is flagged as breached.
5. A request is routed to the department of its category automatically.
6. Unapproved users cannot log in.
7. Invalid status moves are refused (409).
8. Every status change, assignment and comment is recorded in the audit log
   (who, what, when).

## 7. Out of scope (version 1)
- Email or SMS notifications
- File attachments
- Auto-closing resolved requests after some days
- Pausing the SLA clock while waiting for the employee
- Real company single sign-on
- Satisfaction ratings and advanced reports

## 8. Edge cases
- Two agents claim the same request at the same moment
- An employee tries to open another employee's request by guessing its id
- An agent tries to claim a request from another department
- An agent tries to claim a request that is already assigned
- An employee tries to cancel a request that is already in progress
- The admin changes SLA hours after requests already exist
- A request is reopened after its deadline has passed
- A category is removed while requests still use it
- The agent leaves, and their open requests must be reassigned

## 9. Assumptions and limitations
- All data is simulated and there is a single company.
- Deadlines are counted in plain hours, not working hours.
- A reopened request keeps its original deadline.
- Each request has at most one assigned agent.