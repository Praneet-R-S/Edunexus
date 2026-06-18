// ============================================
// EduNexus v1.1 — SQLite Database Setup & Seed
// ============================================
import Database from 'better-sqlite3';
import path from 'path';
import bcryptjs from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const DB_PATH = path.join(process.cwd(), 'edunexus.db');

let db: Database.Database | null = null;

export function getDB(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeDB(db);
  }
  return db;
}

function initializeDB(db: Database.Database) {
  db.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student','parent','teacher','admin','transport','driver')),
      phone TEXT,
      avatar TEXT,
      school_id TEXT DEFAULT 'school_001',
      language_pref TEXT DEFAULT 'en',
      theme_pref TEXT DEFAULT 'dark',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Students table
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL,
      roll_number TEXT NOT NULL,
      class_name TEXT NOT NULL,
      section TEXT NOT NULL,
      parent_id TEXT,
      parent_name TEXT,
      date_of_birth TEXT,
      gender TEXT,
      blood_group TEXT,
      address TEXT,
      avatar TEXT,
      bus_route_id TEXT,
      admission_date TEXT DEFAULT (date('now')),
      status TEXT DEFAULT 'active'
    );

    -- Teachers table
    CREATE TABLE IF NOT EXISTS teachers (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT NOT NULL,
      qualification TEXT,
      classes_assigned TEXT,
      is_class_teacher INTEGER DEFAULT 0,
      class_teacher_of TEXT,
      avatar TEXT,
      join_date TEXT DEFAULT (date('now'))
    );

    -- Attendance table
    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      student_id TEXT REFERENCES students(id),
      date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('present','absent','late','holiday','half-day')),
      marked_by TEXT,
      marked_at TEXT DEFAULT (datetime('now')),
      remarks TEXT
    );

    -- Homework table
    CREATE TABLE IF NOT EXISTS homework (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      subject TEXT NOT NULL,
      class_name TEXT NOT NULL,
      section TEXT NOT NULL,
      teacher_id TEXT REFERENCES teachers(id),
      due_date TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      is_mandatory INTEGER DEFAULT 1,
      attachments TEXT,
      status TEXT DEFAULT 'active'
    );

    -- Homework Submissions
    CREATE TABLE IF NOT EXISTS homework_submissions (
      id TEXT PRIMARY KEY,
      homework_id TEXT REFERENCES homework(id),
      student_id TEXT REFERENCES students(id),
      status TEXT DEFAULT 'not-started' CHECK(status IN ('not-started','in-progress','completed')),
      submitted_at TEXT
    );

    -- Announcements table
    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('circular','notice','holiday','event','emergency')),
      author_id TEXT,
      author_name TEXT,
      author_role TEXT,
      target_audience TEXT DEFAULT 'all',
      target_class TEXT,
      is_published INTEGER DEFAULT 1,
      published_at TEXT DEFAULT (datetime('now')),
      created_at TEXT DEFAULT (datetime('now')),
      read_count INTEGER DEFAULT 0,
      total_recipients INTEGER DEFAULT 0,
      attachments TEXT,
      language TEXT DEFAULT 'both'
    );

    -- Calendar Events
    CREATE TABLE IF NOT EXISTS calendar_events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      event_type TEXT NOT NULL CHECK(event_type IN ('exam','holiday','ptm','sports','cultural','function','vacation')),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      start_time TEXT,
      end_time TEXT,
      venue TEXT,
      target_classes TEXT,
      created_by TEXT
    );

    -- Exam Results
    CREATE TABLE IF NOT EXISTS exam_results (
      id TEXT PRIMARY KEY,
      student_id TEXT REFERENCES students(id),
      exam_name TEXT NOT NULL,
      exam_type TEXT NOT NULL,
      subject TEXT NOT NULL,
      marks_obtained REAL NOT NULL,
      max_marks REAL NOT NULL,
      grade TEXT,
      rank INTEGER,
      remarks TEXT,
      date TEXT NOT NULL
    );

    -- Fee Records
    CREATE TABLE IF NOT EXISTS fee_records (
      id TEXT PRIMARY KEY,
      student_id TEXT REFERENCES students(id),
      fee_type TEXT NOT NULL,
      amount REAL NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('paid','pending','overdue','partial')),
      paid_amount REAL DEFAULT 0,
      paid_date TEXT,
      payment_method TEXT,
      receipt_number TEXT,
      academic_year TEXT DEFAULT '2025-2026'
    );

    -- Bus Routes
    CREATE TABLE IF NOT EXISTS bus_routes (
      id TEXT PRIMARY KEY,
      route_name TEXT NOT NULL,
      route_number TEXT NOT NULL,
      bus_number TEXT NOT NULL,
      driver_id TEXT,
      driver_name TEXT,
      driver_phone TEXT,
      status TEXT DEFAULT 'active',
      current_lat REAL,
      current_lng REAL,
      total_students INTEGER DEFAULT 0
    );

    -- Bus Stops
    CREATE TABLE IF NOT EXISTS bus_stops (
      id TEXT PRIMARY KEY,
      route_id TEXT REFERENCES bus_routes(id),
      stop_name TEXT NOT NULL,
      stop_order INTEGER NOT NULL,
      lat REAL,
      lng REAL,
      eta TEXT,
      students_count INTEGER DEFAULT 0
    );

    -- Messages
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      receiver_id TEXT NOT NULL,
      receiver_name TEXT NOT NULL,
      content TEXT NOT NULL,
      sent_at TEXT DEFAULT (datetime('now')),
      read INTEGER DEFAULT 0,
      thread_id TEXT
    );

    -- Timetable
    CREATE TABLE IF NOT EXISTS timetable (
      id TEXT PRIMARY KEY,
      day TEXT NOT NULL,
      period INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      subject TEXT NOT NULL,
      teacher_name TEXT NOT NULL,
      room TEXT,
      class_name TEXT NOT NULL,
      section TEXT NOT NULL
    );

    -- Leave Requests
    CREATE TABLE IF NOT EXISTS leave_requests (
      id TEXT PRIMARY KEY,
      student_id TEXT REFERENCES students(id),
      student_name TEXT,
      class_name TEXT,
      reason TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
      parent_id TEXT,
      approved_by TEXT,
      remarks TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- MCQ Quizzes
    CREATE TABLE IF NOT EXISTS mcq_quizzes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subject TEXT NOT NULL,
      class_name TEXT NOT NULL,
      section TEXT NOT NULL,
      chapter TEXT,
      difficulty TEXT DEFAULT 'medium',
      teacher_id TEXT REFERENCES teachers(id),
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft','published')),
      timer_minutes INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- MCQ Questions
    CREATE TABLE IF NOT EXISTS mcq_questions (
      id TEXT PRIMARY KEY,
      quiz_id TEXT REFERENCES mcq_quizzes(id),
      question TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_option TEXT NOT NULL CHECK(correct_option IN ('A','B','C','D')),
      explanation TEXT,
      topic_tag TEXT,
      order_num INTEGER DEFAULT 0
    );

    -- MCQ Attempts
    CREATE TABLE IF NOT EXISTS mcq_attempts (
      id TEXT PRIMARY KEY,
      quiz_id TEXT REFERENCES mcq_quizzes(id),
      student_id TEXT REFERENCES students(id),
      answers TEXT NOT NULL,
      score INTEGER,
      total INTEGER,
      status TEXT DEFAULT 'completed',
      started_at TEXT,
      submitted_at TEXT DEFAULT (datetime('now'))
    );

    -- Assignment Submissions with AI Feedback
    CREATE TABLE IF NOT EXISTS assignment_submissions (
      id TEXT PRIMARY KEY,
      homework_id TEXT REFERENCES homework(id),
      student_id TEXT REFERENCES students(id),
      file_name TEXT,
      file_data TEXT,
      ai_verdict TEXT CHECK(ai_verdict IN ('correct','needs_improvement','partially_correct')),
      ai_feedback TEXT,
      ai_score INTEGER,
      teacher_marks INTEGER,
      teacher_comments TEXT,
      submitted_at TEXT DEFAULT (datetime('now')),
      feedback_at TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id);
    CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
    CREATE INDEX IF NOT EXISTS idx_homework_class ON homework(class_name, section);
    CREATE INDEX IF NOT EXISTS idx_exam_student ON exam_results(student_id);
    CREATE INDEX IF NOT EXISTS idx_fee_student ON fee_records(student_id);
    CREATE INDEX IF NOT EXISTS idx_mcq_quiz_teacher ON mcq_quizzes(teacher_id);
    CREATE INDEX IF NOT EXISTS idx_mcq_quiz_class ON mcq_quizzes(class_name, section);
    CREATE INDEX IF NOT EXISTS idx_mcq_questions_quiz ON mcq_questions(quiz_id);
    CREATE INDEX IF NOT EXISTS idx_mcq_attempts_student ON mcq_attempts(student_id);
    CREATE INDEX IF NOT EXISTS idx_assignment_sub_hw ON assignment_submissions(homework_id);
    CREATE INDEX IF NOT EXISTS idx_assignment_sub_student ON assignment_submissions(student_id);
  `);

  // Check if seed data exists
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    seedDatabase(db);
  }
}

function seedDatabase(db: Database.Database) {
  const hashedPassword = bcryptjs.hashSync('password123', 10);

  // ---- USERS ----
  const users = [
    { id: 'usr_admin_01', name: 'Dr. Lakshmi Kapoor', email: 'admin@edunexus.in', role: 'admin', phone: '+91 98765 43210' },
    { id: 'usr_teacher_01', name: 'Mr. Rajan Krishnamurthy', email: 'rajan@edunexus.in', role: 'teacher', phone: '+91 98765 43211' },
    { id: 'usr_teacher_02', name: 'Ms. Priya Sundaram', email: 'priya.s@edunexus.in', role: 'teacher', phone: '+91 98765 43212' },
    { id: 'usr_teacher_03', name: 'Mr. Arjun Nair', email: 'arjun@edunexus.in', role: 'teacher', phone: '+91 98765 43213' },
    { id: 'usr_teacher_04', name: 'Ms. Deepa Venkatesh', email: 'deepa@edunexus.in', role: 'teacher', phone: '+91 98765 43214' },
    { id: 'usr_parent_01', name: 'Mrs. Meenakshi Devi', email: 'meenakshi@gmail.com', role: 'parent', phone: '+91 98765 43220' },
    { id: 'usr_parent_02', name: 'Mr. Suresh Kumar', email: 'suresh.k@gmail.com', role: 'parent', phone: '+91 98765 43221' },
    { id: 'usr_parent_03', name: 'Mrs. Anitha Balaji', email: 'anitha.b@gmail.com', role: 'parent', phone: '+91 98765 43222' },
    { id: 'usr_student_01', name: 'Priya Meenakshi', email: 'priya.m@student.edunexus.in', role: 'student', phone: '' },
    { id: 'usr_student_02', name: 'Arun Kumar', email: 'arun.k@student.edunexus.in', role: 'student', phone: '' },
    { id: 'usr_student_03', name: 'Kavitha Balaji', email: 'kavitha.b@student.edunexus.in', role: 'student', phone: '' },
    { id: 'usr_transport_01', name: 'Mr. Senthil Kumar', email: 'transport@edunexus.in', role: 'transport', phone: '+91 98765 43230' },
    { id: 'usr_driver_01', name: 'Mr. Murugan', email: 'driver1@edunexus.in', role: 'driver', phone: '+91 98765 43231' },
  ];

  const insertUser = db.prepare(`INSERT INTO users (id, name, email, password, role, phone) VALUES (?, ?, ?, ?, ?, ?)`);
  for (const u of users) {
    insertUser.run(u.id, u.name, u.email, hashedPassword, u.role, u.phone);
  }

  // ---- STUDENTS ----
  const students = [
    { id: 'std_01', user_id: 'usr_student_01', name: 'Priya Meenakshi', roll: '8B-001', class: '8', section: 'B', parent_id: 'usr_parent_01', parent_name: 'Mrs. Meenakshi Devi', dob: '2012-05-15', gender: 'Female', blood: 'B+', address: '42, Anna Nagar, Chennai 600040', bus_route_id: 'route_01' },
    { id: 'std_02', user_id: 'usr_student_02', name: 'Arun Kumar', roll: '8B-002', class: '8', section: 'B', parent_id: 'usr_parent_02', parent_name: 'Mr. Suresh Kumar', dob: '2012-08-22', gender: 'Male', blood: 'O+', address: '15, T. Nagar, Chennai 600017', bus_route_id: 'route_01' },
    { id: 'std_03', user_id: 'usr_student_03', name: 'Kavitha Balaji', roll: '8B-003', class: '8', section: 'B', parent_id: 'usr_parent_03', parent_name: 'Mrs. Anitha Balaji', dob: '2012-02-10', gender: 'Female', blood: 'A+', address: '78, Adyar, Chennai 600020', bus_route_id: 'route_02' },
    { id: 'std_04', user_id: null, name: 'Karthik Ramesh', roll: '8B-004', class: '8', section: 'B', parent_id: null, parent_name: 'Mr. Ramesh', dob: '2012-11-03', gender: 'Male', blood: 'AB+', address: '23, Mylapore, Chennai 600004', bus_route_id: null },
    { id: 'std_05', user_id: null, name: 'Divya Shankar', roll: '8B-005', class: '8', section: 'B', parent_id: null, parent_name: 'Mrs. Shankar', dob: '2012-07-18', gender: 'Female', blood: 'O-', address: '56, Velachery, Chennai 600042', bus_route_id: 'route_02' },
    { id: 'std_06', user_id: null, name: 'Rajesh Subramanian', roll: '8A-001', class: '8', section: 'A', parent_id: null, parent_name: 'Mr. Subramanian', dob: '2012-01-25', gender: 'Male', blood: 'B+', address: '12, Porur, Chennai 600116', bus_route_id: null },
    { id: 'std_07', user_id: null, name: 'Lakshmi Narayan', roll: '8A-002', class: '8', section: 'A', parent_id: null, parent_name: 'Mr. Narayan', dob: '2012-09-12', gender: 'Female', blood: 'A-', address: '34, Nungambakkam, Chennai 600034', bus_route_id: 'route_01' },
    { id: 'std_08', user_id: null, name: 'Vishnu Prasad', roll: '9A-001', class: '9', section: 'A', parent_id: null, parent_name: 'Mr. Prasad', dob: '2011-04-07', gender: 'Male', blood: 'O+', address: '67, Chromepet, Chennai 600044', bus_route_id: null },
    { id: 'std_09', user_id: null, name: 'Sneha Raghavan', roll: '9A-002', class: '9', section: 'A', parent_id: null, parent_name: 'Mrs. Raghavan', dob: '2011-12-19', gender: 'Female', blood: 'B-', address: '89, Tambaram, Chennai 600045', bus_route_id: 'route_02' },
    { id: 'std_10', user_id: null, name: 'Manoj Selvam', roll: '9B-001', class: '9', section: 'B', parent_id: null, parent_name: 'Mr. Selvam', dob: '2011-06-30', gender: 'Male', blood: 'A+', address: '45, Guindy, Chennai 600032', bus_route_id: 'route_01' },
    { id: 'std_11', user_id: null, name: 'Ananya Krishnan', roll: '10A-001', class: '10', section: 'A', parent_id: null, parent_name: 'Mr. Krishnan', dob: '2010-03-14', gender: 'Female', blood: 'AB+', address: '22, Besant Nagar, Chennai 600090', bus_route_id: null },
    { id: 'std_12', user_id: null, name: 'Sathish Pandian', roll: '10A-002', class: '10', section: 'A', parent_id: null, parent_name: 'Mr. Pandian', dob: '2010-10-08', gender: 'Male', blood: 'O+', address: '11, Perambur, Chennai 600011', bus_route_id: 'route_01' },
  ];

  const insertStudent = db.prepare(`INSERT INTO students (id, user_id, name, roll_number, class_name, section, parent_id, parent_name, date_of_birth, gender, blood_group, address, bus_route_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const s of students) {
    insertStudent.run(s.id, s.user_id, s.name, s.roll, s.class, s.section, s.parent_id, s.parent_name, s.dob, s.gender, s.blood, s.address, s.bus_route_id);
  }

  // ---- TEACHERS ----
  const teachers = [
    { id: 'tch_01', user_id: 'usr_teacher_01', name: 'Mr. Rajan Krishnamurthy', email: 'rajan@edunexus.in', phone: '+91 98765 43211', subject: 'English', qualification: 'M.A. English, B.Ed.', classes: '8A,8B,9A', is_ct: 1, ct_of: '8B' },
    { id: 'tch_02', user_id: 'usr_teacher_02', name: 'Ms. Priya Sundaram', email: 'priya.s@edunexus.in', phone: '+91 98765 43212', subject: 'Mathematics', qualification: 'M.Sc. Mathematics, B.Ed.', classes: '8A,8B,9A,9B', is_ct: 1, ct_of: '8A' },
    { id: 'tch_03', user_id: 'usr_teacher_03', name: 'Mr. Arjun Nair', email: 'arjun@edunexus.in', phone: '+91 98765 43213', subject: 'Science', qualification: 'M.Sc. Physics, B.Ed.', classes: '8A,8B,10A', is_ct: 1, ct_of: '9A' },
    { id: 'tch_04', user_id: 'usr_teacher_04', name: 'Ms. Deepa Venkatesh', email: 'deepa@edunexus.in', phone: '+91 98765 43214', subject: 'Tamil', qualification: 'M.A. Tamil, B.Ed.', classes: '8A,8B,9A,9B,10A', is_ct: 0, ct_of: null },
  ];

  const insertTeacher = db.prepare(`INSERT INTO teachers (id, user_id, name, email, phone, subject, qualification, classes_assigned, is_class_teacher, class_teacher_of) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const t of teachers) {
    insertTeacher.run(t.id, t.user_id, t.name, t.email, t.phone, t.subject, t.qualification, t.classes, t.is_ct, t.ct_of);
  }

  // ---- ATTENDANCE (Last 30 days for all students) ----
  const statuses = ['present', 'present', 'present', 'present', 'present', 'present', 'absent', 'late', 'present', 'present'];
  const insertAttendance = db.prepare(`INSERT INTO attendance (id, student_id, date, status, marked_by) VALUES (?, ?, ?, ?, ?)`);

  for (const s of students) {
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue; // Skip weekends
      const dateStr = date.toISOString().split('T')[0];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      insertAttendance.run(uuidv4(), s.id, dateStr, status, 'tch_01');
    }
  }

  // ---- HOMEWORK ----
  const homeworks = [
    { id: 'hw_01', title: 'Essay on Indian Independence', desc: 'Write a 500-word essay on the significance of Indian Independence Day. Include key historical events and their impact on modern India.', subject: 'English', class: '8', section: 'B', teacher: 'tch_01', due: getFutureDate(1), mandatory: 1 },
    { id: 'hw_02', title: 'Quadratic Equations Practice', desc: 'Solve exercises 5.1 to 5.3 from the textbook. Show all working steps. Focus on factorization and completing the square methods.', subject: 'Mathematics', class: '8', section: 'B', teacher: 'tch_02', due: getFutureDate(2), mandatory: 1 },
    { id: 'hw_03', title: 'Photosynthesis Lab Report', desc: 'Complete the lab report for the photosynthesis experiment conducted in class. Include hypothesis, materials, procedure, observations, and conclusion.', subject: 'Science', class: '8', section: 'B', teacher: 'tch_03', due: getFutureDate(3), mandatory: 1 },
    { id: 'hw_04', title: 'Tamil Poetry Analysis', desc: 'Analyze the poem "மழை" by Bharathiyar. Discuss the literary devices used and the poet\'s message. Write in Tamil.', subject: 'Tamil', class: '8', section: 'B', teacher: 'tch_04', due: getFutureDate(2), mandatory: 0 },
    { id: 'hw_05', title: 'Linear Equations Worksheet', desc: 'Complete the attached worksheet on linear equations in two variables. Submit with graph plots.', subject: 'Mathematics', class: '9', section: 'A', teacher: 'tch_02', due: getFutureDate(1), mandatory: 1 },
    { id: 'hw_06', title: 'Chemical Bonding Notes', desc: 'Prepare neat notes on ionic and covalent bonding with diagrams. Include examples of each type.', subject: 'Science', class: '10', section: 'A', teacher: 'tch_03', due: getFutureDate(4), mandatory: 1 },
  ];

  const insertHomework = db.prepare(`INSERT INTO homework (id, title, description, subject, class_name, section, teacher_id, due_date, is_mandatory) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const h of homeworks) {
    insertHomework.run(h.id, h.title, h.desc, h.subject, h.class, h.section, h.teacher, h.due, h.mandatory);
  }

  // Create homework submissions for 8B students
  const insertSubmission = db.prepare(`INSERT INTO homework_submissions (id, homework_id, student_id, status, submitted_at) VALUES (?, ?, ?, ?, ?)`);
  const hwStatuses = ['completed', 'in-progress', 'not-started', 'completed', 'completed'];
  for (const hw of homeworks.filter(h => h.class === '8' && h.section === 'B')) {
    for (const s of students.filter(st => st.class === '8' && st.section === 'B')) {
      const st = hwStatuses[Math.floor(Math.random() * hwStatuses.length)];
      insertSubmission.run(uuidv4(), hw.id, s.id, st, st === 'completed' ? new Date().toISOString() : null);
    }
  }

  // ---- ANNOUNCEMENTS ----
  const announcements = [
    { id: 'ann_01', title: 'Annual Sports Day 2025', content: 'Dear Parents and Students, We are pleased to announce that the Annual Sports Day will be held on April 20th, 2025 at the school grounds. All students must report by 8:00 AM in their house colours. Parents are cordially invited to attend.', category: 'event', author: 'usr_admin_01', author_name: 'Dr. Lakshmi Kapoor', author_role: 'admin', target: 'all', read_count: 245, total: 350 },
    { id: 'ann_02', title: 'Mid-Term Examination Schedule', content: 'The Mid-Term examinations for classes 8 to 10 will commence from April 28th, 2025. Detailed timetable has been shared. Students are advised to begin preparations. All the best!', category: 'circular', author: 'usr_admin_01', author_name: 'Dr. Lakshmi Kapoor', author_role: 'admin', target: 'all', read_count: 312, total: 350 },
    { id: 'ann_03', title: 'Tamil New Year Holiday', content: 'School will remain closed on April 14th, 2025 (Monday) on account of Tamil New Year (Puthandu). Classes will resume on April 15th. Wish you all a happy Tamil New Year! இனிய தமிழ் புத்தாண்டு நல்வாழ்த்துக்கள்!', category: 'holiday', author: 'usr_admin_01', author_name: 'Dr. Lakshmi Kapoor', author_role: 'admin', target: 'all', read_count: 340, total: 350 },
    { id: 'ann_04', title: 'Science Project Submission', content: 'Reminder: Class 8B Science projects are due this Friday. Please bring your project models and reports to the Science Lab during the first period.', category: 'notice', author: 'usr_teacher_03', author_name: 'Mr. Arjun Nair', author_role: 'teacher', target: 'specific_class', read_count: 28, total: 35 },
    { id: 'ann_05', title: 'Parent-Teacher Meeting', content: 'PTM for classes 8 to 10 is scheduled for April 25th, 2025 (Saturday) from 9:00 AM to 1:00 PM. Parents are requested to attend without fail to discuss their wards\' academic progress.', category: 'event', author: 'usr_admin_01', author_name: 'Dr. Lakshmi Kapoor', author_role: 'admin', target: 'parents', read_count: 178, total: 200 },
    { id: 'ann_06', title: 'Water Supply Maintenance', content: 'Due to maintenance work, water supply in the school will be interrupted on April 15th. Students are requested to carry their own water bottles.', category: 'notice', author: 'usr_admin_01', author_name: 'Dr. Lakshmi Kapoor', author_role: 'admin', target: 'all', read_count: 100, total: 350 },
  ];

  const insertAnnouncement = db.prepare(`INSERT INTO announcements (id, title, content, category, author_id, author_name, author_role, target_audience, read_count, total_recipients) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const a of announcements) {
    insertAnnouncement.run(a.id, a.title, a.content, a.category, a.author, a.author_name, a.author_role, a.target, a.read_count, a.total);
  }

  // ---- CALENDAR EVENTS ----
  const events = [
    { id: 'evt_01', title: 'Tamil New Year (Puthandu)', desc: 'School holiday', type: 'holiday', start: '2025-04-14', end: '2025-04-14', venue: '' },
    { id: 'evt_02', title: 'Annual Sports Day', desc: 'All students participate in sports events', type: 'sports', start: '2025-04-20', end: '2025-04-20', venue: 'School Grounds' },
    { id: 'evt_03', title: 'Parent-Teacher Meeting', desc: 'PTM for classes 8-10', type: 'ptm', start: '2025-04-25', end: '2025-04-25', venue: 'Respective Classrooms' },
    { id: 'evt_04', title: 'Mid-Term Examinations', desc: 'Classes 8 to 10', type: 'exam', start: '2025-04-28', end: '2025-05-05', venue: 'Exam Halls' },
    { id: 'evt_05', title: 'Cultural Fest - Kalai Vizha', desc: 'Annual cultural festival', type: 'cultural', start: '2025-05-15', end: '2025-05-16', venue: 'Auditorium' },
    { id: 'evt_06', title: 'Summer Vacation', desc: 'School closed for summer', type: 'vacation', start: '2025-05-20', end: '2025-06-10', venue: '' },
    { id: 'evt_07', title: 'Quarterly Exam', desc: 'Classes 8 to 12', type: 'exam', start: '2025-07-15', end: '2025-07-22', venue: 'Exam Halls' },
    { id: 'evt_08', title: 'Independence Day', desc: 'Flag hoisting and cultural programs', type: 'function', start: '2025-08-15', end: '2025-08-15', venue: 'School Grounds' },
  ];

  const insertEvent = db.prepare(`INSERT INTO calendar_events (id, title, description, event_type, start_date, end_date, venue) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  for (const e of events) {
    insertEvent.run(e.id, e.title, e.desc, e.type, e.start, e.end, e.venue);
  }

  // ---- EXAM RESULTS ----
  const subjects = ['English', 'Mathematics', 'Science', 'Tamil', 'Social Science'];
  const examTypes = [
    { name: 'Unit Test 1', type: 'unit_test', date: '2025-02-15', max: 25 },
    { name: 'Quarterly Exam', type: 'quarterly', date: '2025-03-20', max: 100 },
  ];

  const insertResult = db.prepare(`INSERT INTO exam_results (id, student_id, exam_name, exam_type, subject, marks_obtained, max_marks, grade, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  for (const s of students) {
    for (const exam of examTypes) {
      for (const subj of subjects) {
        const marks = Math.floor(Math.random() * (exam.max * 0.4)) + (exam.max * 0.5);
        const pct = (marks / exam.max) * 100;
        let grade = 'F';
        if (pct >= 90) grade = 'A+';
        else if (pct >= 80) grade = 'A';
        else if (pct >= 70) grade = 'B+';
        else if (pct >= 60) grade = 'B';
        else if (pct >= 50) grade = 'C';
        else if (pct >= 40) grade = 'D';
        insertResult.run(uuidv4(), s.id, exam.name, exam.type, subj, marks, exam.max, grade, exam.date);
      }
    }
  }

  // ---- FEE RECORDS ----
  const feeTypes = [
    { type: 'tuition', amount: 15000, due: '2025-04-15' },
    { type: 'transport', amount: 5000, due: '2025-04-15' },
    { type: 'library', amount: 1000, due: '2025-04-15' },
    { type: 'sports', amount: 2000, due: '2025-05-01' },
    { type: 'lab', amount: 1500, due: '2025-05-01' },
  ];

  const insertFee = db.prepare(`INSERT INTO fee_records (id, student_id, fee_type, amount, due_date, status, paid_amount, paid_date, payment_method, receipt_number) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const payMethods = ['UPI', 'Card', 'Net Banking', 'Cash'];

  for (const s of students) {
    for (const fee of feeTypes) {
      const isPaid = Math.random() > 0.3;
      insertFee.run(
        uuidv4(), s.id, fee.type, fee.amount, fee.due,
        isPaid ? 'paid' : 'pending',
        isPaid ? fee.amount : 0,
        isPaid ? '2025-04-10' : null,
        isPaid ? payMethods[Math.floor(Math.random() * payMethods.length)] : null,
        isPaid ? `RCP-${Date.now()}-${Math.floor(Math.random() * 1000)}` : null
      );
    }
  }

  // ---- BUS ROUTES ----
  const routes = [
    { id: 'route_01', name: 'Anna Nagar - T. Nagar Route', number: 'R1', bus: 'TN-09-AB-1234', driver: 'Mr. Murugan', phone: '+91 98765 43231', lat: 13.0827, lng: 80.2707, students: 8 },
    { id: 'route_02', name: 'Adyar - Velachery Route', number: 'R2', bus: 'TN-09-CD-5678', driver: 'Mr. Pandian', phone: '+91 98765 43232', lat: 13.0067, lng: 80.2206, students: 6 },
  ];

  const insertRoute = db.prepare(`INSERT INTO bus_routes (id, route_name, route_number, bus_number, driver_name, driver_phone, current_lat, current_lng, total_students, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'in-transit')`);
  for (const r of routes) {
    insertRoute.run(r.id, r.name, r.number, r.bus, r.driver, r.phone, r.lat, r.lng, r.students);
  }

  const stops = [
    { id: 'stop_01', route: 'route_01', name: 'Anna Nagar Tower', order: 1, lat: 13.0850, lng: 80.2101, students: 3 },
    { id: 'stop_02', route: 'route_01', name: 'Koyambedu Junction', order: 2, lat: 13.0695, lng: 80.1948, students: 2 },
    { id: 'stop_03', route: 'route_01', name: 'T. Nagar Bus Stand', order: 3, lat: 13.0418, lng: 80.2341, students: 3 },
    { id: 'stop_04', route: 'route_02', name: 'Adyar Signal', order: 1, lat: 13.0067, lng: 80.2567, students: 2 },
    { id: 'stop_05', route: 'route_02', name: 'Thiruvanmiyur', order: 2, lat: 12.9830, lng: 80.2594, students: 2 },
    { id: 'stop_06', route: 'route_02', name: 'Velachery Junction', order: 3, lat: 12.9815, lng: 80.2180, students: 2 },
  ];

  const insertStop = db.prepare(`INSERT INTO bus_stops (id, route_id, stop_name, stop_order, lat, lng, students_count) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  for (const s of stops) {
    insertStop.run(s.id, s.route, s.name, s.order, s.lat, s.lng, s.students);
  }

  // ---- TIMETABLE (for Class 8B) ----
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [
    { p: 1, start: '08:30', end: '09:15' },
    { p: 2, start: '09:15', end: '10:00' },
    { p: 3, start: '10:15', end: '11:00' },
    { p: 4, start: '11:00', end: '11:45' },
    { p: 5, start: '12:30', end: '13:15' },
    { p: 6, start: '13:15', end: '14:00' },
    { p: 7, start: '14:00', end: '14:45' },
  ];

  const subjectTeachers = [
    { subject: 'English', teacher: 'Mr. Rajan K.' },
    { subject: 'Mathematics', teacher: 'Ms. Priya S.' },
    { subject: 'Science', teacher: 'Mr. Arjun N.' },
    { subject: 'Tamil', teacher: 'Ms. Deepa V.' },
    { subject: 'Social Science', teacher: 'Mr. Senthil' },
    { subject: 'Computer Science', teacher: 'Ms. Kavitha' },
    { subject: 'Physical Education', teacher: 'Mr. Ravi' },
  ];

  const insertTimetable = db.prepare(`INSERT INTO timetable (id, day, period, start_time, end_time, subject, teacher_name, room, class_name, section) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  for (const day of days) {
    for (const period of periods) {
      const st = subjectTeachers[Math.floor(Math.random() * subjectTeachers.length)];
      insertTimetable.run(uuidv4(), day, period.p, period.start, period.end, st.subject, st.teacher, 'Room 8B', '8', 'B');
    }
  }

  // ---- MESSAGES ----
  const msgs = [
    { id: 'msg_01', sender: 'usr_parent_01', sname: 'Mrs. Meenakshi Devi', srole: 'parent', receiver: 'usr_teacher_01', rname: 'Mr. Rajan K.', content: 'Good morning Sir. I wanted to discuss Priya\'s progress in English. When would be a good time?', read: 1 },
    { id: 'msg_02', sender: 'usr_teacher_01', sname: 'Mr. Rajan K.', srole: 'teacher', receiver: 'usr_parent_01', rname: 'Mrs. Meenakshi Devi', content: 'Good morning Mrs. Meenakshi. Priya is doing well in English. We can discuss during the upcoming PTM on April 25th, or I am available tomorrow after 3 PM.', read: 1 },
    { id: 'msg_03', sender: 'usr_parent_02', sname: 'Mr. Suresh Kumar', srole: 'parent', receiver: 'usr_teacher_02', rname: 'Ms. Priya S.', content: 'Ma\'am, Arun is finding quadratic equations difficult. Could you suggest extra practice material?', read: 0 },
  ];

  const insertMsg = db.prepare(`INSERT INTO messages (id, sender_id, sender_name, sender_role, receiver_id, receiver_name, content, read, thread_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const m of msgs) {
    insertMsg.run(m.id, m.sender, m.sname, m.srole, m.receiver, m.rname, m.content, m.read, m.id);
  }

  // ---- MCQ QUIZZES & QUESTIONS ----
  const quizzes = [
    { id: 'quiz_01', title: 'Algebra — Linear Equations', subject: 'Mathematics', class: '8', section: 'B', chapter: 'Linear Equations in One Variable', difficulty: 'medium', teacher: 'tch_02', status: 'published', timer: 15 },
    { id: 'quiz_02', title: 'Photosynthesis & Plant Biology', subject: 'Science', class: '8', section: 'B', chapter: 'Photosynthesis', difficulty: 'easy', teacher: 'tch_03', status: 'published', timer: 10 },
    { id: 'quiz_03', title: 'Parts of Speech', subject: 'English', class: '8', section: 'B', chapter: 'Grammar — Parts of Speech', difficulty: 'easy', teacher: 'tch_01', status: 'draft', timer: null },
  ];

  const insertQuiz = db.prepare(`INSERT INTO mcq_quizzes (id, title, subject, class_name, section, chapter, difficulty, teacher_id, status, timer_minutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const q of quizzes) {
    insertQuiz.run(q.id, q.title, q.subject, q.class, q.section, q.chapter, q.difficulty, q.teacher, q.status, q.timer);
  }

  const mcqQuestions = [
    // Quiz 1 — Mathematics
    { id: 'mcq_q01', quiz: 'quiz_01', q: 'Solve: 3x + 5 = 20. What is x?', a: '3', b: '5', c: '15', d: '7', correct: 'B', explanation: '3x + 5 = 20 → 3x = 15 → x = 5', tag: 'Linear Equations', order: 1 },
    { id: 'mcq_q02', quiz: 'quiz_01', q: 'Which of the following is a linear equation?', a: 'x² + 3 = 0', b: '2x + 4y = 10', c: 'x³ = 27', d: 'sin(x) = 1', correct: 'B', explanation: 'A linear equation has variables with power 1 only. 2x + 4y = 10 qualifies.', tag: 'Linear Equations', order: 2 },
    { id: 'mcq_q03', quiz: 'quiz_01', q: 'If 2(x - 3) = 10, then x = ?', a: '5', b: '6', c: '8', d: '10', correct: 'C', explanation: '2(x - 3) = 10 → x - 3 = 5 → x = 8', tag: 'Linear Equations', order: 3 },
    { id: 'mcq_q04', quiz: 'quiz_01', q: 'The solution of 5x = 0 is:', a: 'x = 5', b: 'x = 1', c: 'x = -5', d: 'x = 0', correct: 'D', explanation: '5x = 0 → x = 0/5 = 0', tag: 'Linear Equations', order: 4 },
    { id: 'mcq_q05', quiz: 'quiz_01', q: 'If x/4 + 3 = 5, what is x?', a: '2', b: '8', c: '12', d: '32', correct: 'B', explanation: 'x/4 = 5 - 3 = 2 → x = 8', tag: 'Linear Equations', order: 5 },
    // Quiz 2 — Science
    { id: 'mcq_q06', quiz: 'quiz_02', q: 'What is the primary pigment involved in photosynthesis?', a: 'Carotenoid', b: 'Xanthophyll', c: 'Chlorophyll', d: 'Anthocyanin', correct: 'C', explanation: 'Chlorophyll is the main pigment that absorbs light energy for photosynthesis.', tag: 'Photosynthesis', order: 1 },
    { id: 'mcq_q07', quiz: 'quiz_02', q: 'The by-product of photosynthesis is:', a: 'Carbon dioxide', b: 'Oxygen', c: 'Nitrogen', d: 'Hydrogen', correct: 'B', explanation: 'Photosynthesis produces glucose and oxygen. Oxygen is released as a by-product.', tag: 'Photosynthesis', order: 2 },
    { id: 'mcq_q08', quiz: 'quiz_02', q: 'Photosynthesis takes place in which cell organelle?', a: 'Mitochondria', b: 'Nucleus', c: 'Ribosome', d: 'Chloroplast', correct: 'D', explanation: 'Chloroplasts contain chlorophyll and are the site of photosynthesis.', tag: 'Photosynthesis', order: 3 },
    { id: 'mcq_q09', quiz: 'quiz_02', q: 'The chemical equation for photosynthesis is:', a: 'C₆H₁₂O₆ → CO₂ + H₂O', b: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', c: '2H₂ + O₂ → 2H₂O', d: 'None of these', correct: 'B', explanation: '6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂', tag: 'Photosynthesis', order: 4 },
    { id: 'mcq_q10', quiz: 'quiz_02', q: 'Which gas is absorbed during photosynthesis?', a: 'Oxygen', b: 'Nitrogen', c: 'Carbon dioxide', d: 'Hydrogen', correct: 'C', explanation: 'Plants absorb carbon dioxide (CO₂) from the atmosphere during photosynthesis.', tag: 'Photosynthesis', order: 5 },
  ];

  const insertMcqQ = db.prepare(`INSERT INTO mcq_questions (id, quiz_id, question, option_a, option_b, option_c, option_d, correct_option, explanation, topic_tag, order_num) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const q of mcqQuestions) {
    insertMcqQ.run(q.id, q.quiz, q.q, q.a, q.b, q.c, q.d, q.correct, q.explanation, q.tag, q.order);
  }

  // Sample MCQ attempt for std_01
  const insertAttempt = db.prepare(`INSERT INTO mcq_attempts (id, quiz_id, student_id, answers, score, total, status, started_at, submitted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`);
  insertAttempt.run('attempt_01', 'quiz_01', 'std_01', JSON.stringify({ mcq_q01: 'B', mcq_q02: 'B', mcq_q03: 'A', mcq_q04: 'D', mcq_q05: 'B' }), 4, 5, 'completed', new Date(Date.now() - 3600000).toISOString());

  // ---- ASSIGNMENT SUBMISSIONS WITH AI FEEDBACK ----
  const assignSubs = [
    { id: 'asub_01', hw: 'hw_01', student: 'std_01', file: 'essay_independence.pdf', verdict: 'correct', feedback: JSON.stringify(['Well-structured essay with clear introduction and conclusion.', 'Good use of historical facts and dates.', 'Consider adding more personal reflection on modern India.']), score: 85 },
    { id: 'asub_02', hw: 'hw_02', student: 'std_01', file: 'quadratic_solutions.pdf', verdict: 'partially_correct', feedback: JSON.stringify(['Steps for exercise 5.1 are correct.', 'Exercise 5.2, Q3: Factorization error — check the sign.', 'Exercise 5.3 is incomplete — 2 questions missing.']), score: 62 },
    { id: 'asub_03', hw: 'hw_01', student: 'std_02', file: 'independence_essay_arun.pdf', verdict: 'needs_improvement', feedback: JSON.stringify(['Essay is under the required 500-word count (320 words).', 'Missing key historical events (Quit India Movement not mentioned).', 'Grammar errors in paragraphs 2 and 3.', 'Good opening sentence — expand on it.']), score: 40 },
  ];

  const insertASub = db.prepare(`INSERT INTO assignment_submissions (id, homework_id, student_id, file_name, ai_verdict, ai_feedback, ai_score, submitted_at, feedback_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`);
  for (const s of assignSubs) {
    insertASub.run(s.id, s.hw, s.student, s.file, s.verdict, s.feedback, s.score);
  }

  console.log('✅ EduNexus v3 database seeded successfully!');
}

function getFutureDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}
