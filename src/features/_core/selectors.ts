// Cross-entity derived selectors. Never store computed values on entities.
import { useMemo } from "react";
import {
  usersStore, coursesStore, batchesStore, enrollmentsStore,
  paymentsStore, installmentsStore, liveClassesStore,
  assignmentsStore, quizzesStore, attendanceStore,
} from "./store";
import type * as T from "./types";

// ── Users ──
export function useUsers() { return usersStore.useAll(); }
export function useUser(id?: string) {
  const list = usersStore.useAll();
  return useMemo(() => (id ? list.find((u) => u.id === id) : undefined), [list, id]);
}
export function useUsersByRole(role: T.Role) {
  const list = usersStore.useAll();
  return useMemo(() => list.filter((u) => u.role === role), [list, role]);
}

// ── Courses ──
export function useCourses() { return coursesStore.useAll(); }
export function usePublishedCourses() {
  const list = coursesStore.useAll();
  return useMemo(() => list.filter((c) => c.status === "published"), [list]);
}
export function useCourse(id?: string) {
  const list = coursesStore.useAll();
  return useMemo(() => (id ? list.find((c) => c.id === id) : undefined), [list, id]);
}

// ── Enrollments ──
export function useCourseEnrollments(courseId?: string) {
  const list = enrollmentsStore.useAll();
  return useMemo(
    () => (courseId ? list.filter((e) => e.courseId === courseId && e.status !== "cancelled") : []),
    [list, courseId],
  );
}

export function useCourseStudents(courseId?: string) {
  const enrollments = useCourseEnrollments(courseId);
  const users = usersStore.useAll();
  return useMemo(
    () =>
      enrollments
        .map((en) => ({ enrollment: en, student: users.find((u) => u.id === en.studentId) }))
        .filter((r): r is { enrollment: T.Enrollment; student: T.User } => Boolean(r.student)),
    [enrollments, users],
  );
}

// ── Batches ──
export function useCourseBatches(courseId?: string) {
  const batches = batchesStore.useAll();
  return useMemo(
    () => (courseId ? batches.filter((b) => b.courseId === courseId) : []),
    [batches, courseId],
  );
}

export function useBatchStudents(batchId?: string) {
  const enrollments = enrollmentsStore.useAll();
  const users = usersStore.useAll();
  return useMemo(() => {
    if (!batchId) return [];
    return enrollments
      .filter((e) => e.batchId === batchId && e.status !== "cancelled")
      .map((en) => ({ enrollment: en, student: users.find((u) => u.id === en.studentId) }))
      .filter((r): r is { enrollment: T.Enrollment; student: T.User } => Boolean(r.student));
  }, [enrollments, users, batchId]);
}

// ── Payments ──
export function useCoursePayments(courseId?: string) {
  const payments = paymentsStore.useAll();
  return useMemo(
    () => (courseId ? payments.filter((p) => p.courseId === courseId) : []),
    [payments, courseId],
  );
}

export function useCoursePaymentTotals(courseId?: string) {
  const payments = useCoursePayments(courseId);
  return useMemo(() => {
    const collected = payments.reduce((s, p) => s + p.paidAmount, 0);
    const pending = payments.reduce((s, p) => s + p.balanceAmount, 0);
    const discount = payments.reduce((s, p) => s + p.discountAmount, 0);
    const refunded = payments
      .filter((p) => p.status === "refunded" || p.status === "partially_refunded")
      .reduce((s, p) => s + Math.max(p.paidAmount, p.payableAmount), 0);
    return { collected, pending, discount, refunded, net: collected - refunded };
  }, [payments]);
}

// ── Trainer ──
export function useTrainerBatches(trainerId?: string) {
  const batches = batchesStore.useAll();
  return useMemo(
    () => (trainerId ? batches.filter((b) => b.trainerIds.includes(trainerId)) : []),
    [batches, trainerId],
  );
}

export function useTrainerCourses(trainerId?: string) {
  const batches = useTrainerBatches(trainerId);
  const courses = coursesStore.useAll();
  return useMemo(() => {
    const ids = new Set(batches.map((b) => b.courseId));
    return courses.filter((c) => ids.has(c.id));
  }, [batches, courses]);
}

export function useTrainerStudents(trainerId?: string) {
  const batches = useTrainerBatches(trainerId);
  const enrollments = enrollmentsStore.useAll();
  const users = usersStore.useAll();
  return useMemo(() => {
    const batchIds = new Set(batches.map((b) => b.id));
    return enrollments
      .filter((e) => e.batchId && batchIds.has(e.batchId) && e.status !== "cancelled")
      .map((en) => ({
        enrollment: en,
        student: users.find((u) => u.id === en.studentId),
        batch: batches.find((b) => b.id === en.batchId),
      }))
      .filter(
        (r): r is { enrollment: T.Enrollment; student: T.User; batch: T.Batch } =>
          Boolean(r.student && r.batch),
      );
  }, [batches, enrollments, users]);
}

export function useTrainerLiveClasses(trainerId?: string) {
  const list = liveClassesStore.useAll();
  return useMemo(
    () => (trainerId ? list.filter((lc) => lc.trainerId === trainerId) : []),
    [list, trainerId],
  );
}

export function useTrainerAssignments(trainerId?: string) {
  const list = assignmentsStore.useAll();
  return useMemo(
    () => (trainerId ? list.filter((a) => a.trainerId === trainerId) : []),
    [list, trainerId],
  );
}

// ── Student ──
export function useStudentEnrollments(studentId?: string) {
  const enrollments = enrollmentsStore.useAll();
  return useMemo(
    () => (studentId ? enrollments.filter((e) => e.studentId === studentId) : []),
    [enrollments, studentId],
  );
}

export function useStudentCourses(studentId?: string) {
  const enrollments = useStudentEnrollments(studentId);
  const courses = coursesStore.useAll();
  return useMemo(
    () =>
      enrollments
        .filter((e) => e.status === "active" || e.status === "completed")
        .map((en) => ({ enrollment: en, course: courses.find((c) => c.id === en.courseId) }))
        .filter((r): r is { enrollment: T.Enrollment; course: T.Course } => Boolean(r.course)),
    [enrollments, courses],
  );
}

export function useStudentPayments(studentId?: string) {
  const payments = paymentsStore.useAll();
  return useMemo(
    () => (studentId ? payments.filter((p) => p.studentId === studentId) : []),
    [payments, studentId],
  );
}

export function useInstallmentsForPayment(paymentId?: string) {
  const list = installmentsStore.useAll();
  return useMemo(
    () => (paymentId ? list.filter((i) => i.paymentId === paymentId) : []),
    [list, paymentId],
  );
}

export function useStudentLiveClasses(studentId?: string) {
  const enrollments = useStudentEnrollments(studentId);
  const liveClasses = liveClassesStore.useAll();
  return useMemo(() => {
    const batchIds = new Set(
      enrollments.filter((e) => e.status !== "cancelled" && e.batchId).map((e) => e.batchId as string),
    );
    return liveClasses.filter((lc) => batchIds.has(lc.batchId));
  }, [enrollments, liveClasses]);
}

export function useStudentAssignments(studentId?: string) {
  const enrollments = useStudentEnrollments(studentId);
  const assignments = assignmentsStore.useAll();
  return useMemo(() => {
    const batchIds = new Set(
      enrollments.filter((e) => e.status !== "cancelled" && e.batchId).map((e) => e.batchId as string),
    );
    return assignments.filter(
      (a) => a.status === "published" && (!a.batchId || batchIds.has(a.batchId)),
    );
  }, [enrollments, assignments]);
}

export function useStudentQuizzes(studentId?: string) {
  const enrollments = useStudentEnrollments(studentId);
  const quizzes = quizzesStore.useAll();
  return useMemo(() => {
    const batchIds = new Set(
      enrollments.filter((e) => e.status !== "cancelled" && e.batchId).map((e) => e.batchId as string),
    );
    return quizzes.filter(
      (q) => q.status === "published" && (!q.batchId || batchIds.has(q.batchId)),
    );
  }, [enrollments, quizzes]);
}

// ── Admin dashboard aggregates ──
export function useAdminKpis() {
  const courses = coursesStore.useAll();
  const users = usersStore.useAll();
  const batches = batchesStore.useAll();
  const enrollments = enrollmentsStore.useAll();
  const payments = paymentsStore.useAll();
  const liveClasses = liveClassesStore.useAll();

  return useMemo(() => {
    const today = new Date().toDateString();
    const activeEnrollments = enrollments.filter((e) => e.status !== "cancelled");
    const collected = payments.reduce((s, p) => s + p.paidAmount, 0);
    const pending = payments.reduce((s, p) => s + p.balanceAmount, 0);
    return {
      totalCourses: courses.length,
      publishedCourses: courses.filter((c) => c.status === "published").length,
      totalStudents: users.filter((u) => u.role === "student").length,
      totalTrainers: users.filter((u) => u.role === "trainer").length,
      activeBatches: batches.filter((b) => b.status === "active").length,
      totalEnrollments: activeEnrollments.length,
      todaysClasses: liveClasses.filter(
        (lc) => new Date(lc.startDateTime).toDateString() === today,
      ).length,
      totalCollected: collected,
      pendingAmount: pending,
    };
  }, [courses, users, batches, enrollments, payments, liveClasses]);
}

// Attendance %
export function useStudentAttendancePct(studentId?: string) {
  const list = attendanceStore.useAll();
  return useMemo(() => {
    if (!studentId) return 0;
    const own = list.filter((a) => a.studentId === studentId);
    if (own.length === 0) return 0;
    const present = own.filter((a) => a.status === "present" || a.status === "late").length;
    return Math.round((present / own.length) * 100);
  }, [list, studentId]);
}
