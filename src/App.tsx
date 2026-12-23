import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HrmsProvider, useHrms } from './context/HrmsContext';
import { SignInView } from './components/SignInView';
import { AppShell } from './components/AppShell';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { AttendancePortal } from './components/AttendancePortal';
import { LeavePortal } from './components/LeavePortal';
import { TasksPortal } from './components/TasksPortal';
import { EmployeesView } from './components/EmployeesView';
import { PayrollView } from './components/PayrollView';
import {
  DepartmentsView,
  DocumentsView,
  ReportsView,
  SettingsRbacView,
} from './components/OrganizationViews';
import { PayrollWizardModal } from './components/PayrollWizardModal';

function HrmsAppRouter() {
  const { authReady, isAuthenticatedView, activeRoute } = useHrms();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <p className="font-title text-title-md text-primary">Loading SAI AIR COMPRESSOR HRMS…</p>
      </div>
    );
  }

  if (!isAuthenticatedView) {
    return <SignInView />;
  }

  const renderRoute = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <ExecutiveDashboard />;
      case 'employees':
        return <EmployeesView />;
      case 'attendance':
        return <AttendancePortal />;
      case 'leave':
        return <LeavePortal />;
      case 'payroll':
        return <PayrollView />;
      case 'departments':
        return <DepartmentsView />;
      case 'tasks':
        return <TasksPortal />;
      case 'documents':
        return <DocumentsView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsRbacView />;
      default:
        return <ExecutiveDashboard />;
    }
  };

  return (
    <>
      <AppShell>{renderRoute()}</AppShell>
      <PayrollWizardModal />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HrmsProvider>
        <HrmsAppRouter />
      </HrmsProvider>
    </ErrorBoundary>
  );
}
