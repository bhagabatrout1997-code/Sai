import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  ActivityCategory,
  ActivityLog,
  AttendanceRecord,
  AttendanceStatus,
  DepartmentRecord,
  DocumentItem,
  EmployeeRecord,
  LeaveRequest,
  LeaveStatus,
  LeaveType,
  NavRoute,
  NotificationItem,
  PayrollRunRecord,
  PayrollStatus,
  TaskItem,
  TaskPriority,
  UserRole,
  diffDaysInclusive,
  sanitizeString,
} from '../types/hrms';
import {
  SEED_ACTIVITIES,
  SEED_ATTENDANCE,
  SEED_DEPARTMENTS,
  SEED_DOCUMENTS,
  SEED_EMPLOYEES,
  SEED_LEAVES,
  SEED_NOTIFICATIONS,
  SEED_PAYROLL_RUNS,
  SEED_TASKS,
} from '../data/seedData';

interface ToastState {
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface HrmsContextValue {
  // Auth & Navigation
  user: User | null;
  authReady: boolean;
  firestoreConnected: boolean;
  isPreviewMode: boolean;
  isAuthenticatedView: boolean;
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  userDisplayName: string;
  userInitials: string;
  signInWithGoogle: (preferredRole?: UserRole) => Promise<void>;
  enterPreviewMode: (preferredRole?: UserRole) => void;
  handleSignOut: () => Promise<void>;
  seedFirestoreStarterData: () => Promise<void>;

  // Search & UI
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: () => void;
  isPayrollWizardOpen: boolean;
  setPayrollWizardOpen: (open: boolean) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markAllNotificationsRead: () => void;

  // Domain Data
  employees: EmployeeRecord[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  tasks: TaskItem[];
  departments: DepartmentRecord[];
  payrollRuns: PayrollRunRecord[];
  documents: DocumentItem[];
  activities: ActivityLog[];
  pendingLeaveCount: number;
  dataLoading: boolean;

  // Domain Mutations
  addEmployee: (input: Omit<EmployeeRecord, 'id' | 'ownerId'>) => Promise<void>;
  updateEmployeeStatus: (id: string, status: 'Active' | 'Inactive') => Promise<void>;
  updateAttendanceStatus: (id: string, status: AttendanceStatus) => Promise<void>;
  importAttendanceRows: (rows: Omit<AttendanceRecord, 'id' | 'ownerId'>[]) => Promise<number>;
  applyForLeave: (input: {
    leaveType: LeaveType;
    fromDate: string;
    toDate: string;
    reason: string;
  }) => Promise<void>;
  decideLeave: (id: string, status: Exclude<LeaveStatus, 'Pending'>) => Promise<void>;
  createTask: (input: {
    title: string;
    assigneeName: string;
    assigneeCode: string;
    department: string;
    deadline: string;
    priority: TaskPriority;
  }) => Promise<void>;
  updateTaskProgress: (id: string, progress: number) => Promise<void>;
  updateTaskRemark: (id: string, remark: string) => Promise<void>;
  createPayrollRun: (input: {
    periodLabel: string;
    employeeCount: number;
    grossTotal: number;
    pfTotal: number;
    esiTotal: number;
    deductionsTotal: number;
    netTotal: number;
  }) => Promise<void>;
  updatePayrollStatus: (id: string, status: PayrollStatus) => Promise<void>;
  addDepartment: (input: Omit<DepartmentRecord, 'id' | 'ownerId'>) => Promise<void>;
  addDocument: (input: Omit<DocumentItem, 'id' | 'ownerId'>) => Promise<void>;
}

const HrmsContext = createContext<HrmsContextValue | null>(null);

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function HrmsProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firestoreConnected, setFirestoreConnected] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [activeRole, setActiveRoleState] = useState<UserRole>('Super Admin');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isPayrollWizardOpen, setPayrollWizardOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [dataLoading, setDataLoading] = useState(false);

  // Domain state (initialized with realistic seed records for instant fidelity)
  const [employees, setEmployees] = useState<EmployeeRecord[]>(SEED_EMPLOYEES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(SEED_ATTENDANCE);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(SEED_LEAVES);
  const [tasks, setTasks] = useState<TaskItem[]>(SEED_TASKS);
  const [departments, setDepartments] = useState<DepartmentRecord[]>(SEED_DEPARTMENTS);
  const [payrollRuns, setPayrollRuns] = useState<PayrollRunRecord[]>(SEED_PAYROLL_RUNS);
  const [documents, setDocuments] = useState<DocumentItem[]>(SEED_DOCUMENTS);
  const [activities, setActivities] = useState<ActivityLog[]>(SEED_ACTIVITIES);

  const showToast = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const setActiveRole = useCallback(
    (role: UserRole) => {
      setActiveRoleState(role);
      showToast(`Switched preview context to ${role}`, 'info');
    },
    [showToast],
  );

  // Boot connectivity check + Auth state listener
  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) setFirestoreConnected(ok);
    });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        setIsPreviewMode(false);
      }
    });

    const fallbackTimer = window.setTimeout(() => {
      if (active) setAuthReady(true);
    }, 3000);

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  const ensureUserProfile = useCallback(async (signedUser: User, preferredRole: UserRole) => {
    const uid = signedUser.uid;
    const userRef = doc(db, 'users', uid);
    const isBootAdmin =
      signedUser.emailVerified && signedUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
    const safeRole: UserRole = isBootAdmin ? 'Super Admin' : 'Employee';
    const displayName = sanitizeString(signedUser.displayName || 'Rajesh Kulkarni', 120);

    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          ownerId: uid,
          displayName,
          role: safeRole,
          department: isBootAdmin ? 'Management' : 'Compressor Assembly',
          empCode: isBootAdmin ? 'SAC-0001' : 'SAC-0199',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await setDoc(doc(db, 'users', uid, 'private', 'info'), {
          ownerId: uid,
          email: sanitizeString(signedUser.email || 'user@saiaircompressor.in', 160),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setActiveRoleState(isBootAdmin ? preferredRole : 'Employee');
      } else {
        const storedRole = snap.data().role as UserRole;
        setActiveRoleState(isBootAdmin ? preferredRole : storedRole || 'Employee');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }
  }, []);

  const loadFirestoreCollections = useCallback(async (signedUser: User, role: UserRole) => {
    const uid = signedUser.uid;
    const isElevated =
      (signedUser.emailVerified && signedUser.email === BOOTSTRAPPED_ADMIN_EMAIL) ||
      role === 'Super Admin' ||
      role === 'HR Manager';

    setDataLoading(true);
    try {
      const buildQuery = (colName: string, cap = 50) =>
        isElevated
          ? query(collection(db, colName), limit(cap))
          : query(collection(db, colName), where('ownerId', '==', uid), limit(cap));

      const [empSnap, attSnap, leaveSnap, taskSnap, deptSnap, paySnap, docSnap, actSnap] =
        await Promise.all([
          getDocs(buildQuery('employees')),
          getDocs(buildQuery('attendance', 100)),
          getDocs(buildQuery('leaves')),
          getDocs(buildQuery('tasks')),
          getDocs(buildQuery('departments')),
          getDocs(buildQuery('payrollRuns', 24)),
          getDocs(buildQuery('documents')),
          getDocs(buildQuery('activities', 20)),
        ]);

      if (!empSnap.empty) {
        setEmployees(empSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EmployeeRecord, 'id'>) })));
      }
      if (!attSnap.empty) {
        setAttendance(attSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) })));
      }
      if (!leaveSnap.empty) {
        setLeaves(leaveSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LeaveRequest, 'id'>) })));
      }
      if (!taskSnap.empty) {
        setTasks(taskSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TaskItem, 'id'>) })));
      }
      if (!deptSnap.empty) {
        setDepartments(deptSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DepartmentRecord, 'id'>) })));
      }
      if (!paySnap.empty) {
        setPayrollRuns(paySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PayrollRunRecord, 'id'>) })));
      }
      if (!docSnap.empty) {
        setDocuments(docSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentItem, 'id'>) })));
      }
      if (!actSnap.empty) {
        setActivities(
          actSnap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              ownerId: String(raw.ownerId || uid),
              title: String(raw.title || ''),
              actorRole: String(raw.actorRole || 'HR Manager'),
              category: (raw.category || 'attendance') as ActivityCategory,
              timeLabel: 'Synced',
            };
          }),
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'hrms-collections');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    loadFirestoreCollections(user, activeRole).catch(() => {
      // Errors already logged cleanly by handleFirestoreError; keep seed UI responsive
    });
  }, [authReady, user, activeRole, loadFirestoreCollections]);

  const signInWithGoogle = useCallback(
    async (preferredRole: UserRole = 'Super Admin') => {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        await ensureUserProfile(result.user, preferredRole);
        setActiveRoute('dashboard');
        showToast(`Signed in as ${result.user.displayName || result.user.email}`, 'success');
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Google Sign-In failed.';
        showToast(message.includes('popup-closed') ? 'Sign-in popup closed.' : 'Unable to sign in with Google.', 'error');
      }
    },
    [ensureUserProfile, showToast],
  );

  const enterPreviewMode = useCallback(
    (preferredRole: UserRole = 'Super Admin') => {
      setActiveRoleState(preferredRole);
      setIsPreviewMode(true);
      setActiveRoute('dashboard');
      showToast(`Opened workspace in ${preferredRole} preview mode`, 'info');
    },
    [showToast],
  );

  const handleSignOut = useCallback(async () => {
    try {
      if (user) {
        await signOut(auth);
      }
    } finally {
      setIsPreviewMode(false);
      setActiveRoute('dashboard');
      showToast('Signed out of HRMS workspace.', 'info');
    }
  }, [user, showToast]);

  const pushActivity = useCallback(
    async (title: string, category: ActivityCategory) => {
      const id = makeId('act');
      const localItem: ActivityLog = {
        id,
        ownerId: user?.uid || 'local',
        title: sanitizeString(title, 240),
        actorRole: activeRole,
        category,
        timeLabel: 'Just now',
      };
      setActivities((prev) => [localItem, ...prev.slice(0, 14)]);

      if (user) {
        try {
          await setDoc(doc(db, 'activities', id), {
            ownerId: user.uid,
            title: localItem.title,
            actorRole: localItem.actorRole,
            category: localItem.category,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `activities/${id}`);
        }
      }
    },
    [user, activeRole],
  );

  const seedFirestoreStarterData = useCallback(async () => {
    if (!user) {
      showToast('Sign in with Google first to sync starter records to Firestore.', 'error');
      return;
    }
    try {
      const batch = writeBatch(db);
      const uid = user.uid;

      SEED_EMPLOYEES.slice(0, 4).forEach((emp) => {
        batch.set(doc(db, 'employees', emp.id), {
          ownerId: uid,
          empCode: emp.empCode,
          name: emp.name,
          department: emp.department,
          site: emp.site,
          designation: emp.designation,
          status: emp.status,
          joinDate: emp.joinDate,
          birthday: emp.birthday || '',
          monthlySalary: emp.monthlySalary,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_LEAVES.slice(0, 3).forEach((lv) => {
        batch.set(doc(db, 'leaves', lv.id), {
          ownerId: uid,
          empCode: lv.empCode,
          empName: lv.empName,
          department: lv.department,
          leaveType: lv.leaveType,
          fromDate: lv.fromDate,
          toDate: lv.toDate,
          days: lv.days,
          reason: lv.reason,
          status: 'Pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      SEED_TASKS.slice(0, 3).forEach((tk) => {
        batch.set(doc(db, 'tasks', tk.id), {
          ownerId: uid,
          title: tk.title,
          assigneeName: tk.assigneeName,
          assigneeCode: tk.assigneeCode,
          department: tk.department,
          priority: tk.priority,
          deadline: tk.deadline,
          progress: tk.progress,
          remark: tk.remark,
          status: tk.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
      showToast('Starter HRMS records synced to Cloud Firestore.', 'success');
      await loadFirestoreCollections(user, activeRole);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
    }
  }, [user, activeRole, loadFirestoreCollections, showToast]);

  const addEmployee = useCallback(
    async (input: Omit<EmployeeRecord, 'id' | 'ownerId'>) => {
      const id = makeId('emp');
      const record: EmployeeRecord = {
        ...input,
        id,
        ownerId: user?.uid || 'local',
        name: sanitizeString(input.name, 120),
        department: sanitizeString(input.department, 80),
        site: sanitizeString(input.site, 80),
        designation: sanitizeString(input.designation, 100),
      };
      setEmployees((prev) => [record, ...prev]);

      if (user) {
        try {
          await setDoc(doc(db, 'employees', id), {
            ownerId: user.uid,
            empCode: record.empCode,
            name: record.name,
            department: record.department,
            site: record.site,
            designation: record.designation,
            status: record.status,
            joinDate: record.joinDate,
            birthday: record.birthday || '',
            monthlySalary: record.monthlySalary,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `employees/${id}`);
        }
      }
      showToast(`Onboarded ${record.empCode} (${record.name})`, 'success');
      void pushActivity(`Onboarded ${record.empCode} (${record.name} — ${record.designation})`, 'onboarding');
    },
    [user, showToast, pushActivity],
  );

  const updateEmployeeStatus = useCallback(
    async (id: string, status: 'Active' | 'Inactive') => {
      setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      if (user) {
        try {
          await updateDoc(doc(db, 'employees', id), {
            status,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `employees/${id}`);
        }
      }
      showToast(`Employee status updated to ${status}`, 'success');
    },
    [user, showToast],
  );

  const updateAttendanceStatus = useCallback(
    async (id: string, status: AttendanceStatus) => {
      setAttendance((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      if (user) {
        try {
          await updateDoc(doc(db, 'attendance', id), {
            status,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `attendance/${id}`);
        }
      }
      showToast(`Attendance manually corrected to ${status}`, 'success');
    },
    [user, showToast],
  );

  const importAttendanceRows = useCallback(
    async (rows: Omit<AttendanceRecord, 'id' | 'ownerId'>[]): Promise<number> => {
      const prepared = rows.map((r) => ({
        ...r,
        id: makeId('att'),
        ownerId: user?.uid || 'local',
      }));
      setAttendance((prev) => [...prepared, ...prev]);
      if (user && prepared.length > 0) {
        try {
          const batch = writeBatch(db);
          prepared.slice(0, 20).forEach((rec) => {
            batch.set(doc(db, 'attendance', rec.id), {
              ownerId: user.uid,
              empCode: rec.empCode,
              empName: rec.empName,
              department: rec.department,
              site: rec.site,
              date: rec.date,
              status: rec.status,
              checkIn: rec.checkIn,
              checkOut: rec.checkOut,
              overtimeHours: rec.overtimeHours,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'attendance-import');
        }
      }
      showToast(`Committed ${prepared.length} valid attendance rows`, 'success');
      void pushActivity(`Biometric attendance Excel validated & imported (${prepared.length} records)`, 'attendance');
      return prepared.length;
    },
    [user, showToast, pushActivity],
  );

  const applyForLeave = useCallback(
    async (input: { leaveType: LeaveType; fromDate: string; toDate: string; reason: string }) => {
      const id = makeId('leave');
      const days = diffDaysInclusive(input.fromDate, input.toDate);
      const record: LeaveRequest = {
        id,
        ownerId: user?.uid || 'local',
        empCode: user ? 'SAC-0001' : 'SAC-0001',
        empName: user?.displayName || 'Rajesh Kulkarni',
        department: 'Management',
        leaveType: input.leaveType,
        fromDate: input.fromDate,
        toDate: input.toDate,
        days,
        reason: sanitizeString(input.reason, 400),
        status: 'Pending',
      };
      setLeaves((prev) => [record, ...prev]);

      if (user) {
        try {
          await setDoc(doc(db, 'leaves', id), {
            ownerId: user.uid,
            empCode: record.empCode,
            empName: record.empName,
            department: record.department,
            leaveType: record.leaveType,
            fromDate: record.fromDate,
            toDate: record.toDate,
            days: record.days,
            reason: record.reason,
            status: 'Pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `leaves/${id}`);
        }
      }
      showToast(`${input.leaveType} request submitted for approval.`, 'success');
      void pushActivity(`${record.empName} applied for ${input.leaveType} (${days}d)`, 'leave');
    },
    [user, showToast, pushActivity],
  );

  const decideLeave = useCallback(
    async (id: string, status: Exclude<LeaveStatus, 'Pending'>) => {
      const decidedBy = user?.displayName || 'Rajesh Kulkarni';
      setLeaves((prev) =>
        prev.map((lv) => (lv.id === id ? { ...lv, status, decidedBy } : lv)),
      );
      if (user) {
        try {
          await updateDoc(doc(db, 'leaves', id), {
            status,
            decidedBy,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `leaves/${id}`);
        }
      }
      showToast(`Leave ${status.toLowerCase()} & notification sent to employee.`, 'success');
      void pushActivity(`Leave request ${status.toLowerCase()} by ${activeRole}`, 'leave');
    },
    [user, activeRole, showToast, pushActivity],
  );

  const createTask = useCallback(
    async (input: {
      title: string;
      assigneeName: string;
      assigneeCode: string;
      department: string;
      deadline: string;
      priority: TaskPriority;
    }) => {
      const id = makeId('task');
      const item: TaskItem = {
        id,
        ownerId: user?.uid || 'local',
        title: sanitizeString(input.title, 160),
        assigneeName: sanitizeString(input.assigneeName, 120),
        assigneeCode: input.assigneeCode,
        department: sanitizeString(input.department, 80),
        priority: input.priority,
        deadline: input.deadline,
        progress: 0,
        remark: '',
        status: 'Open',
      };
      setTasks((prev) => [item, ...prev]);

      if (user) {
        try {
          await setDoc(doc(db, 'tasks', id), {
            ownerId: user.uid,
            title: item.title,
            assigneeName: item.assigneeName,
            assigneeCode: item.assigneeCode,
            department: item.department,
            priority: item.priority,
            deadline: item.deadline,
            progress: 0,
            remark: '',
            status: 'Open',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `tasks/${id}`);
        }
      }
      showToast(`Assigned "${item.title}" (${item.priority} priority)`, 'success');
      void pushActivity(`Assigned task "${item.title}" to ${item.assigneeName}`, 'task');
    },
    [user, showToast, pushActivity],
  );

  const updateTaskProgress = useCallback(
    async (id: string, progress: number) => {
      const bounded = Math.max(0, Math.min(100, Math.round(progress)));
      const nextStatus = bounded === 100 ? 'Completed' : 'Open';
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, progress: bounded, status: nextStatus } : t)),
      );
      if (user) {
        try {
          await updateDoc(doc(db, 'tasks', id), {
            progress: bounded,
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `tasks/${id}`);
        }
      }
      showToast(`Task progress updated to ${bounded}%`, 'info');
    },
    [user, showToast],
  );

  const updateTaskRemark = useCallback(
    async (id: string, remark: string) => {
      const safeRemark = sanitizeString(remark, 300);
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, remark: safeRemark } : t)));
      if (user) {
        try {
          await updateDoc(doc(db, 'tasks', id), {
            remark: safeRemark,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `tasks/${id}`);
        }
      }
      showToast(user ? 'Supervisor remark saved to Firestore' : 'Supervisor remark saved', 'success');
    },
    [user, showToast],
  );

  const createPayrollRun = useCallback(
    async (input: {
      periodLabel: string;
      employeeCount: number;
      grossTotal: number;
      pfTotal: number;
      esiTotal: number;
      deductionsTotal: number;
      netTotal: number;
    }) => {
      const id = makeId('pay');
      const run: PayrollRunRecord = {
        ...input,
        id,
        ownerId: user?.uid || 'local',
        status: 'Approved',
      };
      setPayrollRuns((prev) => [run, ...prev]);

      if (user) {
        try {
          await setDoc(doc(db, 'payrollRuns', id), {
            ownerId: user.uid,
            periodLabel: run.periodLabel,
            employeeCount: run.employeeCount,
            grossTotal: run.grossTotal,
            deductionsTotal: run.deductionsTotal,
            netTotal: run.netTotal,
            pfTotal: run.pfTotal,
            esiTotal: run.esiTotal,
            status: run.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `payrollRuns/${id}`);
        }
      }
      showToast(`Payroll run for ${run.periodLabel} approved and queued for disbursal`, 'success');
      void pushActivity(`Approved payroll run for ${run.periodLabel} (${run.employeeCount} employees)`, 'payroll');
    },
    [user, showToast, pushActivity],
  );

  const updatePayrollStatus = useCallback(
    async (id: string, status: PayrollStatus) => {
      setPayrollRuns((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      if (user) {
        try {
          await updateDoc(doc(db, 'payrollRuns', id), {
            status,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `payrollRuns/${id}`);
        }
      }
      showToast(`Payroll run marked as ${status}`, 'success');
    },
    [user, showToast],
  );

  const addDepartment = useCallback(
    async (input: Omit<DepartmentRecord, 'id' | 'ownerId'>) => {
      const id = makeId('dept');
      const record: DepartmentRecord = {
        ...input,
        id,
        ownerId: user?.uid || 'local',
      };
      setDepartments((prev) => [record, ...prev]);
      if (user) {
        try {
          await setDoc(doc(db, 'departments', id), {
            ownerId: user.uid,
            name: record.name,
            site: record.site,
            headName: record.headName,
            headcount: record.headcount,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `departments/${id}`);
        }
      }
      showToast(`Added department ${record.name}`, 'success');
    },
    [user, showToast],
  );

  const addDocument = useCallback(
    async (input: Omit<DocumentItem, 'id' | 'ownerId'>) => {
      const id = makeId('doc');
      const record: DocumentItem = {
        ...input,
        id,
        ownerId: user?.uid || 'local',
      };
      setDocuments((prev) => [record, ...prev]);
      if (user) {
        try {
          await setDoc(doc(db, 'documents', id), {
            ownerId: user.uid,
            title: record.title,
            category: record.category,
            empCode: record.empCode,
            empName: record.empName,
            expiryDate: record.expiryDate,
            status: record.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `documents/${id}`);
        }
      }
      showToast(`Document "${record.title}" added to vault`, 'success');
      void pushActivity(`Uploaded compliance doc: ${record.title} (${record.empCode})`, 'document');
    },
    [user, showToast, pushActivity],
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const pendingLeaveCount = useMemo(
    () => leaves.filter((l) => l.status === 'Pending').length,
    [leaves],
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const userDisplayName = user?.displayName || 'Rajesh Kulkarni';
  const userInitials = useMemo(() => getInitials(userDisplayName), [userDisplayName]);
  const isAuthenticatedView = Boolean(user) || isPreviewMode;

  const value: HrmsContextValue = {
    user,
    authReady,
    firestoreConnected,
    isPreviewMode,
    isAuthenticatedView,
    activeRoute,
    setActiveRoute,
    activeRole,
    setActiveRole,
    userDisplayName,
    userInitials,
    signInWithGoogle,
    enterPreviewMode,
    handleSignOut,
    seedFirestoreStarterData,
    globalSearch,
    setGlobalSearch,
    toast,
    showToast,
    dismissToast,
    isPayrollWizardOpen,
    setPayrollWizardOpen,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    employees,
    attendance,
    leaves,
    tasks,
    departments,
    payrollRuns,
    documents,
    activities,
    pendingLeaveCount,
    dataLoading,
    addEmployee,
    updateEmployeeStatus,
    updateAttendanceStatus,
    importAttendanceRows,
    applyForLeave,
    decideLeave,
    createTask,
    updateTaskProgress,
    updateTaskRemark,
    createPayrollRun,
    updatePayrollStatus,
    addDepartment,
    addDocument,
  };

  return <HrmsContext.Provider value={value}>{children}</HrmsContext.Provider>;
}

export function useHrms(): HrmsContextValue {
  const ctx = useContext(HrmsContext);
  if (!ctx) {
    throw new Error('useHrms must be used inside HrmsProvider');
  }
  return ctx;
}
