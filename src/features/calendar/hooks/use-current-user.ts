import type { CalendarRole, CurrentUser } from "../calendar.types";
import { courses, batches } from "@/data/mock";

/** Frontend-only identity resolver. Backend would derive this from the session. */
export function getCurrentUser(role: CalendarRole): CurrentUser {
  const tenantId = "lumen";
  if (role === "admin") {
    return { id: "admin", name: "Admin", role, tenantId, courseIds: [], batchIds: [] };
  }
  if (role === "trainer") {
    const name = "Priya Sharma";
    const courseIds = courses.filter((c) => c.trainer === name).map((c) => c.id);
    const batchIds = batches.filter((b) => b.trainer === name).map((b) => b.id);
    return { id: name, name, role, tenantId, courseIds, batchIds };
  }
  // student — Aditi Rao, enrolled in Full-Stack React & Node
  const enrolledCourseTitle = "Full-Stack React & Node";
  const courseIds = courses.filter((c) => c.title === enrolledCourseTitle).map((c) => c.id);
  const batchIds = batches.filter((b) => b.course === enrolledCourseTitle).map((b) => b.id);
  return { id: "s1", name: "Aditi Rao", role, tenantId, courseIds, batchIds };
}
