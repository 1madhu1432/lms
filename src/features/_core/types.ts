// Unified LMS domain types. Single source of truth used by all portals.

export type Role = "admin" | "trainer" | "student";
export type UserStatus = "active" | "inactive" | "suspended";

export type User = {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  /** demo-only hashed password (never plaintext) */
  passwordHash: string;
  status: UserStatus;
  createdAt: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  idProof?: {
    name: string;
    type: string;
    dataUrl: string;
    uploadedAt: string;
    docType?: string;
  };
};

export type CourseStatus = "draft" | "published" | "archived";
export type Course = {
  id: string;
  tenantId: string;
  title: string;
  slug: string;
  description: string;
  categoryId: string;
  thumbnail?: string;
  bannerUrl?: string;
  durationDays: number;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  currency: "INR";
  status: CourseStatus;
  level?: "beginner" | "intermediate" | "advanced";
  language?: string;
  highlights?: string[];
  requirements?: string[];
  whatYouLearn?: string[];
  createdAt: string;
  updatedAt: string;
};

export type BatchStatus = "upcoming" | "active" | "completed" | "cancelled";
export type Batch = {
  id: string;
  tenantId: string;
  courseId: string;
  name: string;
  code: string;
  trainerIds: string[];
  startDate: string;
  endDate: string;
  capacity: number;
  classDays: string[];
  startTime?: string;
  endTime?: string;
  deliveryMode: "online" | "offline" | "hybrid";
  meetingPlatform?: "zoom" | "google_meet" | "teams";
  status: BatchStatus;
};

export type EnrollmentStatus = "active" | "completed" | "suspended" | "cancelled";
export type EnrollmentSource = "admin" | "payment" | "coupon" | "free";
export type EnrollmentPaymentStatus =
  | "paid"
  | "pending"
  | "partially_paid"
  | "failed"
  | "refunded";

export type Enrollment = {
  id: string;
  tenantId: string;
  studentId: string;
  courseId: string;
  batchId?: string;
  enrolledAt: string;
  enrollmentSource: EnrollmentSource;
  paymentStatus: EnrollmentPaymentStatus;
  status: EnrollmentStatus;
  progressPercentage: number;
  completedLessonIds: string[];
};

export type PaymentStatus =
  | "created"
  | "pending"
  | "paid"
  | "partially_paid"
  | "failed"
  | "refunded"
  | "partially_refunded";

export type Payment = {
  id: string;
  tenantId: string;
  studentId: string;
  courseId: string;
  enrollmentId: string;
  batchId?: string;
  courseFee: number;
  discountAmount: number;
  payableAmount: number;
  paidAmount: number;
  balanceAmount: number;
  currency: "INR";
  paymentMethod:
    | "demo_razorpay"
    | "upi"
    | "card"
    | "net_banking"
    | "cash"
    | "bank_transfer";
  paymentType: "full" | "installment" | "offline";
  status: PaymentStatus;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type InstallmentStatus =
  | "upcoming"
  | "pending"
  | "paid"
  | "overdue"
  | "partially_paid";
export type PaymentInstallment = {
  id: string;
  paymentId: string;
  installmentNumber: number;
  title: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  paidAt?: string;
  status: InstallmentStatus;
};

export type LiveClassStatus = "scheduled" | "live" | "completed" | "cancelled";
export type LiveClass = {
  id: string;
  tenantId: string;
  courseId: string;
  batchId: string;
  trainerId: string;
  title: string;
  meetingLink: string;
  startDateTime: string;
  endDateTime: string;
  status: LiveClassStatus;
};

export type AssignmentStatus = "draft" | "published";
export type Assignment = {
  id: string;
  tenantId: string;
  courseId: string;
  batchId?: string;
  trainerId: string;
  title: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  status: AssignmentStatus;
  createdAt: string;
};

export type AssignmentSubmission = {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  content: string;
  fileName?: string;
  status: "submitted" | "graded";
  score?: number;
  feedback?: string;
};

export type Quiz = {
  id: string;
  tenantId: string;
  courseId: string;
  batchId?: string;
  title: string;
  durationSeconds: number;
  questions: { q: string; opts: string[]; answer: number }[];
  status: "draft" | "published";
  dueDate?: string;
};

export type QuizAttempt = {
  id: string;
  quizId: string;
  studentId: string;
  score: number;
  total: number;
  submittedAt: string;
};

export type Attendance = {
  id: string;
  liveClassId: string;
  courseId: string;
  batchId: string;
  studentId: string;
  status: "present" | "absent" | "late" | "excused";
  markedBy: string;
  markedAt: string;
};

export type NotificationItem = {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  href?: string;
};
