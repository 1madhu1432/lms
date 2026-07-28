// Deterministic connected demo data. Every ID references a real record.
import type * as T from "./types";

export const SEED_VERSION = "v3-2026-07-22";
export const VERSION_KEY = "lms_seed_version";
const TENANT = "lumen";

// Trivial reversible "hash" for the frontend demo only — do NOT reuse.
function hash(pw: string) {
  return `dh_${pw.split("").reverse().join("")}`;
}

const now = new Date();
const iso = (d: Date) => d.toISOString();
const daysFromNow = (n: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export function buildSeed() {
  // Users
  const admin: T.User = {
    id: "u_admin",
    tenantId: TENANT,
    name: "Admin User",
    email: "admin@lms.dev",
    role: "admin",
    passwordHash: hash("admin123"),
    status: "active",
    createdAt: iso(now),
  };

  const trainers: T.User[] = [
    {
      id: "u_t1",
      tenantId: TENANT,
      name: "Priya Sharma",
      email: "trainer@lms.dev",
      phone: "+91 90000 00001",
      role: "trainer",
      passwordHash: hash("trainer123"),
      status: "active",
      createdAt: iso(now),
    },
    {
      id: "u_t2",
      tenantId: TENANT,
      name: "Arjun Mehta",
      email: "arjun@lms.dev",
      phone: "+91 90000 00002",
      role: "trainer",
      passwordHash: hash("trainer123"),
      status: "active",
      createdAt: iso(now),
    },
    {
      id: "u_t3",
      tenantId: TENANT,
      name: "Neha Kapoor",
      email: "neha@lms.dev",
      phone: "+91 90000 00003",
      role: "trainer",
      passwordHash: hash("trainer123"),
      status: "active",
      createdAt: iso(now),
    },
  ];

  const studentNames = [
    "Aditi Rao", "Karan Patel", "Meera Nair", "Vikram Singh", "Riya Desai",
    "Anil Kumar", "Sneha Iyer", "Rohan Gupta", "Kavya Reddy", "Aryan Malhotra",
    "Pooja Shah", "Nikhil Bose", "Ishita Menon", "Tanmay Joshi", "Divya Krishnan",
    "Rahul Verma", "Sneha Kapoor", "Manish Yadav", "Ananya Roy", "Siddharth Nair",
  ];
  const students: T.User[] = studentNames.map((name, i) => ({
    id: `u_s${String(i + 1).padStart(2, "0")}`,
    tenantId: TENANT,
    name,
    email:
      i === 0
        ? "student@lms.dev"
        : `${name.toLowerCase().replace(/\s+/g, ".")}@student.dev`,
    phone: `+91 98${String(1000000 + i).padStart(7, "0")}`,
    role: "student",
    passwordHash: hash("student123"),
    status: "active",
    createdAt: iso(now),
  }));

  const users = [admin, ...trainers, ...students];

  // Courses (5)
  const courses: T.Course[] = [
    {
      id: "fs-react", tenantId: TENANT, title: "Full-Stack React & Node", slug: "fs-react",
      description: "Build production-grade full-stack apps with React 19, Node, and PostgreSQL. Includes real-world projects and code reviews.",
      categoryId: "web",
      thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=60",
      durationDays: 84, price: 25000, currency: "INR", status: "published",
      createdAt: iso(now), updatedAt: iso(now),
    },
    {
      id: "py-ds", tenantId: TENANT, title: "Python for Data Science", slug: "py-ds",
      description: "Master pandas, NumPy, and scikit-learn. Ship real ML notebooks and dashboards.",
      categoryId: "data",
      thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=60",
      durationDays: 70, price: 20000, currency: "INR", status: "published",
      createdAt: iso(now), updatedAt: iso(now),
    },
    {
      id: "ui-ux", tenantId: TENANT, title: "Product Design & UI/UX", slug: "ui-ux",
      description: "From user research to Figma prototypes. Build a portfolio-ready case study.",
      categoryId: "design",
      thumbnail: "https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800&q=60",
      durationDays: 56, price: 18000, currency: "INR", status: "published",
      createdAt: iso(now), updatedAt: iso(now),
    },
    {
      id: "aws-cloud", tenantId: TENANT, title: "AWS Cloud Practitioner", slug: "aws-cloud",
      description: "Prep for the AWS CCP certification with hands-on labs across EC2, S3, IAM, and VPC.",
      categoryId: "cloud",
      thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=60",
      durationDays: 42, price: 15000, currency: "INR", status: "published",
      createdAt: iso(now), updatedAt: iso(now),
    },
    {
      id: "devops", tenantId: TENANT, title: "DevOps with Docker & K8s", slug: "devops",
      description: "Containerize apps, orchestrate with Kubernetes, and ship with confidence using modern CI/CD.",
      categoryId: "devops",
      thumbnail: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=60",
      durationDays: 63, price: 22000, currency: "INR", status: "published",
      createdAt: iso(now), updatedAt: iso(now),
    },
  ];

  // Batches (8)
  const batches: T.Batch[] = [
    {
      id: "b_fsr_a", tenantId: TENANT, courseId: "fs-react",
      name: "FSR-July-2026-A", code: "FSR-26-A",
      trainerIds: ["u_t1"],
      startDate: daysFromNow(-30), endDate: daysFromNow(54),
      capacity: 30, classDays: ["Mon", "Wed", "Fri"],
      startTime: "18:00", endTime: "20:00",
      deliveryMode: "online", meetingPlatform: "zoom", status: "active",
    },
    {
      id: "b_fsr_b", tenantId: TENANT, courseId: "fs-react",
      name: "FSR-Aug-2026-B", code: "FSR-26-B",
      trainerIds: ["u_t1"],
      startDate: daysFromNow(14), endDate: daysFromNow(98),
      capacity: 30, classDays: ["Tue", "Thu"],
      startTime: "19:00", endTime: "21:00",
      deliveryMode: "online", meetingPlatform: "google_meet", status: "upcoming",
    },
    {
      id: "b_pds_a", tenantId: TENANT, courseId: "py-ds",
      name: "PDS-July-2026-A", code: "PDS-26-A",
      trainerIds: ["u_t2"],
      startDate: daysFromNow(-20), endDate: daysFromNow(50),
      capacity: 25, classDays: ["Mon", "Wed"],
      startTime: "19:30", endTime: "21:00",
      deliveryMode: "online", meetingPlatform: "google_meet", status: "active",
    },
    {
      id: "b_pds_b", tenantId: TENANT, courseId: "py-ds",
      name: "PDS-Sep-2026-B", code: "PDS-26-B",
      trainerIds: ["u_t2"],
      startDate: daysFromNow(45), endDate: daysFromNow(115),
      capacity: 25, classDays: ["Sat", "Sun"],
      startTime: "10:00", endTime: "12:00",
      deliveryMode: "hybrid", meetingPlatform: "zoom", status: "upcoming",
    },
    {
      id: "b_ux_a", tenantId: TENANT, courseId: "ui-ux",
      name: "UX-July-2026-A", code: "UX-26-A",
      trainerIds: ["u_t3"],
      startDate: daysFromNow(-10), endDate: daysFromNow(46),
      capacity: 20, classDays: ["Tue", "Thu"],
      startTime: "17:00", endTime: "19:00",
      deliveryMode: "online", meetingPlatform: "google_meet", status: "active",
    },
    {
      id: "b_aws_a", tenantId: TENANT, courseId: "aws-cloud",
      name: "AWS-June-2026-A", code: "AWS-26-A",
      trainerIds: ["u_t2"],
      startDate: daysFromNow(-40), endDate: daysFromNow(2),
      capacity: 25, classDays: ["Sat"],
      startTime: "10:00", endTime: "13:00",
      deliveryMode: "online", meetingPlatform: "zoom", status: "active",
    },
    {
      id: "b_devops_a", tenantId: TENANT, courseId: "devops",
      name: "DEV-July-2026-A", code: "DEV-26-A",
      trainerIds: ["u_t1", "u_t2"],
      startDate: daysFromNow(-15), endDate: daysFromNow(48),
      capacity: 25, classDays: ["Mon", "Wed", "Fri"],
      startTime: "20:00", endTime: "22:00",
      deliveryMode: "online", meetingPlatform: "zoom", status: "active",
    },
    {
      id: "b_devops_b", tenantId: TENANT, courseId: "devops",
      name: "DEV-Sep-2026-B", code: "DEV-26-B",
      trainerIds: ["u_t1"],
      startDate: daysFromNow(60), endDate: daysFromNow(123),
      capacity: 25, classDays: ["Tue", "Thu"],
      startTime: "19:00", endTime: "21:00",
      deliveryMode: "online", meetingPlatform: "teams", status: "upcoming",
    },
  ];

  // Enrollments + Payments + Installments
  const enrollments: T.Enrollment[] = [];
  const payments: T.Payment[] = [];
  const installments: T.PaymentInstallment[] = [];

  type PlanRow = {
    studentIdx: number;
    courseId: string;
    batchId?: string;
    paymentStatus: T.EnrollmentPaymentStatus;
    enrollmentStatus?: T.EnrollmentStatus;
    progress?: number;
    discount?: number;
    source?: T.EnrollmentSource;
  };
  const plan: PlanRow[] = [
    // Aditi (u_s01) — demo student
    { studentIdx: 0, courseId: "fs-react", batchId: "b_fsr_a", paymentStatus: "paid", progress: 62 },
    { studentIdx: 6, courseId: "fs-react", batchId: "b_fsr_a", paymentStatus: "paid", progress: 78 },
    { studentIdx: 7, courseId: "fs-react", batchId: "b_fsr_a", paymentStatus: "partially_paid", progress: 40 },
    { studentIdx: 8, courseId: "fs-react", batchId: "b_fsr_a", paymentStatus: "paid", progress: 55 },
    { studentIdx: 9, courseId: "fs-react", batchId: "b_fsr_a", paymentStatus: "paid", progress: 30 },
    { studentIdx: 10, courseId: "fs-react", batchId: "b_fsr_a", paymentStatus: "pending", progress: 12 },
    { studentIdx: 11, courseId: "fs-react", batchId: "b_fsr_b", paymentStatus: "paid", progress: 0 },
    { studentIdx: 12, courseId: "fs-react", batchId: "b_fsr_b", paymentStatus: "partially_paid", progress: 0 },
    { studentIdx: 13, courseId: "fs-react", paymentStatus: "paid", progress: 0 }, // unassigned
    { studentIdx: 1, courseId: "py-ds", batchId: "b_pds_a", paymentStatus: "paid", progress: 45 },
    { studentIdx: 14, courseId: "py-ds", batchId: "b_pds_a", paymentStatus: "paid", progress: 60 },
    { studentIdx: 15, courseId: "py-ds", batchId: "b_pds_a", paymentStatus: "paid", progress: 25 },
    { studentIdx: 16, courseId: "py-ds", batchId: "b_pds_a", paymentStatus: "partially_paid", progress: 20 },
    { studentIdx: 17, courseId: "py-ds", batchId: "b_pds_b", paymentStatus: "paid", progress: 0 },
    { studentIdx: 18, courseId: "py-ds", paymentStatus: "pending", progress: 0 },
    { studentIdx: 2, courseId: "ui-ux", batchId: "b_ux_a", paymentStatus: "paid", progress: 50 },
    { studentIdx: 3, courseId: "ui-ux", batchId: "b_ux_a", paymentStatus: "paid", progress: 35 },
    { studentIdx: 19, courseId: "ui-ux", batchId: "b_ux_a", paymentStatus: "paid", progress: 42 },
    { studentIdx: 4, courseId: "ui-ux", batchId: "b_ux_a", paymentStatus: "partially_paid", progress: 18 },
    { studentIdx: 4, courseId: "aws-cloud", batchId: "b_aws_a", paymentStatus: "paid", progress: 100, enrollmentStatus: "completed" },
    { studentIdx: 5, courseId: "aws-cloud", batchId: "b_aws_a", paymentStatus: "paid", progress: 90 },
    { studentIdx: 0, courseId: "aws-cloud", batchId: "b_aws_a", paymentStatus: "paid", progress: 100, enrollmentStatus: "completed" },
    { studentIdx: 6, courseId: "aws-cloud", batchId: "b_aws_a", paymentStatus: "paid", progress: 85 },
    { studentIdx: 3, courseId: "devops", batchId: "b_devops_a", paymentStatus: "paid", progress: 22 },
    { studentIdx: 5, courseId: "devops", batchId: "b_devops_a", paymentStatus: "paid", progress: 18 },
    { studentIdx: 11, courseId: "devops", batchId: "b_devops_a", paymentStatus: "partially_paid", progress: 30 },
    { studentIdx: 12, courseId: "devops", batchId: "b_devops_a", paymentStatus: "paid", progress: 25 },
    { studentIdx: 1, courseId: "devops", batchId: "b_devops_b", paymentStatus: "paid", progress: 0 },
    { studentIdx: 2, courseId: "devops", paymentStatus: "pending", progress: 0 },
    // Cancelled + refunded
    { studentIdx: 15, courseId: "fs-react", paymentStatus: "refunded", enrollmentStatus: "cancelled", progress: 0, source: "payment" },
  ];

  plan.forEach((row, i) => {
    const student = students[row.studentIdx];
    const course = courses.find((c) => c.id === row.courseId)!;
    const discount = row.discount ?? 0;
    const payable = course.price - discount;
    const status: T.EnrollmentStatus = row.enrollmentStatus ?? "active";
    const enrollmentId = `e_${String(i + 1).padStart(3, "0")}`;
    const enrolledAt = daysFromNow(-30 + i);

    enrollments.push({
      id: enrollmentId, tenantId: TENANT,
      studentId: student.id, courseId: row.courseId, batchId: row.batchId,
      enrolledAt,
      enrollmentSource: row.source ?? (i % 7 === 0 ? "admin" : "payment"),
      paymentStatus: row.paymentStatus,
      status,
      progressPercentage: row.progress ?? 0,
      completedLessonIds: [],
    });

    let paid = 0;
    let payStatus: T.PaymentStatus = "created";
    if (row.paymentStatus === "paid") { paid = payable; payStatus = "paid"; }
    else if (row.paymentStatus === "partially_paid") { paid = Math.round(payable * 0.4); payStatus = "partially_paid"; }
    else if (row.paymentStatus === "pending") { paid = 0; payStatus = "pending"; }
    else if (row.paymentStatus === "refunded") { paid = 0; payStatus = "refunded"; }
    else if (row.paymentStatus === "failed") { paid = 0; payStatus = "failed"; }

    const paymentId = `p_${String(i + 1).padStart(3, "0")}`;
    payments.push({
      id: paymentId, tenantId: TENANT,
      studentId: student.id, courseId: row.courseId, enrollmentId, batchId: row.batchId,
      courseFee: course.price, discountAmount: discount, payableAmount: payable,
      paidAmount: paid, balanceAmount: payable - paid,
      currency: "INR",
      paymentMethod: row.paymentStatus === "partially_paid" ? "upi" : "demo_razorpay",
      paymentType: row.paymentStatus === "partially_paid" ? "installment" : "full",
      status: payStatus,
      transactionId: paid > 0 ? `TXN${100000 + i}` : undefined,
      paidAt: paid > 0 ? enrolledAt : undefined,
      createdAt: enrolledAt, updatedAt: enrolledAt,
    });

    if (row.paymentStatus === "partially_paid") {
      const first = Math.round(payable * 0.4);
      const second = Math.round(payable * 0.3);
      const third = payable - first - second;
      installments.push(
        { id: `${paymentId}_i1`, paymentId, installmentNumber: 1, title: "Installment 1", amount: first, paidAmount: first, dueDate: enrolledAt, paidAt: enrolledAt, status: "paid" },
        { id: `${paymentId}_i2`, paymentId, installmentNumber: 2, title: "Installment 2", amount: second, paidAmount: 0, dueDate: daysFromNow(20 + i), status: "pending" },
        { id: `${paymentId}_i3`, paymentId, installmentNumber: 3, title: "Installment 3", amount: third, paidAmount: 0, dueDate: daysFromNow(50 + i), status: "upcoming" },
      );
    }
  });

  // Live classes
  const liveClasses: T.LiveClass[] = [];
  const lcPlan: { courseId: string; batchId: string; trainerId: string; title: string; dayOffset: number; hour: number; status?: T.LiveClassStatus }[] = [
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "React Server Components Deep Dive", dayOffset: 0, hour: 18 },
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "Suspense & Streaming", dayOffset: 2, hour: 18 },
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "Auth Patterns Workshop", dayOffset: 4, hour: 18 },
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "State Management Q&A", dayOffset: -3, hour: 18, status: "completed" },
    { courseId: "py-ds", batchId: "b_pds_a", trainerId: "u_t2", title: "Feature Engineering", dayOffset: 1, hour: 19 },
    { courseId: "py-ds", batchId: "b_pds_a", trainerId: "u_t2", title: "Pandas GroupBy", dayOffset: 3, hour: 19 },
    { courseId: "ui-ux", batchId: "b_ux_a", trainerId: "u_t3", title: "Portfolio Review", dayOffset: 2, hour: 17 },
    { courseId: "ui-ux", batchId: "b_ux_a", trainerId: "u_t3", title: "Design Systems Workshop", dayOffset: 5, hour: 17 },
    { courseId: "devops", batchId: "b_devops_a", trainerId: "u_t1", title: "Kubernetes Networking", dayOffset: 1, hour: 20 },
    { courseId: "devops", batchId: "b_devops_a", trainerId: "u_t1", title: "Helm & CI/CD Pipelines", dayOffset: 3, hour: 20 },
  ];
  lcPlan.forEach((p, i) => {
    const start = new Date(now);
    start.setDate(start.getDate() + p.dayOffset);
    start.setHours(p.hour, 0, 0, 0);
    const end = new Date(start);
    end.setHours(end.getHours() + 1);
    liveClasses.push({
      id: `lc_${String(i + 1).padStart(3, "0")}`, tenantId: TENANT,
      courseId: p.courseId, batchId: p.batchId, trainerId: p.trainerId,
      title: p.title, meetingLink: "https://zoom.us/j/demo",
      startDateTime: iso(start), endDateTime: iso(end),
      status: p.status ?? (p.dayOffset < 0 ? "completed" : "scheduled"),
    });
  });

  // Assignments
  const assignments: T.Assignment[] = [];
  const aPlan = [
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "Build a Todo App with Hooks", desc: "Ship a working todo with add/edit/delete + localStorage.", days: 5 },
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "REST API with Express", desc: "CRUD API with auth + pagination.", days: 8 },
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "Two Sum (Coding)", desc: "Return indices of two numbers summing to target.", days: -2 },
    { courseId: "fs-react", batchId: "b_fsr_a", trainerId: "u_t1", title: "Component Library", desc: "Build 5 reusable components with Storybook.", days: -8 },
    { courseId: "py-ds", batchId: "b_pds_a", trainerId: "u_t2", title: "SQL Joins Practice", desc: "Solve 10 join queries.", days: -5 },
    { courseId: "py-ds", batchId: "b_pds_a", trainerId: "u_t2", title: "Pandas Data Cleaning", desc: "Clean the provided dataset.", days: 3 },
    { courseId: "py-ds", batchId: "b_pds_a", trainerId: "u_t2", title: "First ML Model", desc: "Train a linear regression on housing data.", days: 10 },
    { courseId: "ui-ux", batchId: "b_ux_a", trainerId: "u_t3", title: "User Interviews Report", desc: "Conduct 3 user interviews and write insights.", days: 4 },
    { courseId: "ui-ux", batchId: "b_ux_a", trainerId: "u_t3", title: "Wireframe Prototype", desc: "Ship a mid-fi Figma prototype.", days: 9 },
    { courseId: "devops", batchId: "b_devops_a", trainerId: "u_t1", title: "Dockerize an App", desc: "Write Dockerfile + compose for the sample app.", days: 6 },
    { courseId: "devops", batchId: "b_devops_a", trainerId: "u_t1", title: "K8s Deployment", desc: "Deploy the sample to a local kind cluster.", days: 12 },
    { courseId: "aws-cloud", batchId: "b_aws_a", trainerId: "u_t2", title: "S3 Static Site", desc: "Host a static site on S3 + CloudFront.", days: -3 },
  ];
  aPlan.forEach((p, i) => {
    assignments.push({
      id: `a_${String(i + 1).padStart(3, "0")}`, tenantId: TENANT,
      courseId: p.courseId, batchId: p.batchId, trainerId: p.trainerId,
      title: p.title, description: p.desc,
      dueDate: daysFromNow(p.days), maxMarks: 100, status: "published",
      createdAt: daysFromNow(p.days - 14),
    });
  });

  // Quizzes
  const quizzes: T.Quiz[] = [];
  const qq = (q: string, opts: string[], answer: number) => ({ q, opts, answer });
  const baseQs = [
    qq("Which hook is used for side effects?", ["useState", "useEffect", "useMemo", "useRef"], 1),
    qq("JSX compiles to?", ["HTML", "React.createElement calls", "CSS", "JSON"], 1),
    qq("Context is used for?", ["Fetching", "Sharing state across tree", "Routing", "Testing"], 1),
    qq("Key prop is for?", ["Styling", "Identity in lists", "Events", "Refs"], 1),
  ];
  const qPlan = [
    { courseId: "fs-react", batchId: "b_fsr_a", title: "React Fundamentals" },
    { courseId: "fs-react", batchId: "b_fsr_a", title: "Hooks Deep Dive" },
    { courseId: "fs-react", batchId: "b_fsr_a", title: "State & Effects" },
    { courseId: "py-ds", batchId: "b_pds_a", title: "Python Basics" },
    { courseId: "py-ds", batchId: "b_pds_a", title: "pandas Essentials" },
    { courseId: "py-ds", batchId: "b_pds_a", title: "scikit-learn Intro" },
    { courseId: "ui-ux", batchId: "b_ux_a", title: "UX Foundations" },
    { courseId: "ui-ux", batchId: "b_ux_a", title: "Figma Basics" },
    { courseId: "devops", batchId: "b_devops_a", title: "Docker Fundamentals" },
    { courseId: "aws-cloud", batchId: "b_aws_a", title: "AWS Core Services" },
  ];
  qPlan.forEach((p, i) => {
    quizzes.push({
      id: `qz_${String(i + 1).padStart(3, "0")}`, tenantId: TENANT,
      courseId: p.courseId, batchId: p.batchId, title: p.title,
      durationSeconds: 600, questions: baseQs, status: "published",
      dueDate: daysFromNow((i % 6) + 2),
    });
  });

  // Attendance for completed classes
  const attendance: T.Attendance[] = [];
  liveClasses.filter((lc) => lc.status === "completed").forEach((lc) => {
    const batchEnrollments = enrollments.filter(
      (e) => e.batchId === lc.batchId && e.status !== "cancelled",
    );
    batchEnrollments.forEach((en, idx) => {
      const status: T.Attendance["status"] =
        idx % 5 === 0 ? "absent" : idx % 7 === 0 ? "late" : "present";
      attendance.push({
        id: `att_${lc.id}_${en.id}`, liveClassId: lc.id,
        courseId: lc.courseId, batchId: lc.batchId, studentId: en.studentId,
        status, markedBy: lc.trainerId, markedAt: lc.endDateTime,
      });
    });
  });

  // Notifications
  const notifications: T.NotificationItem[] = [
    { id: "n1", userId: students[0].id, title: "New live class scheduled", body: "React Server Components Deep Dive is scheduled.", read: false, createdAt: daysFromNow(-1), href: "/student/live" },
    { id: "n2", userId: students[0].id, title: "Assignment due soon", body: "Build a Todo App with Hooks is due in 5 days.", read: false, createdAt: daysFromNow(-1), href: "/student/assignments" },
    { id: "n3", userId: trainers[0].id, title: "New enrollment", body: "A new student joined FSR-July-2026-A.", read: false, createdAt: daysFromNow(-2), href: "/trainer/students" },
    { id: "n4", userId: admin.id, title: "Monthly report ready", body: "July revenue report is available.", read: false, createdAt: daysFromNow(-1), href: "/admin/reports" },
  ];

  return {
    users, courses, batches,
    enrollments, payments, installments,
    liveClasses, assignments, quizzes, attendance,
    notifications,
  };
}
