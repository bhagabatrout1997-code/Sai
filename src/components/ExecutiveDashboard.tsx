import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from 'recharts';
import {
  Cake,
  CalendarMinus,
  CheckCircle2,
  FileSpreadsheet,
  FileWarning,
  IndianRupee,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  CheckSquare,
  CalendarOff,
  Play,
} from 'lucide-react';
import { useHrms } from '../context/HrmsContext';
import { ATTENDANCE_ANALYTICS_DATA, JOINING_TREND_DATA } from '../data/seedData';
import { ActivityCategory, formatINR, formatShortDate } from '../types/hrms';

const ROLE_DESCRIPTIONS = {
  'Super Admin':
    'Full access to all 94 employee records, payroll approvals, RBAC permissions, and statutory settings.',
  'HR Manager':
    'Manage employees, attendance Excel imports, leave approvals, payroll processing, and HR reports.',
  Employee:
    'Personal attendance, leave applications, monthly salary slips, profile updates, and assigned tasks.',
};

function renderActivityIcon(category: ActivityCategory) {
  switch (category) {
    case 'attendance':
      return (
        <span className="mt-0.5 w-7 h-7 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0">
          <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      );
    case 'document':
      return (
        <span className="mt-0.5 w-7 h-7 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
          <FileWarning className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      );
    case 'leave':
      return (
        <span className="mt-0.5 w-7 h-7 rounded-full bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
          <CalendarOff className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      );
    case 'payroll':
      return (
        <span className="mt-0.5 w-7 h-7 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      );
    case 'task':
      return (
        <span className="mt-0.5 w-7 h-7 rounded-full bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
          <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      );
    default:
      return (
        <span className="mt-0.5 w-7 h-7 rounded-full bg-secondary-container text-primary flex items-center justify-center shrink-0">
          <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      );
  }
}

export function ExecutiveDashboard() {
  const {
    activeRole,
    user,
    firestoreConnected,
    leaves,
    decideLeave,
    pendingLeaveCount,
    activities,
    employees,
    globalSearch,
  } = useHrms();

  const filteredLeaves = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return leaves.slice(0, 6);
    return leaves.filter(
      (lv) =>
        lv.empName.toLowerCase().includes(q) ||
        lv.empCode.toLowerCase().includes(q) ||
        lv.department.toLowerCase().includes(q) ||
        lv.leaveType.toLowerCase().includes(q),
    );
  }, [leaves, globalSearch]);

  const upcomingBirthdays = useMemo(() => {
    const picks = employees.filter((e) =>
      ['SAC-0104', 'SAC-0112', 'SAC-0123'].includes(e.empCode),
    );
    return picks.length > 0 ? picks : employees.slice(0, 3);
  }, [employees]);

  const totalCount = Math.max(94, 86 + employees.length);
  const activeCount = Math.max(89, totalCount - 5);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Role Access Banner */}
      <div className="rounded-md bg-secondary-container border border-outline-variant/50 px-gutter-md py-3 flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span className="font-body text-body-md text-on-secondary-container">
            <strong>{activeRole} View:</strong> {ROLE_DESCRIPTIONS[activeRole]}
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-lowest text-primary font-mono text-mono-sm whitespace-nowrap shrink-0">
          {user && firestoreConnected
            ? 'Firestore: Connected'
            : firestoreConnected
              ? 'Preview Mode · Sign in for Sync'
              : 'Firestore: Offline'}
        </span>
      </div>

      {/* 6 Executive KPI Cards */}
      <section
        aria-label="Key Workforce Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-md items-stretch"
      >
        <article className="h-full bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-title text-title-md text-on-surface-variant">Total Employees</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-secondary-container text-primary shrink-0">
              <Users className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg text-primary tabular-nums">{totalCount}</p>
          <p className="font-body text-body-sm text-on-surface-variant">+4 joined this quarter</p>
        </article>

        <article className="h-full bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-title text-title-md text-on-surface-variant">Active Employees</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-accent-container text-on-accent-container shrink-0">
              <UserCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg text-primary tabular-nums">{activeCount}</p>
          <p className="font-body text-body-sm text-on-surface-variant">5 inactive / separated</p>
        </article>

        <article className="h-full bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-title text-title-md text-on-surface-variant">Present Today</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-success-container text-on-success-container shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg text-success tabular-nums">78</p>
          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
            87.6% · 12 Work From Site
          </p>
        </article>

        <article className="h-full bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-title text-title-md text-on-surface-variant">Absent Today</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-error-container text-on-error-container shrink-0">
              <UserX className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg text-error tabular-nums">4</p>
          <p className="font-body text-body-sm text-on-surface-variant">2 unscheduled absences</p>
        </article>

        <article className="h-full bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-title text-title-md text-on-surface-variant">On Leave</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warning-container text-on-warning-container shrink-0">
              <CalendarMinus className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-lg text-warning tabular-nums">7</p>
          <p className="font-body text-body-sm text-on-surface-variant">4 CL · 2 SL · 1 EL</p>
        </article>

        <article className="h-full bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-title text-title-md text-on-surface-variant">Monthly Payroll</h2>
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-on-primary-container shrink-0">
              <IndianRupee className="w-4 h-4" aria-hidden="true" />
            </span>
          </header>
          <p className="font-headline text-headline-sm text-primary tabular-nums">
            {formatINR(2845600)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">Dec 2026 est. net + statutory</p>
        </article>
      </section>

      {/* Analytics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Attendance Analytics (7 cols) */}
        <article className="lg:col-span-7 bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Attendance Analytics</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Daily headcount breakdown across Plant, Warehouse &amp; Sites (Last 7 Working Days)
              </p>
            </div>
            <div className="flex items-center gap-3 font-label text-label-sm">
              <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary" /> Present
              </span>
              <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-sm bg-accent" /> Work From Site
              </span>
              <span className="inline-flex items-center gap-1.5 text-on-surface-variant">
                <span className="w-2.5 h-2.5 rounded-sm bg-warning" /> Leave / Absent
              </span>
            </div>
          </header>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ATTENDANCE_ANALYTICS_DATA} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E2EC" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={{ stroke: '#C4C6D0' }}
                  tickLine={false}
                  tick={{ fill: '#44474F', fontSize: 11, fontFamily: 'Reddit Sans, sans-serif' }}
                />
                <YAxis
                  domain={[0, 96]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#44474F', fontSize: 11, fontFamily: 'Spline Sans Mono, monospace' }}
                />
                <Tooltip
                  cursor={{ fill: '#F4F3F7' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #C4C6D0',
                    backgroundColor: '#FFFFFF',
                    fontFamily: 'Reddit Sans, sans-serif',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="present" name="Present" stackId="a" fill="#0F2A56" barSize={36} radius={[0, 0, 3, 3]} />
                <Bar dataKey="site" name="Work From Site" stackId="a" fill="#1D4ED8" barSize={36} />
                <Bar dataKey="leaveAbsent" name="Leave / Absent" stackId="a" fill="#B45309" barSize={36} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        {/* Employee Joining Statistics (5 cols) */}
        <article className="lg:col-span-5 bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Employee Joining Statistics
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                6-month hiring &amp; headcount growth trend (Jul – Dec 2026)
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
              +11.9% YoY
            </span>
          </header>

          <div className="w-full h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={JOINING_TREND_DATA} margin={{ top: 10, right: 12, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="navyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1D4ED8" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#1D4ED8" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E2EC" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={{ stroke: '#C4C6D0' }}
                  tickLine={false}
                  tick={{ fill: '#44474F', fontSize: 11, fontFamily: 'Reddit Sans, sans-serif' }}
                />
                <YAxis
                  domain={[72, 98]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#44474F', fontSize: 11, fontFamily: 'Spline Sans Mono, monospace' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #C4C6D0',
                    backgroundColor: '#FFFFFF',
                    fontFamily: 'Reddit Sans, sans-serif',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="headcount"
                  name="Headcount"
                  stroke="#0F2A56"
                  strokeWidth={2.5}
                  fill="url(#navyAreaGrad)"
                  dot={{ r: 4, fill: '#FFFFFF', stroke: '#0F2A56', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: '#1D4ED8', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm pt-2 border-t border-outline-variant/40 text-center">
            <div>
              <p className="font-mono text-mono-md text-primary tabular-nums">12</p>
              <p className="font-body text-body-sm text-on-surface-variant">Hired (6M)</p>
            </div>
            <div>
              <p className="font-mono text-mono-md text-primary tabular-nums">2</p>
              <p className="font-body text-body-sm text-on-surface-variant">Exits (6M)</p>
            </div>
            <div>
              <p className="font-mono text-mono-md text-success tabular-nums">97.8%</p>
              <p className="font-body text-body-sm text-on-surface-variant">Retention</p>
            </div>
          </div>
        </article>
      </section>

      {/* Operational Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Pending Leave Requests Table (7 cols) */}
        <article className="lg:col-span-7 bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Pending Leave Requests</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Review and approve employee leave applications
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
              {pendingLeaveCount} Pending
            </span>
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/60">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Employee
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Type
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Dates
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {filteredLeaves.map((lv) => (
                  <tr key={lv.id} className="hover:bg-surface-container-low/60">
                    <td className="px-gutter-md py-3">
                      <p className="font-title text-title-md text-on-surface">{lv.empName}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        {lv.empCode} · {lv.department}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3 font-body text-body-md text-on-surface whitespace-nowrap">
                      {lv.leaveType}
                    </td>
                    <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatShortDate(lv.fromDate).slice(0, 6)}
                      {lv.toDate !== lv.fromDate ? `–${formatShortDate(lv.toDate).slice(0, 6)}` : ''} ({lv.days}d)
                    </td>
                    <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                      {lv.status === 'Pending' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => decideLeave(lv.id, 'Approved')}
                            className="px-2.5 py-1 rounded bg-success text-on-success font-label text-label-sm hover:opacity-90 cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => decideLeave(lv.id, 'Rejected')}
                            className="px-2.5 py-1 rounded bg-surface-container-low text-error border border-outline-variant font-label text-label-sm hover:bg-error-container cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${
                            lv.status === 'Approved'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-error-container text-on-error-container'
                          }`}
                        >
                          {lv.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredLeaves.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-gutter-md py-8 text-center font-body text-body-md text-on-surface-variant">
                      No matching leave requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        {/* Right Column: Upcoming Birthdays & Recent Activities (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">Upcoming Birthdays</h2>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-secondary-container text-primary">
                <Cake className="w-4 h-4" aria-hidden="true" />
              </span>
            </header>
            <ul className="divide-y divide-outline-variant/40">
              {upcomingBirthdays.map((emp, idx) => {
                const initials = emp.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <li key={emp.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${
                          idx === 0
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-surface truncate">{emp.name}</p>
                        <p className="font-body text-body-sm text-on-surface-variant truncate">
                          {emp.department}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums whitespace-nowrap shrink-0 ${
                        idx === 0
                          ? 'bg-accent-container text-on-accent-container'
                          : 'bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      {emp.birthday || '24 Dec'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </article>

          <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">Recent Activities</h2>
              <span className="font-label text-label-sm text-accent">Audit Log</span>
            </header>
            <ul className="flex flex-col gap-3">
              {activities.slice(0, 4).map((act) => (
                <li key={act.id} className="flex items-start gap-3">
                  {renderActivityIcon(act.category)}
                  <div className="min-w-0">
                    <p className="font-body text-body-md text-on-surface">{act.title}</p>
                    <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {act.timeLabel} · {act.actorRole}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>
    </div>
  );
}
