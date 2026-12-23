import React, { useState } from 'react';
import { FileDown, Play, ReceiptText, X } from 'lucide-react';
import { useHrms } from '../context/HrmsContext';
import { EmployeeRecord, formatINR } from '../types/hrms';

export function PayrollView() {
  const { payrollRuns, updatePayrollStatus, employees, setPayrollWizardOpen, showToast } = useHrms();
  const [slipEmployee, setSlipEmployee] = useState<EmployeeRecord | null>(null);

  const handleDownloadSlip = (emp: EmployeeRecord) => {
    const basic = Math.round(emp.monthlySalary * 0.5);
    const hra = Math.round(emp.monthlySalary * 0.25);
    const allowances = emp.monthlySalary - basic - hra;
    const pf = Math.round(basic * 0.12);
    const esi = emp.monthlySalary <= 21000 ? Math.round(emp.monthlySalary * 0.0075) : 0;
    const pt = 200;
    const net = emp.monthlySalary - pf - esi - pt;

    const text = [
      'SAI AIR COMPRESSOR PVT. LTD.',
      'Salary Slip — December 2026',
      '----------------------------------------',
      `Employee: ${emp.name} (${emp.empCode})`,
      `Department: ${emp.department} · ${emp.site}`,
      `Designation: ${emp.designation}`,
      '',
      `Basic Salary:        ${formatINR(basic)}`,
      `HRA:                 ${formatINR(hra)}`,
      `Special Allowances:  ${formatINR(allowances)}`,
      `Gross Earnings:      ${formatINR(emp.monthlySalary)}`,
      '',
      `PF (12% of Basic):   -${formatINR(pf)}`,
      `ESI:                 -${formatINR(esi)}`,
      `Professional Tax:    -${formatINR(pt)}`,
      '----------------------------------------',
      `Net Payable:         ${formatINR(net)}`,
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Salary_Slip_${emp.empCode}_Dec2026.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded salary slip for ${emp.empCode}`, 'success');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Payroll Runs */}
      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Monthly Payroll Runs &amp; Statutory Ledgers
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Tracks PF, ESI, PT deductions and bank disbursal status
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPayrollWizardOpen(true)}
            className="h-10 inline-flex items-center gap-2 px-4 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Run New Cycle</span>
          </button>
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant/60">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Period
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Headcount
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Gross Total
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  PF + ESI
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Net Disbursal
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {payrollRuns.map((run) => (
                <tr key={run.id} className="hover:bg-surface-container-low/60">
                  <td className="px-gutter-md py-3 font-title text-title-md text-on-surface whitespace-nowrap">
                    {run.periodLabel}
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-on-surface tabular-nums text-right">
                    {run.employeeCount}
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-primary tabular-nums text-right whitespace-nowrap">
                    {formatINR(run.grossTotal)}
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant tabular-nums text-right whitespace-nowrap">
                    {formatINR(run.pfTotal + run.esiTotal)}
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-success tabular-nums text-right whitespace-nowrap">
                    {formatINR(run.netTotal)}
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    {run.status === 'Approved' ? (
                      <button
                        type="button"
                        onClick={() => updatePayrollStatus(run.id, 'Disbursed')}
                        className="px-2.5 py-1 rounded bg-accent text-on-accent font-label text-label-sm hover:opacity-90 cursor-pointer"
                      >
                        Mark Disbursed
                      </button>
                    ) : (
                      <span
                        className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                          run.status === 'Disbursed'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {run.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Individual Salary Slips */}
      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Employee Salary Slips — Dec 2026
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Preview or download itemized statutory payslips
          </p>
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant/60">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Employee
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Gross
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Est. Net
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {employees.slice(0, 6).map((emp) => {
                const basic = Math.round(emp.monthlySalary * 0.5);
                const pf = Math.round(basic * 0.12);
                const net = emp.monthlySalary - pf - 200;
                return (
                  <tr key={emp.id} className="hover:bg-surface-container-low/60">
                    <td className="px-gutter-md py-3">
                      <p className="font-title text-title-md text-on-surface">{emp.name}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        {emp.empCode} · {emp.department}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-md text-on-surface tabular-nums text-right">
                      {formatINR(emp.monthlySalary)}
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-md text-success tabular-nums text-right">
                      {formatINR(net)}
                    </td>
                    <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSlipEmployee(emp)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-sm hover:bg-secondary-container cursor-pointer"
                        >
                          <ReceiptText className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadSlip(emp)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-primary text-on-primary font-label text-label-sm hover:bg-secondary cursor-pointer"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {slipEmployee && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <header className="flex items-start justify-between gap-2 border-b border-outline-variant/50 pb-3">
              <div>
                <h3 className="font-headline text-headline-sm text-primary">SAI AIR COMPRESSOR</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Salary Slip · December 2026
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSlipEmployee(null)}
                aria-label="Close salary slip"
                className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="text-body-sm flex flex-col gap-1">
              <p className="font-title text-title-md text-on-surface">
                {slipEmployee.name} ({slipEmployee.empCode})
              </p>
              <p className="text-on-surface-variant">
                {slipEmployee.designation} · {slipEmployee.site}
              </p>
            </div>

            {(() => {
              const basic = Math.round(slipEmployee.monthlySalary * 0.5);
              const hra = Math.round(slipEmployee.monthlySalary * 0.25);
              const allow = slipEmployee.monthlySalary - basic - hra;
              const pf = Math.round(basic * 0.12);
              const pt = 200;
              const net = slipEmployee.monthlySalary - pf - pt;
              return (
                <div className="flex flex-col gap-2 text-body-sm border-t border-b border-outline-variant/50 py-3">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Basic Salary (50%)</span>
                    <span className="font-mono tabular-nums">{formatINR(basic)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">HRA (25%)</span>
                    <span className="font-mono tabular-nums">{formatINR(hra)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Special Allowance</span>
                    <span className="font-mono tabular-nums">{formatINR(allow)}</span>
                  </div>
                  <div className="flex justify-between text-error">
                    <span>Provident Fund (12%)</span>
                    <span className="font-mono tabular-nums">-{formatINR(pf)}</span>
                  </div>
                  <div className="flex justify-between text-error">
                    <span>Professional Tax</span>
                    <span className="font-mono tabular-nums">-{formatINR(pt)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-outline-variant/40 font-title text-title-md">
                    <span className="text-on-surface">Net Payable</span>
                    <span className="font-mono text-success tabular-nums">{formatINR(net)}</span>
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSlipEmployee(null)}
                className="h-10 px-4 rounded border border-outline-variant bg-surface-container-lowest font-label text-label-md cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSlip(slipEmployee)}
                className="h-10 px-4 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
              >
                Download Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
