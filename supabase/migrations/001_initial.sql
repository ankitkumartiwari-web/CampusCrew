CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================
-- CLEAN RESET
-- =========================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP FUNCTION IF EXISTS validate_teacher_registration(UUID, TEXT);
DROP FUNCTION IF EXISTS handle_new_user();
DROP FUNCTION IF EXISTS is_teacher(UUID);

DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS volunteers CASCADE;
DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS event_roles CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS app_settings CASCADE;


-- =========================================================
-- PROFILES
-- =========================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'student'
    CHECK (role IN ('student', 'teacher')),
  department TEXT,
  year TEXT,
  college TEXT,
  avatar_url TEXT,
  skills TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================================
-- EVENTS
-- =========================================================

CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT
    CHECK (category IN (
      'Technical',
      'Cultural',
      'Sports',
      'Academic',
      'Social'
    )),
  event_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  venue TEXT,
  organizer_id UUID NOT NULL REFERENCES profiles(id),
  application_deadline DATE,
  cover_image TEXT,
  status TEXT NOT NULL DEFAULT 'published'
    CHECK (status IN ('draft', 'published', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================================
-- EVENT ROLES
-- =========================================================

CREATE TABLE event_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  required_count INT NOT NULL DEFAULT 1
    CHECK (required_count > 0),
  filled_count INT NOT NULL DEFAULT 0
    CHECK (filled_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================================
-- APPLICATIONS
-- =========================================================

CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  event_role_id UUID NOT NULL REFERENCES event_roles(id) ON DELETE CASCADE,
  motivation TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(student_id, event_id, event_role_id)
);


-- =========================================================
-- VOLUNTEERS
-- =========================================================

CREATE TABLE volunteers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  event_role_id UUID NOT NULL REFERENCES event_roles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'completed', 'cancelled')),
  hours NUMERIC NOT NULL DEFAULT 0
    CHECK (hours >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(student_id, event_id, event_role_id)
);


-- =========================================================
-- TASKS
-- =========================================================

CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  volunteer_id UUID NOT NULL REFERENCES volunteers(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES profiles(id),
  task_name TEXT NOT NULL,
  task_date DATE,
  start_time TIME,
  end_time TIME,
  venue TEXT,
  instructions TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming'
    CHECK (status IN ('upcoming', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =========================================================
-- APP SETTINGS
-- =========================================================

CREATE TABLE app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT INTO app_settings (key, value)
VALUES ('teacher_code', 'CAMPUSTEACH2026');


-- =========================================================
-- TEACHER CHECK FUNCTION
-- =========================================================

CREATE OR REPLACE FUNCTION is_teacher(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = p_user_id
      AND role = 'teacher'
  )
  INTO result;

  RETURN result;
END;
$$;


-- =========================================================
-- TEACHER REGISTRATION
-- =========================================================

CREATE OR REPLACE FUNCTION validate_teacher_registration(
  p_user_id UUID,
  p_code TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stored_code TEXT;
BEGIN

  IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
    RETURN FALSE;
  END IF;

  SELECT value
  INTO v_stored_code
  FROM app_settings
  WHERE key = 'teacher_code';

  IF v_stored_code = p_code THEN

    UPDATE profiles
    SET
      role = 'teacher',
      updated_at = NOW()
    WHERE id = p_user_id;

    RETURN TRUE;
  END IF;

  RETURN FALSE;
END;
$$;


-- =========================================================
-- NEW USER FUNCTION
-- =========================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN

  INSERT INTO profiles (
    id,
    full_name,
    email,
    role
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    'student'
  );

  RETURN NEW;
END;
$$;


-- =========================================================
-- NEW USER TRIGGER
-- =========================================================

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION handle_new_user();


-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;


-- =========================================================
-- PROFILES POLICIES
-- =========================================================

CREATE POLICY "Users can view own profile"
ON profiles
FOR SELECT
USING (
  auth.uid() = id
);

CREATE POLICY "Teachers can view profiles"
ON profiles
FOR SELECT
USING (
  is_teacher(auth.uid())
);

CREATE POLICY "Users can update own profile"
ON profiles
FOR UPDATE
USING (
  auth.uid() = id
)
WITH CHECK (
  auth.uid() = id
);


-- =========================================================
-- EVENTS POLICIES
-- =========================================================

CREATE POLICY "Authenticated users can view published events"
ON events
FOR SELECT
USING (
  auth.role() = 'authenticated'
  AND status = 'published'
);

CREATE POLICY "Teachers can view their own events"
ON events
FOR SELECT
USING (
  organizer_id = auth.uid()
);

CREATE POLICY "Teachers can create events"
ON events
FOR INSERT
WITH CHECK (
  is_teacher(auth.uid())
  AND organizer_id = auth.uid()
);

CREATE POLICY "Teachers can update their own events"
ON events
FOR UPDATE
USING (
  organizer_id = auth.uid()
)
WITH CHECK (
  organizer_id = auth.uid()
);

CREATE POLICY "Teachers can delete their own events"
ON events
FOR DELETE
USING (
  organizer_id = auth.uid()
);


-- =========================================================
-- EVENT ROLES POLICIES
-- =========================================================

CREATE POLICY "Authenticated users can view event roles"
ON event_roles
FOR SELECT
USING (
  auth.role() = 'authenticated'
);

CREATE POLICY "Teachers can create event roles"
ON event_roles
FOR INSERT
WITH CHECK (
  is_teacher(auth.uid())
  AND EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = event_roles.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can update event roles"
ON event_roles
FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = event_roles.event_id
      AND events.organizer_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = event_roles.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can delete event roles"
ON event_roles
FOR DELETE
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = event_roles.event_id
      AND events.organizer_id = auth.uid()
  )
);


-- =========================================================
-- APPLICATION POLICIES
-- =========================================================

CREATE POLICY "Students can create own applications"
ON applications
FOR INSERT
WITH CHECK (
  auth.uid() = student_id
  AND EXISTS (
    SELECT 1
    FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
  )
  AND EXISTS (
    SELECT 1
    FROM event_roles
    WHERE event_roles.id = applications.event_role_id
      AND event_roles.event_id = applications.event_id
  )
);

CREATE POLICY "Students can view own applications"
ON applications
FOR SELECT
USING (
  auth.uid() = student_id
);

CREATE POLICY "Students can delete own pending applications"
ON applications
FOR DELETE
USING (
  auth.uid() = student_id
  AND status = 'pending'
);

CREATE POLICY "Teachers can view applications for their events"
ON applications
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = applications.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can update applications for their events"
ON applications
FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = applications.event_id
      AND events.organizer_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = applications.event_id
      AND events.organizer_id = auth.uid()
  )
);


-- =========================================================
-- VOLUNTEER POLICIES
-- =========================================================

CREATE POLICY "Students can view own volunteer records"
ON volunteers
FOR SELECT
USING (
  auth.uid() = student_id
);

CREATE POLICY "Teachers can view volunteers for their events"
ON volunteers
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = volunteers.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can create volunteers"
ON volunteers
FOR INSERT
WITH CHECK (
  is_teacher(auth.uid())
  AND EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = volunteers.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can update volunteers"
ON volunteers
FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = volunteers.event_id
      AND events.organizer_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = volunteers.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can delete volunteers"
ON volunteers
FOR DELETE
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = volunteers.event_id
      AND events.organizer_id = auth.uid()
  )
);


-- =========================================================
-- TASK POLICIES
-- =========================================================

CREATE POLICY "Students can view own tasks"
ON tasks
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM volunteers
    WHERE volunteers.id = tasks.volunteer_id
      AND volunteers.student_id = auth.uid()
  )
);

CREATE POLICY "Students can update own task status"
ON tasks
FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM volunteers
    WHERE volunteers.id = tasks.volunteer_id
      AND volunteers.student_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM volunteers
    WHERE volunteers.id = tasks.volunteer_id
      AND volunteers.student_id = auth.uid()
  )
);

CREATE POLICY "Teachers can view tasks for their events"
ON tasks
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = tasks.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can create tasks"
ON tasks
FOR INSERT
WITH CHECK (
  is_teacher(auth.uid())
  AND EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = tasks.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can update tasks"
ON tasks
FOR UPDATE
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = tasks.event_id
      AND events.organizer_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = tasks.event_id
      AND events.organizer_id = auth.uid()
  )
);

CREATE POLICY "Teachers can delete tasks"
ON tasks
FOR DELETE
USING (
  EXISTS (
    SELECT 1
    FROM events
    WHERE events.id = tasks.event_id
      AND events.organizer_id = auth.uid()
  )
);


-- =========================================================
-- APP SETTINGS
-- =========================================================

-- No direct SELECT policy is intentionally provided.
-- The teacher code is accessed only through the
-- SECURITY DEFINER validation function.


-- =========================================================
-- INDEXES
-- =========================================================

CREATE INDEX idx_profiles_role
ON profiles(role);

CREATE INDEX idx_events_organizer_id
ON events(organizer_id);

CREATE INDEX idx_events_event_date
ON events(event_date);

CREATE INDEX idx_events_status
ON events(status);

CREATE INDEX idx_event_roles_event_id
ON event_roles(event_id);

CREATE INDEX idx_applications_student_id
ON applications(student_id);

CREATE INDEX idx_applications_event_id
ON applications(event_id);

CREATE INDEX idx_applications_event_role_id
ON applications(event_role_id);

CREATE INDEX idx_applications_status
ON applications(status);

CREATE INDEX idx_volunteers_student_id
ON volunteers(student_id);

CREATE INDEX idx_volunteers_event_id
ON volunteers(event_id);

CREATE INDEX idx_tasks_volunteer_id
ON tasks(volunteer_id);

CREATE INDEX idx_tasks_event_id
ON tasks(event_id);