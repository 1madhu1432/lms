// Static dummy data for LMS frontend prototype.

export type Course = {
  id: string;
  title: string;
  category: string;
  image: string;
  duration: string;
  price: number;
  trainer: string;
  rating: number;
  students: number;
  progress: number;
  overview: string;
  syllabus: { module: string; chapters: { title: string; lessons: string[] }[] }[];
};

export const courses: Course[] = [
  {
    id: "fs-react",
    title: "Full-Stack React & Node",
    category: "Web Development",
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=60",
    duration: "12 weeks",
    price: 499,
    trainer: "Priya Sharma",
    rating: 4.8,
    students: 1240,
    progress: 62,
    overview:
      "Build production-grade full-stack applications with React 19, Node.js, and PostgreSQL. Includes real-world projects and code reviews.",
    syllabus: [
      {
        module: "Module 1 — Foundations",
        chapters: [
          { title: "JavaScript Deep Dive", lessons: ["Closures", "Promises & async/await", "Modules & tooling"] },
          { title: "React Fundamentals", lessons: ["JSX", "Hooks", "Component patterns"] },
        ],
      },
      {
        module: "Module 2 — Backend",
        chapters: [
          { title: "Node & Express", lessons: ["REST APIs", "Middleware", "Auth with JWT"] },
          { title: "Databases", lessons: ["PostgreSQL basics", "Prisma ORM", "Migrations"] },
        ],
      },
      {
        module: "Module 3 — Ship it",
        chapters: [
          { title: "Testing & CI", lessons: ["Vitest", "Playwright", "GitHub Actions"] },
          { title: "Deploy", lessons: ["Docker", "Cloud hosting", "Observability"] },
        ],
      },
    ],
  },
  {
    id: "py-ds",
    title: "Python for Data Science",
    category: "Data Science",
    image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=60",
    duration: "10 weeks",
    price: 399,
    trainer: "Arjun Mehta",
    rating: 4.7,
    students: 980,
    progress: 24,
    overview:
      "Master pandas, NumPy, and scikit-learn. Ship real ML notebooks and dashboards, and prep for data analyst interviews.",
    syllabus: [
      { module: "Module 1 — Python", chapters: [{ title: "Basics", lessons: ["Types", "Control flow", "Functions"] }] },
      { module: "Module 2 — Analysis", chapters: [{ title: "pandas", lessons: ["DataFrames", "GroupBy", "Merging"] }] },
      { module: "Module 3 — ML", chapters: [{ title: "scikit-learn", lessons: ["Regression", "Classification", "Pipelines"] }] },
    ],
  },
  {
    id: "ui-ux",
    title: "Product Design & UI/UX",
    category: "Design",
    image: "https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800&q=60",
    duration: "8 weeks",
    price: 349,
    trainer: "Neha Kapoor",
    rating: 4.9,
    students: 720,
    progress: 0,
    overview:
      "From user research to Figma prototypes. Build a portfolio-ready case study and learn how great products get shipped.",
    syllabus: [
      { module: "Module 1 — Research", chapters: [{ title: "Discovery", lessons: ["Interviews", "Personas"] }] },
      { module: "Module 2 — Design", chapters: [{ title: "Figma", lessons: ["Components", "Auto-layout"] }] },
    ],
  },
  {
    id: "aws-cloud",
    title: "AWS Cloud Practitioner",
    category: "Cloud",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=60",
    duration: "6 weeks",
    price: 299,
    trainer: "Rahul Verma",
    rating: 4.6,
    students: 610,
    progress: 100,
    overview: "Prep for the AWS CCP certification with hands-on labs across EC2, S3, IAM, and VPC.",
    syllabus: [
      { module: "Module 1 — Core", chapters: [{ title: "Compute & Storage", lessons: ["EC2", "S3", "EBS"] }] },
    ],
  },
  {
    id: "devops",
    title: "DevOps with Docker & K8s",
    category: "DevOps",
    image: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=60",
    duration: "9 weeks",
    price: 449,
    trainer: "Sameer Iyer",
    rating: 4.7,
    students: 540,
    progress: 15,
    overview: "Containerize apps, orchestrate with Kubernetes, and ship with confidence using modern CI/CD.",
    syllabus: [
      { module: "Module 1 — Docker", chapters: [{ title: "Containers", lessons: ["Images", "Compose"] }] },
    ],
  },
  {
    id: "mobile-rn",
    title: "React Native Bootcamp",
    category: "Mobile",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=60",
    duration: "8 weeks",
    price: 379,
    trainer: "Priya Sharma",
    rating: 4.5,
    students: 430,
    progress: 0,
    overview: "Build iOS & Android apps with a shared codebase. Includes native modules and app-store publishing.",
    syllabus: [
      { module: "Module 1 — Basics", chapters: [{ title: "RN Core", lessons: ["Views", "Navigation"] }] },
    ],
  },
];

export const liveClasses = [
  { id: "l1", course: "Full-Stack React & Node", topic: "React Server Components Deep Dive", day: 1, date: "2026-07-22", time: "18:00", trainer: "Priya Sharma", platform: "Zoom" as const },
  { id: "l2", course: "Python for Data Science", topic: "Feature Engineering", day: 2, date: "2026-07-23", time: "19:30", trainer: "Arjun Mehta", platform: "Meet" as const },
  { id: "l3", course: "DevOps with Docker & K8s", topic: "K8s Networking", day: 3, date: "2026-07-24", time: "20:00", trainer: "Sameer Iyer", platform: "Zoom" as const },
  { id: "l4", course: "Product Design & UI/UX", topic: "Portfolio Review", day: 4, date: "2026-07-25", time: "17:00", trainer: "Neha Kapoor", platform: "Meet" as const },
  { id: "l5", course: "Full-Stack React & Node", topic: "Suspense & Streaming Q&A", day: 1, date: "2026-07-22", time: "20:00", trainer: "Priya Sharma", platform: "Meet" as const },
  { id: "l6", course: "Full-Stack React & Node", topic: "Auth Patterns Workshop", day: 2, date: "2026-07-23", time: "18:30", trainer: "Priya Sharma", platform: "Zoom" as const },
];

export const recordedVideos = [
  { id: "v1", courseId: "fs-react", title: "Intro to Hooks", day: 1, duration: "24:10", thumb: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=600&q=60", watched: true },
  { id: "v2", courseId: "fs-react", title: "useReducer patterns", day: 1, duration: "31:44", thumb: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=600&q=60", watched: true },
  { id: "v3", courseId: "fs-react", title: "Suspense & Streaming", day: 2, duration: "42:03", thumb: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=60", watched: false },
  { id: "v4", courseId: "fs-react", title: "Server Components", day: 2, duration: "38:20", thumb: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=60", watched: false },
  { id: "v5", courseId: "py-ds", title: "Pandas GroupBy", day: 3, duration: "27:11", thumb: "https://images.unsplash.com/photo-1516387938699-a93567ec168e?w=600&q=60", watched: false },
  { id: "v6", courseId: "py-ds", title: "scikit-learn Pipelines", day: 4, duration: "33:56", thumb: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=600&q=60", watched: false },
];

export const materials = [
  { id: "m1", courseId: "fs-react", name: "Course Handbook.pdf", day: 1, type: "PDF", size: "2.4 MB" },
  { id: "m2", courseId: "fs-react", name: "Week 3 Slides.pptx", day: 2, type: "PPT", size: "5.1 MB" },
  { id: "m3", courseId: "fs-react", name: "Starter Repo.zip", day: 2, type: "Source", size: "12 MB" },
  { id: "m4", courseId: "py-ds", name: "Reading List.docx", day: 3, type: "DOC", size: "180 KB" },
  { id: "m5", courseId: "py-ds", name: "Cheatsheet.pdf", day: 4, type: "PDF", size: "890 KB" },
];

export const assignments = [
  { id: "a1", courseId: "fs-react", title: "Build a Todo App with Hooks", day: 1, due: "2026-07-25", marks: 100, status: "pending" as const, description: "Ship a working todo app with add/edit/delete and localStorage persistence." },
  { id: "a2", courseId: "fs-react", title: "REST API with Express", day: 2, due: "2026-07-28", marks: 100, status: "pending" as const, description: "Create a CRUD API with auth and pagination." },
  { id: "a3", courseId: "fs-react", title: "Two Sum (Coding)", day: 2, due: "2026-07-20", marks: 50, status: "submitted" as const, description: "Given an array of integers, return indices of two numbers that add up to target." },
  { id: "a4", courseId: "fs-react", title: "Component Library", day: 3, due: "2026-07-14", marks: 100, status: "completed" as const, description: "Build 5 reusable components with Storybook.", score: 92 },
  { id: "a5", courseId: "py-ds", title: "SQL Joins Practice", day: 4, due: "2026-07-10", marks: 50, status: "completed" as const, description: "Solve 10 join queries.", score: 45 },
];

export const quiz = {
  title: "React Fundamentals Quiz",
  duration: 600,
  questions: [
    { q: "Which hook is used for side effects?", opts: ["useState", "useEffect", "useMemo", "useRef"], answer: 1 },
    { q: "JSX compiles to what?", opts: ["HTML", "React.createElement calls", "CSS", "JSON"], answer: 1 },
    { q: "Which is NOT a rule of hooks?", opts: ["Only call at top level", "Only call from React fns", "Call in loops", "Call in conditional-free order"], answer: 2 },
    { q: "Context is used for?", opts: ["Fetching", "Sharing state across tree", "Routing", "Testing"], answer: 1 },
    { q: "Key prop is for?", opts: ["Styling", "Identity in lists", "Events", "Refs"], answer: 1 },
  ],
};

export type QuizStatus = "pending" | "attempted" | "completed";
export const quizzes = [
  {
    id: "q1", day: 1, title: "React Fundamentals Quiz", duration: 600, status: "pending" as QuizStatus,
    questions: quiz.questions,
  },
  {
    id: "q2", day: 2, title: "Hooks & State Deep Dive", duration: 480, status: "attempted" as QuizStatus, score: 3,
    questions: [
      { q: "useMemo memoizes what?", opts: ["Components", "Values", "Effects", "Refs"], answer: 1 },
      { q: "useCallback returns?", opts: ["A value", "A memoized function", "A ref", "A promise"], answer: 1 },
      { q: "Which runs after paint?", opts: ["useLayoutEffect", "useEffect", "useMemo", "useState"], answer: 1 },
      { q: "Default value in useState is used when?", opts: ["Always", "Only initial render", "Every render", "Never"], answer: 1 },
    ],
  },
  {
    id: "q3", day: 3, title: "Routing & Data Fetching", duration: 540, status: "completed" as QuizStatus, score: 4,
    questions: [
      { q: "Loaders run when?", opts: ["After render", "Before matching component renders", "On click", "Never"], answer: 1 },
      { q: "What triggers loader refetch?", opts: ["Nothing", "invalidate()", "console.log", "useEffect"], answer: 1 },
      { q: "Nested routes render via?", opts: ["<Slot>", "<Outlet>", "<Children>", "<Portal>"], answer: 1 },
      { q: "Type-safe params come from?", opts: ["useState", "Route.useParams()", "window.location", "props"], answer: 1 },
      { q: "Search params typed via?", opts: ["validateSearch", "useSearch only", "any", "URLSearchParams"], answer: 0 },
    ],
  },
  {
    id: "q4", day: 4, title: "Testing & Deployment", duration: 420, status: "pending" as QuizStatus,
    questions: [
      { q: "Vitest is similar to?", opts: ["Cypress", "Jest", "Playwright", "Storybook"], answer: 1 },
      { q: "RTL emphasizes?", opts: ["Implementation", "User behavior", "Snapshots", "Coverage"], answer: 1 },
      { q: "CI stands for?", opts: ["Code Integrity", "Continuous Integration", "Central Index", "Custom Interface"], answer: 1 },
    ],
  },
];

export type CodingStatus = "pending" | "attempted" | "solved";
export type CodingDifficulty = "Easy" | "Medium" | "Hard";
export type CodingTestCase = { input: unknown[]; expected: unknown; hidden?: boolean };
export const codingProblems: Array<{
  id: string; day: number; title: string; difficulty: CodingDifficulty; status: CodingStatus;
  tags: string[]; acceptance: number; timeLimit: number;
  description: string; starter: string; fnName: string;
  examples: { input: string; output: string }[];
  testCases: CodingTestCase[];
}> = [
  {
    id: "cp1", day: 1, title: "Reverse a String", difficulty: "Easy", status: "solved",
    tags: ["strings", "two-pointers"], acceptance: 78, timeLimit: 15,
    description: "Given a string s, return the reversed string.",
    starter: "function reverseString(s) {\n  return s.split('').reverse().join('');\n}",
    fnName: "reverseString",
    examples: [{ input: '"hello"', output: '"olleh"' }],
    testCases: [
      { input: ["hello"], expected: "olleh" },
      { input: ["Lovable"], expected: "elbavoL" },
      { input: [""], expected: "" },
      { input: ["a"], expected: "a", hidden: true },
      { input: ["racecar"], expected: "racecar", hidden: true },
    ],
  },
  {
    id: "cp2", day: 1, title: "FizzBuzz", difficulty: "Easy", status: "solved",
    tags: ["loops", "math"], acceptance: 88, timeLimit: 10,
    description: "Return an array for 1..n, replacing multiples of 3 with 'Fizz', 5 with 'Buzz', both with 'FizzBuzz'.",
    starter: "function fizzBuzz(n) {\n  // your code here\n}",
    fnName: "fizzBuzz",
    examples: [{ input: "5", output: '["1","2","Fizz","4","Buzz"]' }],
    testCases: [
      { input: [3], expected: ["1", "2", "Fizz"] },
      { input: [5], expected: ["1", "2", "Fizz", "4", "Buzz"] },
      { input: [15], expected: ["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"], hidden: true },
    ],
  },
  {
    id: "cp3", day: 2, title: "Two Sum", difficulty: "Easy", status: "attempted",
    tags: ["array", "hash-map"], acceptance: 52, timeLimit: 20,
    description: "Given an array of integers and a target, return indices of the two numbers such that they add up to target.",
    starter: "function twoSum(nums, target) {\n  // your code here\n}",
    fnName: "twoSum",
    examples: [{ input: "[2,7,11,15], 9", output: "[0,1]" }],
    testCases: [
      { input: [[2,7,11,15], 9], expected: [0,1] },
      { input: [[3,2,4], 6], expected: [1,2] },
      { input: [[3,3], 6], expected: [0,1], hidden: true },
    ],
  },
  {
    id: "cp4", day: 2, title: "Valid Parentheses", difficulty: "Easy", status: "pending",
    tags: ["stack", "strings"], acceptance: 47, timeLimit: 20,
    description: "Determine if the input string of brackets is valid.",
    starter: "function isValid(s) {\n  // your code here\n}",
    fnName: "isValid",
    examples: [{ input: '"()[]{}"', output: "true" }],
    testCases: [
      { input: ["()"], expected: true },
      { input: ["()[]{}"], expected: true },
      { input: ["(]"], expected: false },
      { input: ["([)]"], expected: false, hidden: true },
      { input: ["{[]}"], expected: true, hidden: true },
    ],
  },
  {
    id: "cp5", day: 3, title: "Merge Intervals", difficulty: "Medium", status: "pending",
    tags: ["sorting", "arrays"], acceptance: 44, timeLimit: 30,
    description: "Given an array of intervals, merge all overlapping intervals.",
    starter: "function merge(intervals) {\n  // your code here\n}",
    fnName: "merge",
    examples: [{ input: "[[1,3],[2,6],[8,10]]", output: "[[1,6],[8,10]]" }],
    testCases: [
      { input: [[[1,3],[2,6],[8,10],[15,18]]], expected: [[1,6],[8,10],[15,18]] },
      { input: [[[1,4],[4,5]]], expected: [[1,5]] },
      { input: [[[1,4],[2,3]]], expected: [[1,4]], hidden: true },
    ],
  },
  {
    id: "cp6", day: 3, title: "Group Anagrams", difficulty: "Medium", status: "pending",
    tags: ["hash-map", "strings"], acceptance: 63, timeLimit: 25,
    description: "Group strings that are anagrams. Order of groups and inner items does not matter.",
    starter: "function groupAnagrams(strs) {\n  // your code here\n}",
    fnName: "groupAnagrams",
    examples: [{ input: '["eat","tea","tan","ate","nat","bat"]', output: '[["eat","tea","ate"],["tan","nat"],["bat"]]' }],
    testCases: [
      { input: [["eat","tea","tan","ate","nat","bat"]], expected: [["eat","tea","ate"],["tan","nat"],["bat"]] },
      { input: [[""]], expected: [[""]] },
      { input: [["a"]], expected: [["a"]], hidden: true },
    ],
  },
  {
    id: "cp7", day: 4, title: "Sum Array", difficulty: "Easy", status: "pending",
    tags: ["array", "reduce"], acceptance: 91, timeLimit: 10,
    description: "Return the sum of all numbers in the array.",
    starter: "function sumArray(nums) {\n  // your code here\n}",
    fnName: "sumArray",
    examples: [{ input: "[1,2,3,4]", output: "10" }],
    testCases: [
      { input: [[1,2,3,4]], expected: 10 },
      { input: [[]], expected: 0 },
      { input: [[-5, 5, 10]], expected: 10, hidden: true },
    ],
  },
];


export const activities = [
  { id: "ac1", text: "Submitted assignment 'Two Sum'", time: "2h ago" },
  { id: "ac2", text: "Watched 'useReducer patterns'", time: "5h ago" },
  { id: "ac3", text: "Scored 92 on 'Component Library'", time: "1d ago" },
  { id: "ac4", text: "Joined live class 'Suspense'", time: "2d ago" },
];

export const trainers = [
  { id: "t1", name: "Priya Sharma", email: "priya@lms.dev", courses: 2, students: 1670, rating: 4.8 },
  { id: "t2", name: "Arjun Mehta", email: "arjun@lms.dev", courses: 1, students: 980, rating: 4.7 },
  { id: "t3", name: "Neha Kapoor", email: "neha@lms.dev", courses: 1, students: 720, rating: 4.9 },
  { id: "t4", name: "Rahul Verma", email: "rahul@lms.dev", courses: 1, students: 610, rating: 4.6 },
  { id: "t5", name: "Sameer Iyer", email: "sameer@lms.dev", courses: 1, students: 540, rating: 4.7 },
];

export const students = [
  { id: "s1", name: "Aditi Rao", email: "aditi@student.dev", course: "Full-Stack React & Node", progress: 62, attendance: 88, grade: "A" },
  { id: "s2", name: "Karan Patel", email: "karan@student.dev", course: "Python for Data Science", progress: 24, attendance: 74, grade: "B" },
  { id: "s3", name: "Meera Nair", email: "meera@student.dev", course: "Product Design & UI/UX", progress: 45, attendance: 92, grade: "A" },
  { id: "s4", name: "Vikram Singh", email: "vikram@student.dev", course: "DevOps with Docker & K8s", progress: 15, attendance: 60, grade: "C" },
  { id: "s5", name: "Riya Desai", email: "riya@student.dev", course: "AWS Cloud Practitioner", progress: 100, attendance: 96, grade: "A+" },
  { id: "s6", name: "Anil Kumar", email: "anil@student.dev", course: "React Native Bootcamp", progress: 0, attendance: 0, grade: "-" },
  { id: "s7", name: "Sneha Iyer", email: "sneha@student.dev", course: "Full-Stack React & Node", progress: 78, attendance: 90, grade: "A" },
];

export const batches = [
  { id: "b1", name: "FSR-2026-A", course: "Full-Stack React & Node", trainer: "Priya Sharma", students: 32, start: "2026-06-01" },
  { id: "b2", name: "PDS-2026-A", course: "Python for Data Science", trainer: "Arjun Mehta", students: 28, start: "2026-06-15" },
  { id: "b3", name: "UX-2026-A", course: "Product Design & UI/UX", trainer: "Neha Kapoor", students: 22, start: "2026-07-01" },
  { id: "b4", name: "DEV-2026-A", course: "DevOps with Docker & K8s", trainer: "Sameer Iyer", students: 18, start: "2026-07-05" },
];

export const payments = [
  { id: "p1", invoice: "INV-1001", student: "Aditi Rao", course: "Full-Stack React & Node", amount: 499, date: "2026-06-01", status: "paid" as const },
  { id: "p2", invoice: "INV-1002", student: "Karan Patel", course: "Python for Data Science", amount: 399, date: "2026-06-15", status: "paid" as const },
  { id: "p3", invoice: "INV-1003", student: "Meera Nair", course: "Product Design & UI/UX", amount: 349, date: "2026-07-01", status: "paid" as const },
  { id: "p4", invoice: "INV-1004", student: "Vikram Singh", course: "DevOps with Docker & K8s", amount: 449, date: "2026-07-05", status: "pending" as const },
  { id: "p5", invoice: "INV-1005", student: "Riya Desai", course: "AWS Cloud Practitioner", amount: 299, date: "2026-06-20", status: "paid" as const },
];

export const revenueSeries = [
  { month: "Feb", revenue: 12400, students: 42 },
  { month: "Mar", revenue: 18200, students: 61 },
  { month: "Apr", revenue: 22800, students: 74 },
  { month: "May", revenue: 27600, students: 88 },
  { month: "Jun", revenue: 34100, students: 112 },
  { month: "Jul", revenue: 41200, students: 138 },
];

export const coursePerformance = [
  { name: "Full-Stack", value: 1240 },
  { name: "Python DS", value: 980 },
  { name: "UI/UX", value: 720 },
  { name: "AWS", value: 610 },
  { name: "DevOps", value: 540 },
  { name: "React Native", value: 430 },
];
