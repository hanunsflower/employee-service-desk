Nov 30
Built request creation with server-side routing and due_at, the employee's list with a calculated breached flag, and the department queue with a FOR UPDATE claim. Verified routing, the SLA deadline, the 409 on a second claim, and the department wall.

Set up a separate test database and test API on port 3101 for Project 2. Claim tests failed with 401 because my helper stored mixed-case emails while login lowercases them; fixed the helper. Race test passes: two simultaneous claims give 200 and 409.