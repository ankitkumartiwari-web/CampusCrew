You are an expert senior product designer, frontend engineer, Supabase architect, and UX designer.

Build the COMPLETE working CampusCrew application in one pass.

This is NOT a visual prototype.

This is NOT a localStorage demo.

This must be a genuinely functional full-stack web application using Supabase for authentication, database persistence, authorization, and backend functionality.

Do not ask me questions.

Do not give me a plan first.

Do not give me a tutorial.

Build the application.

==================================================
PROJECT
=======

Name:

CampusCrew

Subtitle:

College Event Volunteer Management System

CampusCrew is a premium college event volunteer management platform.

It replaces:

* WhatsApp groups
* Google Forms
* Excel spreadsheets
* manual volunteer lists
* scattered event communication

with one structured system for:

Students
Teachers / Coordinators
Events
Applications
Volunteers
Tasks
Event operations

==================================================
SUPABASE BACKEND
================

Use Supabase as the actual backend.

Supabase project:

Project URL:

https://zrupkpptvbkqtdnjclzd.supabase.co

Use the Supabase anon key supplied by the user in this prompt as the client-side Supabase key.

IMPORTANT SECURITY RULE:

The Supabase anon/public client key may be used in frontend code.

NEVER use or request a Supabase service_role key in frontend code.

NEVER expose:

* service_role
* database password
* private API secrets
* SMTP credentials
* Edge Function secrets

Frontend authentication and database access must be secured using Supabase Auth + PostgreSQL Row Level Security.

==================================================
TECH STACK
==========

Use:

* React
* TypeScript
* Vite
* Supabase JavaScript client
* CSS
* Supabase PostgreSQL
* Supabase Auth
* Supabase Edge Functions where server-side logic is required

Do NOT use:

* localStorage as the primary database
* fake authentication
* hardcoded users
* fake API responses
* mock database calls
* simulated login
* static JSON as the source of truth

localStorage/sessionStorage may only be used for harmless UI preferences such as:

* sidebar state
* theme preference
* temporary form state

ALL REAL APPLICATION DATA MUST LIVE IN SUPABASE.

==================================================
DESIGN REFERENCE
================

Primary visual reference:

https://flytbase.com/

Use the supplied FlytBase screenshot as the visual direction.

Do NOT clone FlytBase.

Do NOT copy:

* logo
* brand name
* exact illustrations
* exact copy
* exact layouts
* proprietary assets

Instead adopt its design philosophy.

CampusCrew should feel like a premium enterprise technology product.

==================================================
VISUAL DIRECTION
================

The design should feel:

EDITORIAL
INDUSTRIAL
PREMIUM
TECHNICAL
CONFIDENT
MATURE
HUMAN-DESIGNED

Avoid generic AI SaaS aesthetics.

The visual language should use:

* near-black backgrounds
* warm off-white typography
* restrained orange accents
* large editorial serif headlines
* modern grotesk UI typography
* thin borders
* horizontal rules
* asymmetrical compositions
* strong spacing
* technical metadata
* subtle texture
* carefully selected photography
* restrained motion

Primary background:

#111111

Secondary background:

#171717

Surface:

#1D1D1B

Text:

#F1EEE7

Muted text:

#A7A39C

Accent:

#F05A28

Borders:

#30302E

Orange must be used sparingly.

==================================================
ANTI-AI-SLOP RULE
=================

DO NOT create:

* purple gradients
* blue/purple SaaS gradients
* neon effects
* giant glowing blobs
* excessive glassmorphism
* excessive blur
* random 3D illustrations
* floating cards everywhere
* excessive rounded corners
* huge pill buttons
* emoji UI
* generic AI sparkle icons
* gradient text
* repetitive three-card feature sections
* meaningless charts
* fake testimonials
* generic startup illustrations
* generic dashboard templates

Do not make everything a card.

Do not make every section symmetrical.

Do not center everything.

Use cards only when they improve information hierarchy.

Use typography and spacing as primary design tools.

==================================================
TYPOGRAPHY
==========

Use two typography personalities.

DISPLAY:

A sophisticated editorial serif similar in spirit to the FlytBase headline typography.

Use for:

* hero headlines
* page titles
* major section titles
* important statements

UI:

Inter, Geist, or equivalent modern grotesk.

Use for:

* navigation
* forms
* buttons
* tables
* labels
* metadata
* descriptions

Use typography to create a clear distinction between:

EDITORIAL BRAND
and
OPERATIONAL SOFTWARE

==================================================
AUTHENTICATION
==============

Authentication must use Supabase Auth.

Implement REAL authentication.

Required:

1. Sign in
2. Create student account
3. Create teacher account
4. Email verification
5. Forgot password
6. Reset password
7. Change password
8. Sign out
9. Persistent session
10. Auth state restoration
11. Protected routes
12. Role-based routing

Use:

supabase.auth.signUp()

supabase.auth.signInWithPassword()

supabase.auth.signOut()

supabase.auth.resetPasswordForEmail()

supabase.auth.updateUser()

supabase.auth.onAuthStateChange()

==================================================
LOGIN
=====

Create a premium login page.

Do NOT use a generic centered white login card.

Use an editorial split-screen design.

LEFT:

CampusCrew branding.

Large serif headline:

"Make every campus event count."

Supporting text.

Subtle campus/event imagery.

Small technical metadata.

RIGHT:

Sign in

Email

Password

Show password

Remember session

Forgot password?

Sign in

Divider

Create account

Student
Teacher

Also include:

"Continue as demo"

ONLY if useful for development.

Do not bypass Supabase authentication.

==================================================
STUDENT SIGNUP
==============

Create Account page.

Student fields:

Full name
Email
Password
Confirm password
Department
Year
College

Account type:

Student

When submitted:

1. Validate form
2. Call Supabase Auth signup
3. Store profile data
4. Assign role = student
5. Send email verification if enabled
6. Show appropriate verification state
7. Do not automatically expose protected data before authentication

Password requirements:

* minimum 8 characters
* clear validation
* password strength indicator
* confirm password match

==================================================
TEACHER SIGNUP
==============

Teacher registration must NOT simply trust a client-side "role=teacher" field.

Security matters.

Create teacher registration using a secure server-side mechanism.

Preferred flow:

Teacher enters:

Full name
Institutional email
Department
College
Password
Confirm password
Teacher invitation/access code

The teacher access code must NOT be hardcoded into frontend JavaScript.

Validate teacher registration through a Supabase Edge Function or another secure backend mechanism.

Only after successful server-side validation should the account receive:

role = teacher

Do not allow a malicious student to modify their profile row and become a teacher.

Authorization must be enforced in PostgreSQL/RLS, not merely in the frontend.

==================================================
FORGOT PASSWORD
===============

Create a polished forgot password page.

Fields:

Email

Button:

Send reset link

Use:

supabase.auth.resetPasswordForEmail()

Redirect the user to:

/reset-password

The reset page must allow:

New password
Confirm new password

Then call:

supabase.auth.updateUser({
password: newPassword
})

Show:

"Your password has been updated."

Then provide:

Back to sign in

The password reset flow must work with actual Supabase email delivery.

==================================================
EMAIL VERIFICATION
==================

Handle email verification correctly.

After signup:

Show:

"Check your email."

Include:

email address

"Didn't receive it?"

Resend verification email.

Do not pretend the account is verified.

Handle:

verified
unverified
expired link
invalid link

gracefully.

==================================================
AUTH STATE
==========

On application startup:

1. Get current Supabase session.
2. If no session:
   show authentication experience.
3. If session:
   fetch profile.
4. Determine role from secure database profile.
5. Redirect:
   student -> /student
   teacher -> /teacher

Use Supabase auth state listeners.

Do not rely on localStorage to determine the user's role.

==================================================
DATABASE
========

Create the following PostgreSQL tables.

---

## profiles

id UUID PRIMARY KEY REFERENCES auth.users(id)

full_name
email
role
department
year
college
avatar_url
skills
created_at
updated_at

role values:

student
teacher

Never allow a normal student to update their role.

---

## events

id UUID PRIMARY KEY

title
description
category
event_date
start_time
end_time
venue
organizer_id
application_deadline
cover_image
status
created_at
updated_at

categories:

Technical
Cultural
Sports
Academic
Social

---

## event_roles

id UUID PRIMARY KEY

event_id
name
description
required_count
filled_count
created_at

Roles:

Registration Desk
Technical Support
Stage Management
Photography
Hospitality
Crowd Management
Help Desk
Decoration

---

## applications

id UUID PRIMARY KEY

student_id
event_id
event_role_id
motivation
status
created_at
updated_at

Statuses:

pending
approved
rejected

Prevent duplicate applications using a database constraint.

A student should not be able to apply twice to the same event/role.

---

## volunteers

id UUID PRIMARY KEY

student_id
event_id
event_role_id
status
hours
created_at
updated_at

---

## tasks

id UUID PRIMARY KEY

volunteer_id
event_id
assigned_by
task_name
task_date
start_time
end_time
venue
instructions
status
created_at
updated_at

Statuses:

upcoming
in_progress
completed

==================================================
DATABASE RELATIONSHIPS
======================

Create proper foreign keys.

profiles.id
-> auth.users.id

events.organizer_id
-> profiles.id

event_roles.event_id
-> events.id

applications.student_id
-> profiles.id

applications.event_id
-> events.id

applications.event_role_id
-> event_roles.id

volunteers.student_id
-> profiles.id

volunteers.event_id
-> events.id

volunteers.event_role_id
-> event_roles.id

tasks.volunteer_id
-> volunteers.id

tasks.event_id
-> events.id

tasks.assigned_by
-> profiles.id

Use cascading behavior carefully.

Do not allow deleting records that would silently destroy important operational data.

==================================================
ROW LEVEL SECURITY
==================

Enable RLS on every exposed application table.

RLS is mandatory.

Do not rely on frontend role checks for security.

Use auth.uid() and secure database policies.

Student:

Can read/update their own profile.

Can read published events.

Can read event roles.

Can create applications for themselves.

Can read their own applications.

Can read their own volunteer records.

Can read tasks assigned to them.

Can update appropriate task status fields for their own assigned tasks.

Cannot:

* read other students' private applications
* edit other students
* approve applications
* reject applications
* create teachers
* modify roles
* create arbitrary volunteers
* assign tasks

Teacher:

Can read/manage events they are authorized to manage.

Can create events.

Can edit events.

Can manage event roles.

Can review applications.

Can approve/reject applications.

Can create/update volunteer records.

Can assign tasks.

Can update task status.

Can view relevant volunteers.

Teacher authorization must be enforced by RLS.

==================================================
ROLE SECURITY
=============

Never trust:

localStorage role
URL role
frontend state
user metadata supplied by the browser

The database must determine authorization.

If role information is stored in profiles, use RLS policies that securely verify the authenticated user's role.

Do not allow users to update their own role.

If using auth.jwt() for authorization, use trusted app metadata or database-backed authorization.

Do NOT use user-editable metadata as the sole source of authorization.

==================================================
DATABASE TRIGGERS
=================

Create a secure profile creation flow.

When a new auth user is created:

create the corresponding profile record.

Default role:

student

Teacher role should only be assigned through the secure teacher registration flow.

Do not leave orphaned auth users without profiles where avoidable.

==================================================
SEED DATA
=========

Create realistic fictional seed data.

College:

Riverview Institute of Technology

Departments:

Computer Engineering
Information Technology
Electronics
Mechanical Engineering

Create:

5+ events
8+ applications
5+ volunteers
5+ tasks

Use fictional students and teachers.

Do NOT use real people's personal information.

==================================================
STUDENT EXPERIENCE
==================

Navigation:

Overview
Browse Events
My Applications
My Tasks
Profile

Dashboard:

Small label:

STUDENT / CAMPUS NETWORK

Large serif headline:

"Good morning, Alex."

Supporting text:

"Ready to make your next campus event count?"

Metrics:

Upcoming Events
My Applications
Approved
Volunteer Hours

Then:

Upcoming events

Recommended opportunities

Recent activity

My impact

==================================================
BROWSE EVENTS
=============

Header:

EVENTS / 2026

Large title:

"Find where you can make an impact."

Search.

Filters:

All
Technical
Cultural
Sports
Academic
Social

Date
Availability

Use editorial event rows rather than repetitive SaaS cards.

Each event:

Image
Category
Title
Description
Date
Time
Venue
Organizer
Positions
Availability
Deadline

CTA:

View event

==================================================
EVENT DETAILS
=============

Large image.

Category.

Large serif title.

Description.

Metadata:

DATE
TIME
VENUE
ORGANIZER

Volunteer opportunities.

Role availability.

Application form.

Role selection.

Motivation.

Submit.

On submit:

Create actual application in Supabase.

Do not use fake local state.

Prevent duplicates at both:

frontend level
database level

Show success notification.

==================================================
MY APPLICATIONS
===============

Use real Supabase data.

Columns:

Event
Role
Applied
Status
Action

Statuses:

PENDING
APPROVED
REJECTED

Filter and search.

==================================================
MY TASKS
========

Fetch tasks from Supabase.

Display:

Event
Task
Role
Date
Time
Venue
Coordinator
Instructions
Status

Allow appropriate task status updates.

Changes must persist in Supabase.

==================================================
TEACHER DASHBOARD
=================

Header:

COORDINATION / CAMPUS NETWORK

Large serif title:

"Everything happening on campus."

Metrics:

Total Events
Total Volunteers
Pending Applications
Approved Volunteers

Sections:

Upcoming Events

Recent Applications

Volunteer Activity

Quick Actions

Create Event
Review Applications
Assign Volunteers

==================================================
EVENT MANAGEMENT
================

Teacher can:

Create
Read
Update
Delete

events.

Create event form:

Event name
Description
Category
Date
Start time
End time
Venue
Organizer
Application deadline
Cover image
Volunteer roles

Allow multiple roles.

Persist everything to Supabase.

==================================================
IMAGE UPLOADS
=============

Use Supabase Storage for event images and profile avatars.

Create storage buckets such as:

event-images
avatars

Implement:

Upload
Preview
Replace
Delete where appropriate

Do not store large base64 images in PostgreSQL.

Use Supabase Storage URLs.

Apply appropriate storage policies.

==================================================
APPLICATION MANAGEMENT
======================

Teacher page.

Display:

Student
Email
Event
Role
Applied
Status

Actions:

Approve
Reject

Approve:

1. Update application.
2. Create volunteer record.
3. Update role availability.
4. Reflect change immediately for student.

Reject:

Update application status.

Do not allow approval if the event role is already full.

Use database-safe logic where necessary.

==================================================
VOLUNTEER MANAGEMENT
====================

Display:

Student
Email
Event
Role
Status
Task
Hours

Search.

Filter.

Sort.

Only authorized teachers can access operational volunteer information.

==================================================
TASK MANAGEMENT
===============

Teacher can assign a task to an approved volunteer.

Fields:

Volunteer
Event
Task
Date
Start time
End time
Venue
Instructions

Persist to Supabase.

Student sees it immediately after refresh and preferably in real time.

==================================================
REAL-TIME UPDATES
=================

Where useful, use Supabase Realtime.

Examples:

Teacher approves application
-> student's application status updates.

Teacher assigns task
-> student's task list updates.

Task status changes
-> coordinator sees the update.

Do not add realtime subscriptions everywhere unnecessarily.

Use them where they improve actual workflow.

==================================================
PROFILE
=======

Student profile:

Avatar
Name
Email
Department
Year
College
Skills
Volunteer statistics

Teacher profile:

Avatar
Name
Email
Department
College
Role

Allow users to update permitted profile fields.

Do not allow students to change their role.

==================================================
AUTHENTICATION UI STATES
========================

Handle:

Loading
Signing in
Signing up
Email verification required
Password reset
Password reset success
Invalid credentials
Expired session
Network error
Database error
Permission denied
Email already registered
Weak password
Invalid email
Teacher invitation invalid
Unauthorized teacher access

Use polished inline errors and toast messages.

Never expose raw database errors directly to users.

==================================================
SECURITY
========

Security is a core requirement.

Implement:

Supabase Auth
RLS
Database constraints
Foreign keys
Secure teacher registration
Protected routes
Session handling
Role authorization

Do not put secrets in frontend code.

Do not create client-side admin privileges.

Do not use:

service_role key
database password
private JWT secrets

in browser code.

==================================================
ROUTING
=======

Create routes:

/
/login
/signup
/signup/student
/signup/teacher
/forgot-password
/reset-password
/student
/student/events
/student/events/:id
/student/applications
/student/tasks
/student/profile
/teacher
/teacher/events
/teacher/events/new
/teacher/events/:id
/teacher/applications
/teacher/volunteers
/teacher/tasks
/teacher/profile

Protected routes must redirect unauthenticated users to login.

Role-protected routes must redirect unauthorized users.

==================================================
RESPONSIVE
==========

Support:

1440px
1280px
1024px
768px
390px

Mobile must be fully usable.

No horizontal scrolling.

Tables become responsive lists/cards.

Navigation becomes a proper mobile menu.

==================================================
MOTION
======

Use restrained animation.

Page transitions.

Modal transitions.

Hover states.

Toast transitions.

Button feedback.

No:

bouncing UI
neon effects
excessive parallax
giant animated gradients

Respect prefers-reduced-motion.

==================================================
ACCESSIBILITY
=============

Use:

semantic HTML
accessible labels
keyboard navigation
focus states
ARIA labels
good contrast
reduced motion

==================================================
ERROR HANDLING
==============

Handle:

Network failures
Supabase errors
Authentication errors
Unauthorized access
Missing profiles
Duplicate applications
Full volunteer roles
Invalid dates
Invalid teacher invitation
Expired sessions
Failed image uploads
Failed database writes

Provide useful user-facing messages.

==================================================
DEMO FLOW
=========

This exact flow must work with real Supabase data:

1. Open CampusCrew.
2. Create a student account.
3. Verify email if email confirmation is enabled.
4. Sign in.
5. See student dashboard.
6. Browse events.
7. Open TechFest 2026.
8. Apply for Technical Support.
9. Application is stored in Supabase.
10. Sign out.
11. Sign in as teacher.
12. Open Applications.
13. See the student's real application.
14. Approve it.
15. Volunteer record is created.
16. Open Volunteers.
17. See the student.
18. Assign a task.
19. Sign out.
20. Sign in as student.
21. Open My Tasks.
22. See the assigned task.
23. Change task status.
24. Sign back in as teacher.
25. See the updated task status.

Every step must use the real Supabase backend.

==================================================
SUPABASE SQL
============

Create all required SQL/migrations for:

profiles
events
event_roles
applications
volunteers
tasks

Also create:

foreign keys
indexes
unique constraints
RLS
RLS policies
triggers
functions where required
storage policies

Make the project easy to initialize in a fresh Supabase project.

If Figma Make supports creating SQL/migration files, include them in the project.

Create a:

supabase/

directory containing appropriate migration SQL and Edge Function code.

==================================================
SUPABASE CLIENT
===============

Create a centralized Supabase client.

Do not initialize Supabase separately throughout the application.

Use environment variables where supported:

VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY

If Figma Make requires client configuration directly, use the supplied public anon key only.

Never put service_role credentials in the client.

==================================================
ENVIRONMENT
===========

Create:

.env.example

with:

VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

Do NOT commit actual private secrets.

The public anon/publishable key is allowed in frontend deployment.

==================================================
PROJECT STRUCTURE
=================

Organize the project cleanly.

Example:

src/
components/
layouts/
pages/
hooks/
lib/
services/
types/
styles/

supabase/
migrations/
functions/

Use reusable components.

Do not duplicate authentication logic.

Do not duplicate database logic.

Create service functions for:

auth
profiles
events
applications
volunteers
tasks

==================================================
NO MOCK DATA AFTER INITIAL SEED
===============================

Seed data may exist for demonstration.

But after initialization:

ALL changes must be stored in Supabase.

Do not maintain a second fake application state in localStorage.

Supabase is the source of truth.

==================================================
DESIGN QUALITY CHECK
====================

Before finishing, inspect every page.

The result must NOT look like:

"AI-generated college dashboard."

It should look like:

"A premium enterprise product for managing real campus operations."

Compare visually against the FlytBase reference.

Check:

* typography
* spacing
* contrast
* rules
* asymmetry
* orange restraint
* photography
* hierarchy
* navigation
* forms
* tables
* responsive behavior

Avoid excessive rounded cards.

Avoid excessive gradients.

Avoid excessive shadows.

Avoid generic dashboard layouts.

==================================================
FINAL TEST
==========

Before considering the application finished, verify:

AUTH:

* signup works
* student signup works
* teacher signup works
* email verification works
* login works
* logout works
* forgot password works
* reset password works
* session persists
* expired sessions are handled

DATABASE:

* profiles work
* events work
* event roles work
* applications work
* volunteers work
* tasks work

SECURITY:

* RLS enabled
* students cannot access teacher operations
* students cannot change their role
* students cannot approve applications
* students cannot assign tasks
* teachers can manage authorized operations
* unauthorized users cannot access protected data

WORKFLOWS:

* student application
* teacher approval
* volunteer creation
* task assignment
* task completion

UI:

* desktop
* tablet
* mobile
* loading states
* empty states
* error states
* success states

Do not finish with broken functionality.

==================================================
IMPORTANT
=========

This is a REAL Supabase application.

Do not simulate the backend.

Do not replace backend functionality with localStorage.

Do not create fake authentication.

Do not hardcode passwords.

Do not hardcode users.

Do not trust frontend role checks.

Do not expose secret keys.

Use Supabase Auth + PostgreSQL + RLS as the foundation.

Build the entire application now.
