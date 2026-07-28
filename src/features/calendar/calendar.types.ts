export type CalendarRole = "admin" | "trainer" | "student";

export type EventType =
  | "live_class"
  | "assignment"
  | "quiz"
  | "exam"
  | "coding_assessment"
  | "course"
  | "batch"
  | "holiday"
  | "webinar"
  | "workshop"
  | "personal_reminder"
  | "announcement";

export type EventStatus = "scheduled" | "completed" | "cancelled" | "rescheduled";

export type MeetingPlatform = "zoom" | "google_meet" | "teams" | "offline";

export type Visibility =
  | "all"
  | "trainers"
  | "students"
  | "course"
  | "batch"
  | "selected_users"
  | "private";

export type Recurrence = {
  frequency: "daily" | "weekly" | "monthly";
  interval: number;
  endDate?: string;
};

export type CalendarEvent = {
  id: string;
  tenantId: string;
  title: string;
  description?: string;
  eventType: EventType;
  courseId?: string;
  batchId?: string;
  trainerId?: string;
  studentIds?: string[];
  createdBy: string;
  createdByRole: CalendarRole;
  startDateTime: string; // ISO
  endDateTime: string; // ISO
  meetingPlatform?: MeetingPlatform;
  meetingLink?: string;
  location?: string;
  visibility: Visibility;
  recurrence?: Recurrence;
  reminderMinutes?: number[];
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
};

export type CalendarView = "month" | "week" | "day" | "agenda";

export type CurrentUser = {
  id: string;
  name: string;
  role: CalendarRole;
  tenantId: string;
  courseIds: string[]; // enrolled (student) or assigned (trainer)
  batchIds: string[];
};
