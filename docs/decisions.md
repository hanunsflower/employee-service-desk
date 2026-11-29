## Decision 1: Employee registration
- **Decision:** Employees register themselves and an admin approves them. Agents and admins are created by an admin.
- **Why:** Reuses the proven register/approve flow, and keeps strangers out of an internal portal.
- **Trade-off:** Admin work for every new employee; a real company would use single sign-on.

## Decision 2: One assignee per request
- **Decision:** A request has at most one assigned agent (`assigned_to`).
- **Why:** Keeps the model and the claim logic simple (one owner, no shared tickets).
- **Trade-off:** No shared ownership; a team handoff means reassigning.

## Decision 3: SLA hours in a table
- **Decision:** Priority hours (urgent 4, high 8, medium 24, low 72) live in `sla_policies`, and `due_at` is stored when the request is created.
- **Why:** The admin can change hours without code changes, and old requests keep the deadline they were promised.
- **Trade-off:** Changing a policy does not update existing requests.

## Decision 4: Claim by agent, reassign by admin
- **Decision:** Agents claim open requests from their own department; an admin can reassign.
- **Why:** Agents pick up work themselves, while the admin can fix bad assignments.
- **Trade-off:** Needs row locking so two agents cannot claim the same request.

## Decision 5: Employee closes the request
- **Decision:** The agent marks it resolved, and the employee confirms to close it.
- **Why:** The person who raised the problem decides if it is really fixed.
- **Trade-off:** Resolved requests may stay unconfirmed; auto-close is a documented limitation.