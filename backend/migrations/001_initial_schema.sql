CREATE TABLE departments (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

-- One row per priority. The hours are what the admin can change.
CREATE TABLE sla_policies (
  priority         VARCHAR(10) PRIMARY KEY
                   CHECK (priority IN ('urgent', 'high', 'medium', 'low')),
  resolution_hours INT NOT NULL CHECK (resolution_hours > 0)
);

CREATE TABLE categories (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) UNIQUE NOT NULL,
  department_id INT NOT NULL REFERENCES departments(id),
  is_active     BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(255) NOT NULL,
  role          VARCHAR(10) NOT NULL DEFAULT 'employee'
                CHECK (role IN ('employee', 'agent', 'admin')),
  status        VARCHAR(10) NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'approved', 'rejected')),
  department_id INT REFERENCES departments(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- an agent must belong to a department
  CHECK (role <> 'agent' OR department_id IS NOT NULL)
);

CREATE TABLE requests (
  id            SERIAL PRIMARY KEY,
  requester_id  INT NOT NULL REFERENCES users(id),
  category_id   INT NOT NULL REFERENCES categories(id),
  department_id INT NOT NULL REFERENCES departments(id),  -- copied from the category at creation
  priority      VARCHAR(10) NOT NULL REFERENCES sla_policies(priority),
  title         VARCHAR(200) NOT NULL,
  description   TEXT NOT NULL,
  status        VARCHAR(12) NOT NULL DEFAULT 'open'
                CHECK (status IN ('open','assigned','in_progress','resolved','closed','cancelled')),
  assigned_to   INT REFERENCES users(id),
  due_at        TIMESTAMPTZ NOT NULL,                      -- fixed when the request is created
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at   TIMESTAMPTZ,
  -- only open or cancelled requests may have no owner
  CHECK (status IN ('open', 'cancelled') OR assigned_to IS NOT NULL)
);

CREATE INDEX idx_requests_requester ON requests (requester_id);
CREATE INDEX idx_requests_queue     ON requests (department_id, status);
CREATE INDEX idx_requests_assignee  ON requests (assigned_to);
CREATE INDEX idx_requests_due       ON requests (due_at);

CREATE TABLE request_comments (
  id         SERIAL PRIMARY KEY,
  request_id INT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  author_id  INT NOT NULL REFERENCES users(id),
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id         SERIAL PRIMARY KEY,
  actor_id   INT REFERENCES users(id),
  action     VARCHAR(50) NOT NULL,
  entity     VARCHAR(50) NOT NULL,
  entity_id  INT,
  details    JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);