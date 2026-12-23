export type UserRole = 'Super Admin' | 'HR Manager' | 'Employee';

export type NavRoute =
  | 'dashboard'
  | 'employees'
  | 'attendance'
  | 'leave'
  | 'payroll'
  | 'departments'
  | 'tasks'
  | 'documents'
  | 'reports'
  | 'settings';

export type AttendanceStatus =
  | 'Present'
  | 'Work From Site'
  | 'Late Coming'
  | 'Early Going'
  | 'Half Day'
  | 'Paid Leave'
  | 'Absent'
  | 'Weekly Off'
  | 'Holiday';

export const ALL_ATTENDANCE_STATUSES: AttendanceStatus[] = [
  'Present',
  'Work From Site',
  'Late Coming',
  'Early Going',
  'Half Day',
  'Paid Leave',
  'Absent',
  'Weekly Off',
  'Holiday',
];

export type LeaveType =
  | 'Casual Leave'
  | 'Sick Leave'
  | 'Earned Leave'
  | 'Compensatory Off'
  | 'Unpaid Leave'
  | 'Custom: Bereavement Leave';

export const ALL_LEAVE_TYPES: LeaveType[] = [
  'Casual Leave',
  'Sick Leave',
  'Earned Leave',
  'Compensatory Off',
  'Unpaid Leave',
  'Custom: Bereavement Leave',
];

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';
export type TaskPriority = 'High' | 'Medium' | 'Low';
export type PayrollStatus = 'Draft' | 'Approved' | 'Disbursed';
export type DocStatus = 'Valid' | 'Expiring Soon' | 'Expired';
export type ActivityCategory =
  | 'attendance'
  | 'document'
  | 'onboarding'
  | 'leave'
  | 'payroll'
  | 'task';

export interface EmployeeRecord {
  id: string;
  ownerId: string;
  empCode: string;
  name: string;
  department: string;
  site: string;
  designation: string;
  status: 'Active' | 'Inactive';
  joinDate: string;
  birthday?: string;
  monthlySalary: number;
}

export interface AttendanceRecord {
  id: string;
  ownerId: string;
  empCode: string;
  empName: string;
  department: string;
  site: string;
  date: string;
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
  overtimeHours: number;
}

export interface LeaveRequest {
  id: string;
  ownerId: string;
  empCode: string;
  empName: string;
  department: string;
  leaveType: LeaveType;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  decidedBy?: string;
}

export interface TaskItem {
  id: string;
  ownerId: string;
  title: string;
  assigneeName: string;
  assigneeCode: string;
  department: string;
  priority: TaskPriority;
  deadline: string;
  progress: number;
  remark: string;
  status: 'Open' | 'Completed';
}

export interface DepartmentRecord {
  id: string;
  ownerId: string;
  name: string;
  site: string;
  headName: string;
  headcount: number;
}

export interface PayrollRunRecord {
  id: string;
  ownerId: string;
  periodLabel: string;
  employeeCount: number;
  grossTotal: number;
  deductionsTotal: number;
  netTotal: number;
  pfTotal: number;
  esiTotal: number;
  status: PayrollStatus;
}

export interface DocumentItem {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  empCode: string;
  empName: string;
  expiryDate: string;
  status: DocStatus;
}

export interface ActivityLog {
  id: string;
  ownerId: string;
  title: string;
  actorRole: string;
  category: ActivityCategory;
  timeLabel: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  read: boolean;
}

export const EMP_CODE_REGEX = /^SAC-[0-9]{4}$/;
export const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
export const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(iso: string): string {
  if (!DATE_REGEX.test(iso)) return iso;
  const parts = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthIdx = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
  return `${parts[2]} ${months[monthIdx]} ${parts[0]}`;
}

export function diffDaysInclusive(fromDate: string, toDate: string): number {
  const start = new Date(`${fromDate}T00:00:00`);
  const end = new Date(`${toDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, Math.min(365, diff));
}
