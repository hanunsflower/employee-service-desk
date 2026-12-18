
## Date: [Nov 30]
### Project: Employee Service Request System (Project 2)
**Focus:** Frontend scaffolding, Auth UI, Role-based Routing, and Core Screens

**Completed Work:**
1. **Cleaned up Project 1 codebase:** Deleted all legacy e-commerce files (`AdminOrders`, `AdminProducts`, `BuyerNav`) and removed their associated routes and CSS imports.
2. **Auth Pages Redesign:** 
   - Built a modern, split-screen UI for `Login` and `Register` (clean white/indigo theme).
   - Updated `Register.jsx` to submit the `fullName` field required by the new backend.
   - Added 1-click demo login buttons (Employee, Agent, Admin) for faster grading/testing.
3. **Role-Based Routing & Navbar:** 
   - Created `NavBar.jsx` that dynamically renders links based on the user's JWT role.
   - Updated `Home.jsx` to act as a traffic director, sending `employee` to `/requests`, `agent` to `/queue`, and `admin` to `/admin/users`.
4. **Employee Screens:**
   - Built `NewRequest.jsx` (category, priority, title, description) connected to the POST endpoint.
   - Built `MyRequests.jsx` to display a list of the employee's own tickets, complete with status badges, due dates, and a visual "Breached" indicator.
5. **Agent Screen:** Built `Queue.jsx` to show unassigned tickets in the agent's department, with a working "Claim" button (handling 409 conflicts).
6. **Admin Screen:** Built `AdminUsers.jsx` to list pending users and allow the admin to Approve or Reject them.
7. **Design System Overhaul:** Replaced the old cosmetic theme with a professional internal-tool design (Inter font, Indigo/Slate color palette, consistent card and badge styles).

**Blocked/Pending:**
- Request Detail view (waiting on backend `GET /api/requests/:id`).
- Status transition buttons (waiting on backend start/resolve/close endpoints).
- Admin dashboard and reassign features.

Built request creation with server-side routing and due_at, the employee's list with a calculated breached flag, and the department queue with a FOR UPDATE claim. Verified routing, the SLA deadline, the 409 on a second claim, and the department wall.

Set up a separate test database and test API on port 3101 for Project 2. Claim tests failed with 401 because my helper stored mixed-case emails while login lowercases them; fixed the helper. Race test passes: two simultaneous claims give 200 and 409.


Built Admin Reassign (with same-department validation), Admin Dashboard (workload + breached count), Admin All Requests list, and Agent My Assigned list. 24 total backend tests passing.

## Upgrade work: RelayDesk experience
- Created a dedicated enhancement branch to preserve the existing mainline while the product is upgraded.
- Reworked the global design tokens, navigation, public landing page, admin dashboard, request list, department queue, assigned work, request form, approvals and request detail experience.
- Added client-side search and status/priority filters to employee, agent and administrator request views.
- Added request progress visualization and a chronological audit activity timeline. New comments now create audit events.
- Tightened request detail, comments and activity access so agents cannot cross department boundaries.
- Fixed request list data contracts for employee assignee names, descriptions and agent requester names.
- Removed unused B2B-era product/admin components and empty frontend artifacts.
- Replaced embedded database credentials and predictable demo seed passwords with environment-based configuration; production seed now creates only an explicitly configured administrator.
- Added a root README and environment setup guidance.
- Added regression coverage for cross-department detail/comment/activity access and comment audit events.
