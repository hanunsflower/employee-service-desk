## Decision 1: Employee registration
- **Decision:** Employees register themselves and an admin approves them. Agents and admins are created by an admin.
- **Why:** Reuses the proven register/approve flow, and keeps strangers out of an internal portal.
- **Trade-off:** Admin work for every new employee; a real company would use single sign-on.

## Decision 2: One assignee per request
- **Decision:** A request has at most one assigned agent (`assigned_to`).
- **Why:** Keeps the model and the claim logic simple (one owner, no shared tickets).
- **Trade-off:** No shared ownership; a team handoff means reassigning.