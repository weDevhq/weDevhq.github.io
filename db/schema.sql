CREATE TABLE app.jobs (
  id integer PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  team text NOT NULL,
  type text NOT NULL,
  location text NOT NULL,
  salary_band text NOT NULL,
  about text NOT NULL,
  responsibilities text NOT NULL,
  requirements text NOT NULL,
  open boolean NOT NULL,
  created_at timestamptz NOT NULL
);

CREATE TABLE app.applications (
  id uuid PRIMARY KEY,
  job_id integer NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  city text NOT NULL,
  portfolio text NOT NULL,
  experience_years integer NOT NULL,
  note text NOT NULL,
  cv_path text NOT NULL,
  cv_original_name text NOT NULL,
  status text NOT NULL,
  created_at timestamptz NOT NULL
);

CREATE TABLE app.leads (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL,
  business text NOT NULL,
  city text NOT NULL,
  service text NOT NULL,
  budget text NOT NULL,
  message text NOT NULL,
  status text NOT NULL,
  created_at timestamptz NOT NULL
);

CREATE INDEX applications_created_at_idx ON app.applications (created_at);
CREATE INDEX leads_created_at_idx ON app.leads (created_at);
CREATE INDEX applications_job_id_idx ON app.applications (job_id);
