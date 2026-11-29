INSERT INTO departments (name) VALUES ('IT'), ('HR'), ('Facilities')
ON CONFLICT (name) DO NOTHING;

INSERT INTO sla_policies (priority, resolution_hours) VALUES
  ('urgent', 4), ('high', 8), ('medium', 24), ('low', 72)
ON CONFLICT (priority) DO NOTHING;

INSERT INTO categories (name, department_id) VALUES
  ('Laptop issue',      (SELECT id FROM departments WHERE name = 'IT')),
  ('Software access',   (SELECT id FROM departments WHERE name = 'IT')),
  ('Network problem',   (SELECT id FROM departments WHERE name = 'IT')),
  ('Leave question',    (SELECT id FROM departments WHERE name = 'HR')),
  ('Payroll question',  (SELECT id FROM departments WHERE name = 'HR')),
  ('Broken furniture',  (SELECT id FROM departments WHERE name = 'Facilities')),
  ('Air conditioning',  (SELECT id FROM departments WHERE name = 'Facilities'))
ON CONFLICT (name) DO NOTHING;