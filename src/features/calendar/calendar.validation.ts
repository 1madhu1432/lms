import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  description: z.string().max(2000).optional(),
  eventType: z.enum([
    "live_class","assignment","quiz","exam","coding_assessment","course","batch",
    "holiday","webinar","workshop","personal_reminder","announcement",
  ]),
  courseId: z.string().optional(),
  batchId: z.string().optional(),
  trainerId: z.string().optional(),
  studentIds: z.array(z.string()).optional(),
  startDateTime: z.string().min(1, "Start date/time is required"),
  endDateTime: z.string().min(1, "End date/time is required"),
  meetingPlatform: z.enum(["zoom","google_meet","teams","offline"]).optional(),
  meetingLink: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  location: z.string().max(200).optional(),
  visibility: z.enum(["all","trainers","students","course","batch","selected_users","private"]),
  recurrence: z.object({
    frequency: z.enum(["daily","weekly","monthly"]),
    interval: z.number().int().min(1).max(52),
    endDate: z.string().optional(),
  }).optional(),
  reminderMinutes: z.array(z.number().int().nonnegative()).optional(),
  status: z.enum(["scheduled","completed","cancelled","rescheduled"]),
}).superRefine((val, ctx) => {
  if (new Date(val.endDateTime) <= new Date(val.startDateTime)) {
    ctx.addIssue({ code: "custom", path: ["endDateTime"], message: "End time must be after start time" });
  }
  const needsCourse: string[] = ["live_class","assignment","quiz","exam","coding_assessment","course"];
  if (needsCourse.includes(val.eventType) && !val.courseId) {
    ctx.addIssue({ code: "custom", path: ["courseId"], message: "Course is required for this event type" });
  }
  if (val.eventType === "batch" && !val.batchId) {
    ctx.addIssue({ code: "custom", path: ["batchId"], message: "Batch is required" });
  }
  if (val.eventType === "live_class" && !val.trainerId) {
    ctx.addIssue({ code: "custom", path: ["trainerId"], message: "Trainer is required for live classes" });
  }
  if (val.eventType === "live_class" && val.meetingPlatform && val.meetingPlatform !== "offline" && !val.meetingLink) {
    ctx.addIssue({ code: "custom", path: ["meetingLink"], message: "Meeting link is required for online live classes" });
  }
  if (val.recurrence?.endDate && new Date(val.recurrence.endDate) < new Date(val.startDateTime)) {
    ctx.addIssue({ code: "custom", path: ["recurrence","endDate"], message: "Recurrence end date cannot be before start" });
  }
});

export type EventFormValues = z.infer<typeof eventSchema>;
