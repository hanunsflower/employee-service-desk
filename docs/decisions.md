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

## Decision [X]: Frontend UI Theme Overhaul
*   **Context:** The initial frontend inherited the CSS and branding from Project 1 (a B2B cosmetics shop). It used a "Glow Wholesale" pink/plum theme, which felt inappropriate for an internal IT/HR support portal.
*   **Decision:** I completely stripped out the old `index.css` and rebuilt the design system using a professional Indigo/Slate palette with the 'Inter' font. 
*   **Rationale:** An internal service desk needs to look clean, reliable, and easy to read (especially when looking at SLA timers and tables). The new SaaS-style layout improves readability and gives the project a distinct identity from Project 1. 

## Decision [Y]: Role-Based Routing Strategy
*   **Context:** The app has three distinct roles (Employee, Agent, Admin) with completely different permissions and views.
*   **Decision:** Used a centralized `Home.jsx` component to read the JWT payload and instantly redirect the user to their specific dashboard (`/requests`, `/queue`, or `/admin/users`). Protected these routes using the existing `ProtectedRoute` component.
*   **Rationale:** This prevents users from ever seeing a screen they don't have access to. It also means the `/login` route can remain purely about authentication, and let the app handle the "where do I go now?" logic in one central place.

## Decision [Z]: Demo Login Buttons
*   **Context:** To test the app, the examiner needs to switch between Employee, Agent, and Admin multiple times.
*   **Decision:** Added one-click demo login buttons to the Login page that automatically authenticate the demo users without typing.
*   **Rationale:** It drastically speeds up the grading and viva process. The examiner doesn't have to remember passwords or emails, they can just click through the roles to see the different screens.

## Decision: RelayDesk experience and audit trail
- **Decision:** Standardized the product identity as RelayDesk and introduced a shared visual system across employee, agent and administrator screens.
- **Why:** Each role should feel like part of one coherent service platform, with consistent navigation, status language, responsive layouts and accessible interaction states.
- **Trade-off:** Existing page-level styles are being migrated incrementally rather than replaced with a new UI framework.

## Decision: Department-scoped request visibility
- **Decision:** Request detail, comments and activity history enforce the agent's department boundary at the service layer. Employees remain limited to their own requests; administrators retain cross-department visibility.
- **Why:** Frontend route restrictions are not a security boundary. Authorization must be checked by the API for every resource read.
- **Trade-off:** Agents cannot inspect tickets outside their department, even if they know a request ID.

## Decision: Environment-only deployment credentials
- **Decision:** Database connection strings, administrator seed credentials and local demo passwords are supplied through environment variables. Production seed creates only the configured administrator.
- **Why:** Public source code must not contain production credentials or predictable production demo accounts.
- **Trade-off:** Deployment requires explicit environment configuration and any previously exposed credentials must be rotated.
