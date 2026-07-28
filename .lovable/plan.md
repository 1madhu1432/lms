# Frontend LMS — Unified Data Layer Rewrite

Full one-pass rewrite of the data layer. Every portal (Admin, Trainer, Student) reads from the same `localStorage`-backed stores. UI, routes, and design system stay intact — only the data source and hooks change.

## Demo credentials

Login page shows three demo cards (autofill only, still routed through the auth store):

- Admin — `admin@lms.dev` / `admin123`
- Trainer — `trainer@lms.dev` / `trainer123`
- Student — `student@lms.dev` / `student123`

Trainer/Student demo creds sign in as the first seeded trainer / student. Extra seeded trainers and students each get their own credentials (viewable in Admin → Trainers / Students). Admin-created trainers/students continue to get generated credentials via the existing flow.

## Architecture

```text
src/features/
  auth/           session, login, guards
  users/          admin/trainer/student profiles
  courses/        course CRUD + selectors
  batches/        batch CRUD, assign/move students
  enrollments/    single source of truth for who is in what course/batch
  payments/       payments + installments (simulated)
  live-classes/   scheduled classes
  recordings/
  materials/
  assignments/    + submissions
  quizzes/        + attempts
  attendance/
  progress/
  calendar/       (already exists — will be re-wired to shared store)
  notifications/
```

Each feature exports `types.ts`, `store.ts` (useSyncExternalStore + localStorage), `hooks.ts`, `selectors.ts`, `validation.ts` (Zod).

Cross-feature selectors live in `src/features/_shared/selectors.ts` (e.g. `useCourseStudents`, `useTrainerStudents`, `useCoursePaymentTotals`).

## Persistence & seed

- One `localStorage` key per module (`lms_courses`, `lms_enrollments`, …).
- Single `lms_seed_version` key; on mismatch we wipe every `lms_*` key and reseed connected demo data (1 admin, 3 trainers, 20 students, 5 courses, 8 batches, 30 enrollments, 30 payments + installments, 10 live classes, 12 assignments, 10 quizzes, attendance, progress, calendar events, notifications). All IDs reference each other correctly.
- Admin → Settings gets a **Reset Demo Data** button that bumps the version and reseeds.
- Malformed JSON in any key falls back to the seed for that key.

## Auth & route guards

- `AuthProvider` reads/writes `lms_auth_session`.
- `login()` matches email + demo password against the users store (no plaintext stored — a tiny hash comparison against seeded hashes).
- New pathless layouts `_admin`, `_trainer`, `_student` wrap the existing portal routes with a guard that redirects wrong-role or unauthenticated users to `/login` (or their own portal). Existing `admin.*`, `trainer.*`, `student.*` files stay in place; only their parent layout adds the guard.
- Logout clears the session.
- Login page shows the three demo cards, autofills, then submits through the store.

## Domain relationships (enforced by selectors, never duplicated)

```text
Course ─┬─ Enrollments ─── Student
        │        └── Batch (optional) ── Trainer(s)
        └─ Batches
Enrollment ── Payment ── Installments
Batch ── LiveClasses / Assignments / Quizzes / Attendance
Student progress = derived from completedLessonIds + submissions + attempts
```

Registered counts, revenue, seat counts, dashboard KPIs — all derived at read time. Nothing precomputed onto Course/Batch objects.

## Rewire scope (routes touched)

Every business-data route switches from local mock arrays to shared hooks. Non-exhaustive:

- **Admin**: `index`, `courses`, `courses/$courseId` (new details page with tabs), `batches`, `batches/$batchId` (new), `students`, `trainers`, `payments`, `payments/course/$courseId` (new), `live`, `assignments`, `quizzes`, `assessments`, `certificates`, `reports`, `notifications`, `settings` (reset button).
- **Trainer**: `index`, `courses.index`, `courses/$courseId`, `students`, `live`, `assignments`, `quizzes`, `reports`, `calendar`.
- **Student**: `index`, `courses` (my courses from enrollments), `browse` (published only), `courses/$courseId` (enroll flow → simulated payment → creates enrollment + payment), `learn/$courseId` (gated by active enrollment), `payments` (new), `live`, `assignments`, `quizzes`, `certificates`, `analytics`, `calendar`.

Removed: duplicate mock arrays in route files, hardcoded identities, hardcoded counts, per-route business data.

## Simulated payment

Existing enroll flow gets swapped to a `PaymentModal` that:

- Shows course fee, optional coupon discount, Full vs Installment.
- "Demo Payment — no real money" banner.
- Success/failure toggle for demo.
- On success: creates `Payment` + `Enrollment` (unassigned batch), returns a demo transaction ID, downloadable receipt.

## Testing after build

I'll run the listed acceptance flows manually in the preview (create course → student pays → admin sees registered → assign batch → trainer sees student → move batch → partial payment → live class → assignment) and screenshot the key states. Typecheck must be clean.

## Not in scope

Real backend, real Razorpay, real file uploads, real auth. All still simulated.

## Risk

This touches ~40+ files. Some visual regressions are likely on secondary screens; I'll fix them as I find them but may need a follow-up pass for polish. Expect the first build after the rewrite to auto-wipe your current demo data.
