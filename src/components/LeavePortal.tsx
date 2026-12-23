import React, { useMemo, useState } from 'react';
import { useHrms } from '../context/HrmsContext';
import { ALL_LEAVE_TYPES, formatShortDate, LeaveType } from '../types/hrms';

export function LeavePortal() {
  const { leaves, pendingLeaveCount, applyForLeave, decideLeave, globalSearch } = useHrms();
  const [leaveType, setLeaveType] = useState<LeaveType>('Casual Leave');
  const [fromDate, setFromDate] = useState('2026-12-28');
  const [toDate, setToDate] = useState('2026-12-29');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredLeaves = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return leaves;
    return leaves.filter(
      (lv) =>
        lv.empName.toLowerCase().includes(q) ||
        lv.empCode.toLowerCase().includes(q) ||
        lv.department.toLowerCase().includes(q) ||
        lv.leaveType.toLowerCase().includes(q),
    );
  }, [leaves, globalSearch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSubmitting(true);
    try {
      await applyForLeave({ leaveType, fromDate, toDate, reason });
      setReason('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Leave Balance Cards */}
      <section aria-label="Leave Balances" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-on-surface-variant">Casual Leave (CL)</span>
            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-primary font-label text-label-sm whitespace-nowrap">
              Annual: 12
            </span>
          </div>
          <p className="font-headline text-headline-lg text-primary tabular-nums">7.5 Days</p>
          <p className="font-body text-body-sm text-on-surface-variant">4.5 days availed in 2026</p>
        </article>

        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-on-surface-variant">Sick Leave (SL)</span>
            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-primary font-label text-label-sm whitespace-nowrap">
              Annual: 8
            </span>
          </div>
          <p className="font-headline text-headline-lg text-primary tabular-nums">6.0 Days</p>
          <p className="font-body text-body-sm text-on-surface-variant">2.0 days availed in 2026</p>
        </article>

        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-on-surface-variant">Earned Leave (EL)</span>
            <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
              Encashable
            </span>
          </div>
          <p className="font-headline text-headline-lg text-success tabular-nums">18.0 Days</p>
          <p className="font-body text-body-sm text-on-surface-variant">Includes 6 carry-forward days</p>
        </article>

        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-on-surface-variant">Compensatory Off</span>
            <span className="px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm whitespace-nowrap">
              Valid 90d
            </span>
          </div>
          <p className="font-headline text-headline-lg text-accent tabular-nums">2.0 Days</p>
          <p className="font-body text-body-sm text-on-surface-variant">Earned from Sunday site commissioning</p>
        </article>
      </section>

      {/* Apply + Queue Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <article className="lg:col-span-5 bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-gutter-md">
          <header>
            <h2 className="font-headline text-headline-sm text-on-surface">Apply for Leave</h2>
            <p className="font-body text-body-sm text-on-surface-variant text-balance">
              Supports Casual, Sick, Earned, Unpaid, Comp Off &amp; Custom types
            </p>
          </header>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Leave Type</span>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
              >
                {ALL_LEAVE_TYPES.map((lt) => (
                  <option key={lt} value={lt}>
                    {lt}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">From Date</span>
                <input
                  type="date"
                  required
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">To Date</span>
                <input
                  type="date"
                  required
                  min={fromDate}
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Reason &amp; Handover Notes</span>
              <textarea
                rows={3}
                required
                maxLength={400}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="State reason and backup colleague..."
                className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting…' : 'Submit Leave Application'}
            </button>
          </form>
        </article>

        <article className="lg:col-span-7 bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Leave Approval Queue</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Triggers instant approval notifications &amp; updates leave balances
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
                    Leave Type
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Dates
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                    Decision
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
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-sm ${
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
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
}
