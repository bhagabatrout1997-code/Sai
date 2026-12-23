import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Wind } from 'lucide-react';
import { useHrms } from '../context/HrmsContext';
import { UserRole } from '../types/hrms';

const ROLE_OPTIONS: { role: UserRole; email: string }[] = [
  { role: 'Super Admin', email: 'admin@saiaircompressor.in' },
  { role: 'HR Manager', email: 'hr@saiaircompressor.in' },
  { role: 'Employee', email: 'vikram.d@saiaircompressor.in' },
];

export function SignInView() {
  const { signInWithGoogle, enterPreviewMode, showToast } = useHrms();
  const [selectedRole, setSelectedRole] = useState<UserRole>('Super Admin');
  const [email, setEmail] = useState('admin@saiaircompressor.in');
  const [password, setPassword] = useState('SaiAdmin@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSelectRole = (role: UserRole, roleEmail: string) => {
    setSelectedRole(role);
    setEmail(roleEmail);
    setFeedback(null);
  };

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    setFeedback(null);
    try {
      await signInWithGoogle(selectedRole);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({
      text: `Ready for ${selectedRole} (${email}). Click "Continue with Google" for live Firebase Auth & Firestore sync, or "Open Dashboard" below to preview.`,
      isError: false,
    });
    showToast(`Selected ${selectedRole} access level`, 'info');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Corporate Navy Brand Panel */}
      <section className="lg:col-span-5 bg-primary text-on-primary p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-accent flex items-center justify-center shrink-0">
            <Wind className="w-5 h-5 text-on-accent" aria-hidden="true" />
          </div>
          <div>
            <p className="font-headline text-title-lg text-on-primary">SAI AIR COMPRESSOR</p>
            <p className="font-label text-label-sm text-primary-container">Enterprise HR &amp; Payroll</p>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md max-w-md">
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-primary text-balance">
            Workforce &amp; Payroll Operations, Unified.
          </h1>
          <p className="font-body text-body-lg text-primary-container text-pretty">
            Role-based HR portal for Pune Plant, Chakan Warehouse, and Field Service teams. Manage biometric attendance, leave approvals, and statutory Indian payroll in one secure workspace.
          </p>

          <div className="grid grid-cols-2 gap-gutter-md pt-gutter-md border-t border-on-primary/15">
            <div>
              <p className="font-headline text-headline-md text-on-primary tabular-nums">3 Roles</p>
              <p className="font-body text-body-sm text-primary-container">Super Admin, HR &amp; Employee</p>
            </div>
            <div>
              <p className="font-headline text-headline-md text-on-primary tabular-nums">10 Modules</p>
              <p className="font-body text-body-sm text-primary-container">Firestore RBAC Secured</p>
            </div>
          </div>
        </div>

        <p className="font-body text-body-sm text-primary-container/80">
          © 2026 SAI AIR COMPRESSOR Pvt. Ltd. · Firebase Auth Protected
        </p>
      </section>

      {/* Right Sign-In Form Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-gutter-lg lg:p-gutter-xl bg-surface">
        <div className="w-full max-w-md bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg lg:p-gutter-xl shadow-[0_1px_3px_rgba(15,42,86,0.05),0_8px_24px_rgba(15,42,86,0.04)] flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">Sign in to HRMS</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Select your access role or sign in with your corporate Google account.
            </p>
          </header>

          {/* Quick Role Selector */}
          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface">Access Level</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Select access role">
              {ROLE_OPTIONS.map((opt) => {
                const active = selectedRole === opt.role;
                return (
                  <button
                    key={opt.role}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleSelectRole(opt.role, opt.email)}
                    className={
                      active
                        ? 'px-2.5 py-2 rounded border border-accent bg-secondary-container text-primary font-label text-label-sm text-center cursor-pointer whitespace-nowrap'
                        : 'px-2.5 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant font-label text-label-sm text-center hover:bg-surface-container-low cursor-pointer whitespace-nowrap'
                    }
                  >
                    {opt.role}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="flex flex-col gap-gutter-md">
            {/* Email Field */}
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Corporate Email</span>
              <div className="relative flex items-center">
                <span aria-hidden="true" className="absolute left-3 text-on-surface-variant pointer-events-none">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@saiaircompressor.in"
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-10 pr-3 py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </label>

            {/* Password Field */}
            <label className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-surface">Password</span>
                <button
                  type="button"
                  onClick={() =>
                    setFeedback({
                      text: 'Password reset link request recorded. Use Google Sign-In for instant SSO access.',
                      isError: false,
                    })
                  }
                  className="font-label text-label-sm text-accent hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <span aria-hidden="true" className="absolute left-3 text-on-surface-variant pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest pl-10 pr-10 py-2.5 font-body text-body-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 text-on-surface-variant hover:text-primary cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {feedback && (
              <div
                role="status"
                className={
                  feedback.isError
                    ? 'px-3 py-2 rounded bg-error-container text-on-error-container font-body text-body-sm'
                    : 'px-3 py-2 rounded bg-success-container text-on-success-container font-body text-body-sm'
                }
              >
                {feedback.text}
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleSignIn}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Connecting…' : 'Sign In with Google'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-secondary-container cursor-pointer"
            >
              Verify Corporate Credentials
            </button>
          </form>

          <div className="pt-gutter-md border-t border-outline-variant/50 flex items-center justify-between gap-2 text-on-surface-variant font-body text-body-sm">
            <span>Need portal access? Contact HR Admin</span>
            <button
              type="button"
              onClick={() => enterPreviewMode(selectedRole)}
              className="font-label text-label-sm text-accent hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Dashboard →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
