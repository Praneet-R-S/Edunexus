// ============================================
// EduNexus v1.1 — TypeScript Type Definitions
// ============================================

export type UserRole = 'student' | 'parent' | 'teacher' | 'admin' | 'transport' | 'driver';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  school_id: string;
  created_at: string;
}

export interface Student {
  id: string;
  user_id: string;
  name: string;
  roll_number: string;
  class_name: string;
  section: string;
  parent_id?: string;
  parent_name?: string;
  date_of_birth: string;
  gender: string;
  blood_group?: string;
  address?: string;
  avatar?: string;
  bus_route_id?: string;
  admission_date: string;
}

export interface Teacher {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  qualification: string;
  classes_assigned: string;
  is_class_teacher: boolean;
  class_teacher_of?: string;
  avatar?: string;
  join_date: string;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  student_name?: string;
  class_name?: string;
  section?: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'holiday' | 'half-day';
  marked_by?: string;
  marked_at?: string;
  remarks?: string;
}

export interface AttendanceSummary {
  total_days: number;
  present: number;
  absent: number;
  late: number;
  holidays: number;
  percentage: number;
}

export interface Homework {
  id: string;
  title: string;
  description: string;
  subject: string;
  class_name: string;
  section: string;
  teacher_id: string;
  teacher_name?: string;
  due_date: string;
  created_at: string;
  is_mandatory: boolean;
  attachments?: string;
  status?: 'pending' | 'in-progress' | 'completed' | 'overdue';
  completion_count?: number;
  total_students?: number;
}

export interface HomeworkSubmission {
  id: string;
  homework_id: string;
  student_id: string;
  student_name?: string;
  status: 'not-started' | 'in-progress' | 'completed';
  submitted_at?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'circular' | 'notice' | 'holiday' | 'event' | 'emergency';
  author_id: string;
  author_name?: string;
  author_role?: string;
  target_audience: 'all' | 'students' | 'parents' | 'teachers' | 'specific_class';
  target_class?: string;
  is_published: boolean;
  published_at?: string;
  created_at: string;
  read_count?: number;
  total_recipients?: number;
  attachments?: string;
  language: 'en' | 'ta' | 'both';
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_type: 'exam' | 'holiday' | 'ptm' | 'sports' | 'cultural' | 'function' | 'vacation';
  start_date: string;
  end_date: string;
  start_time?: string;
  end_time?: string;
  venue?: string;
  target_classes?: string;
  created_by?: string;
}

export interface ExamResult {
  id: string;
  student_id: string;
  student_name?: string;
  exam_name: string;
  exam_type: 'unit_test' | 'mid_term' | 'quarterly' | 'half_yearly' | 'annual';
  subject: string;
  marks_obtained: number;
  max_marks: number;
  grade?: string;
  rank?: number;
  percentage?: number;
  remarks?: string;
  date: string;
}

export interface FeeRecord {
  id: string;
  student_id: string;
  student_name?: string;
  class_name?: string;
  fee_type: 'tuition' | 'transport' | 'library' | 'sports' | 'lab' | 'exam' | 'other';
  amount: number;
  due_date: string;
  status: 'paid' | 'pending' | 'overdue' | 'partial';
  paid_amount: number;
  paid_date?: string;
  payment_method?: string;
  receipt_number?: string;
  academic_year: string;
}

export interface BusRoute {
  id: string;
  route_name: string;
  route_number: string;
  bus_number: string;
  driver_id?: string;
  driver_name?: string;
  driver_phone?: string;
  stops: BusStop[];
  status: 'active' | 'inactive' | 'in-transit' | 'completed';
  current_lat?: number;
  current_lng?: number;
  total_students: number;
}

export interface BusStop {
  id: string;
  stop_name: string;
  stop_order: number;
  lat: number;
  lng: number;
  eta?: string;
  students_count: number;
}

export interface Message {
  id: string;
  sender_id: string;
  sender_name: string;
  sender_role: UserRole;
  receiver_id: string;
  receiver_name: string;
  content: string;
  sent_at: string;
  read: boolean;
  thread_id?: string;
}

export interface DashboardStats {
  total_students: number;
  total_teachers: number;
  today_attendance_percentage: number;
  fees_collected_month: number;
  pending_fees: number;
  active_buses: number;
  total_announcements: number;
  homework_completion_rate: number;
}

export interface ClassInfo {
  class_name: string;
  section: string;
  total_students: number;
  class_teacher?: string;
}

export interface TimetableEntry {
  id: string;
  day: string;
  period: number;
  start_time: string;
  end_time: string;
  subject: string;
  teacher_name: string;
  room: string;
  class_name: string;
  section: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}
