import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CalendarOff,
  CheckSquare,
  FolderLock,
  IndianRupee,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Search,
  Settings,
  Users,
  Wind,
  X,
} from 'lucide-react';
import { useHrms } from '../context/HrmsContext';
import { NavRoute, UserRole } from '../types/hrms';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: 'core' | 'org';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'core' },
  { id: 'employees', label: 'Employees', icon: Users, group: 'core' },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck, group: 'core' },
  { id: 'leave', label: 'Leave Requests', icon: CalendarOff, group: 'core' },
  { id: 'payroll', label: 'Payroll & Slips', icon: IndianRupee, group: 'core' },
  { id: 'departments', label: 'Depts & Sites', icon: Building2, group: 'org' },
  { id: 'tasks', label: 'Tasks & KPIs', icon: CheckSquare, group: 'org' },
  { id: 'documents', label: 'Documents', icon: FolderLock, group: 'org' },
  { id: 'reports', label: 'Reports', icon: BarChart3, group: 'org' },
  { id: 'settings', label: 'Settings & RBAC', icon: Settings, group: 'org' },
];

const ROUTE_TITLES: Record<NavRoute, { title: string; searchPlaceholder: string }> = {
  dashboard: { title: 'Executive Dashboard', searchPlaceholder: 'Search employee ID, name...' },
  employees: { title: 'Employee Directory', searchPlaceholder: 'Search employee ID, name...' },
  attendance: { title: 'Attendance Management', searchPlaceholder: 'Search employee ID, name...' },
  leave: { title: 'Leave Management', searchPlaceholder: 'Search employee ID, name...' },
  payroll: { title: 'Payroll & Salary Slips', searchPlaceholder: 'Search period or employee...' },
  departments: { title: 'Departments & Sites', searchPlaceholder: 'Search department or site...' },
  tasks: { title: 'Tasks & Performance', searchPlaceholder: 'Search tasks or assignee...' },
  documents: { title: 'Document Vault', searchPlaceholder: 'Search permits or employee...' },
  reports: { title: 'HR Analytics & Reports', searchPlaceholder: 'Search report modules...' },
  settings: { title: 'Settings & RBAC', searchPlaceholder: 'Search roles or policies...' },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeRoute,
    setActiveRoute,
    activeRole,
    setActiveRole,
    pendingLeaveCount,
    userDisplayName,
    userInitials,
    handleSignOut,
    globalSearch,
    setGlobalSearch,
    setPayrollWizardOpen,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    toast,
    dismissToast,
  } = useHrms();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const meta = ROUTE_TITLES[activeRoute];

  const handleNav = (route: NavRoute) => {
    setActiveRoute(route);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-on-surface/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Corporate Navy Navigation Sidebar (260px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] shrink-0 bg-primary text-on-primary flex flex-col min-h-screen transform transition-transform duration-200 lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="px-gutter-lg py-5 border-b border-on-primary/15 flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded bg-accent flex items-center justify-center shrink-0">
              <Wind className="w-5 h-5 text-on-accent" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-md text-on-primary tracking-tight truncate">
                SAI AIR COMPRESSOR
              </span>
              <span className="font-label text-label-sm text-primary-container truncate">
                HR &amp; Payroll Suite
              </span>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden p-1.5 rounded text-on-primary hover:bg-on-primary/10 cursor-pointer"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Primary Navigation */}
        <nav aria-label="Primary Navigation" className="flex-1 px-3 py-gutter-md flex flex-col gap-1 overflow-y-auto">
          <span className="px-3 py-1.5 font-label text-label-sm text-primary-container/80 uppercase tracking-wider">
            Core Operations
          </span>
          {NAV_ITEMS.filter((i) => i.group === 'core').map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded font-label text-label-lg cursor-pointer text-left ${
                  active
                    ? 'bg-accent text-on-accent'
                    : 'text-on-primary/85 hover:bg-on-primary/10 hover:text-on-primary'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>
                {item.id === 'leave' && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-warning text-on-warning font-label text-label-sm tabular-nums shrink-0">
                    {pendingLeaveCount}
                  </span>
                )}
              </button>
            );
          })}

          <span className="px-3 pt-4 pb-1.5 font-label text-label-sm text-primary-container/80 uppercase tracking-wider">
            Organization
          </span>
          {NAV_ITEMS.filter((i) => i.group === 'org').map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded font-label text-label-lg cursor-pointer text-left ${
                  active
                    ? 'bg-accent text-on-accent'
                    : 'text-on-primary/85 hover:bg-on-primary/10 hover:text-on-primary'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active User & Role Card */}
        <div className="p-gutter-md border-t border-on-primary/15">
          <div className="rounded bg-on-primary/10 p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-title-md shrink-0">
              {userInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-title text-title-md text-on-primary truncate">{userDisplayName}</p>
              <p className="font-body text-body-sm text-primary-container truncate">{activeRole}</p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="p-1.5 rounded text-primary-container hover:bg-on-primary/10 cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant/60 px-gutter-md lg:px-gutter-lg py-3 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden p-2 rounded bg-surface-container-low text-on-surface hover:bg-secondary-container cursor-pointer"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-on-surface truncate">{meta.title}</h1>
              <p className="font-body text-body-sm text-on-surface-variant hidden sm:block truncate">
                23 Dec 2026 · Pune Plant &amp; 3 Sites
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Global Search */}
            <div className="hidden md:flex relative items-center w-48 xl:w-64">
              <span aria-hidden="true" className="absolute left-3 text-on-surface-variant pointer-events-none">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={meta.searchPlaceholder}
                aria-label="Global search"
                className="w-full rounded border border-outline-variant bg-surface-container-low pl-9 pr-3 py-1.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:bg-surface-container-lowest focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>

            {/* Role Preview Switcher */}
            <label className="hidden sm:flex items-center gap-2 shrink-0">
              <span className="font-label text-label-sm text-on-surface-variant">Role:</span>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as UserRole)}
                className="rounded border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 font-label text-label-md text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
              >
                <option value="Super Admin">Super Admin</option>
                <option value="HR Manager">HR Manager</option>
                <option value="Employee">Employee</option>
              </select>
            </label>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Notifications (${unreadCount} unread)`}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low text-on-surface-variant hover:bg-secondary-container hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-error" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest border border-outline-variant/60 rounded-md shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-outline-variant/50 flex items-center justify-between">
                    <span className="font-title text-title-md text-on-surface">HR Alerts</span>
                    <button
                      type="button"
                      onClick={() => {
                        markAllNotificationsRead();
                        setNotifOpen(false);
                      }}
                      className="font-label text-label-sm text-accent hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <ul className="divide-y divide-outline-variant/40 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`px-4 py-3 ${n.read ? 'bg-surface-container-lowest' : 'bg-secondary-container/40'}`}
                      >
                        <p className="font-title text-title-md text-on-surface">{n.title}</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{n.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => setPayrollWizardOpen(true)}
              className="shrink-0 whitespace-nowrap h-10 inline-flex items-center justify-center gap-gutter-sm px-gutter-md rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
            >
              <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Run Payroll</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-md shadow-lg flex items-center gap-3 font-body text-body-md ${
            toast.tone === 'error'
              ? 'bg-error text-on-error'
              : 'bg-primary text-on-primary'
          }`}
        >
          <Info className="w-4 h-4 shrink-0 opacity-85" />
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={dismissToast}
            className="opacity-75 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
