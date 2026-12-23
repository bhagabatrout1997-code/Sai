import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useHrms } from '../context/HrmsContext';
import { EMP_CODE_REGEX, formatINR, formatShortDate } from '../types/hrms';

export function EmployeesView() {
  const { employees, addEmployee, updateEmployeeStatus, globalSearch, showToast } = useHrms();
  const [siteFilter, setSiteFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [empCode, setEmpCode] = useState('SAC-0160');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Compressor Assembly');
  const [site, setSite] = useState('Pune Plant');
  const [designation, setDesignation] = useState('');
  const [monthlySalary, setMonthlySalary] = useState('45000');
  const [joinDate, setJoinDate] = useState('2026-12-23');

  const sites = useMemo(
    () => Array.from(new Set(employees.map((e) => e.site))).sort(),
    [employees],
  );

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return employees.filter((e) => {
      const matchQ =
        !q ||
        e.empCode.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q);
      const matchSite = siteFilter === 'all' || e.site === siteFilter;
      return matchQ && matchSite;
    });
  }, [employees, globalSearch, siteFilter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = empCode.trim().toUpperCase();
    if (!EMP_CODE_REGEX.test(code)) {
      showToast('Employee Code must follow format SAC-XXXX (e.g., SAC-0160).', 'error');
      return;
    }
    const salaryNum = Number(monthlySalary);
    if (Number.isNaN(salaryNum) || salaryNum < 0 || salaryNum > 10000000) {
      showToast('Please enter a valid monthly salary amount.', 'error');
      return;
    }
    await addEmployee({
      empCode: code,
      name,
      department,
      site,
      designation,
      status: 'Active',
      joinDate,
      monthlySalary: salaryNum,
    });
    setName('');
    setDesignation('');
    setEmpCode(`SAC-${String(Math.floor(161 + Math.random() * 800)).padStart(4, '0')}`);
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface">
            Active Workforce Roster
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Manage employee profiles, sites, designations, and monthly gross compensation
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            aria-label="Filter by site"
            className="h-10 rounded border border-outline-variant bg-surface-container-lowest px-3 font-label text-label-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
          >
            <option value="all">All Sites</option>
            {sites.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-10 whitespace-nowrap inline-flex items-center gap-2 px-4 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Employee</span>
          </button>
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant/60">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Emp ID
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Employee
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Department &amp; Site
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                  Joined
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Monthly Gross
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-surface-container-low/60">
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-primary tabular-nums whitespace-nowrap">
                    {emp.empCode}
                  </td>
                  <td className="px-gutter-md py-3">
                    <p className="font-title text-title-md text-on-surface">{emp.name}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">{emp.designation}</p>
                  </td>
                  <td className="px-gutter-md py-3">
                    <p className="font-body text-body-md text-on-surface">{emp.department}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">{emp.site}</p>
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                    {formatShortDate(emp.joinDate)}
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-md text-primary tabular-nums text-right whitespace-nowrap">
                    {formatINR(emp.monthlySalary)}
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        updateEmployeeStatus(emp.id, emp.status === 'Active' ? 'Inactive' : 'Active')
                      }
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm cursor-pointer ${
                        emp.status === 'Active'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {emp.status}
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-on-surface-variant">
                    No employees match the current search or site filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-emp-title"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 id="add-emp-title" className="font-headline text-headline-sm text-on-surface">
                Onboard Employee
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleAdd} className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Emp Code</span>
                  <input
                    type="text"
                    required
                    value={empCode}
                    onChange={(e) => setEmpCode(e.target.value)}
                    placeholder="SAC-0160"
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Join Date</span>
                  <input
                    type="date"
                    required
                    value={joinDate}
                    onChange={(e) => setJoinDate(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Full Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Siddharth Kulkarni"
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Designation</span>
                <input
                  type="text"
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="e.g., CNC Assembly Engineer"
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Department</span>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none cursor-pointer"
                  >
                    <option>Compressor Assembly</option>
                    <option>Field Service</option>
                    <option>Logistics</option>
                    <option>Quality Control</option>
                    <option>Pneumatic R&amp;D</option>
                    <option>Sales Engineering</option>
                    <option>Accounts &amp; Admin</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Site</span>
                  <select
                    value={site}
                    onChange={(e) => setSite(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none cursor-pointer"
                  >
                    <option>Pune Plant</option>
                    <option>Chakan Warehouse</option>
                    <option>Nashik Site B</option>
                    <option>Pune HQ</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Monthly Gross Salary (INR)</span>
                <input
                  type="number"
                  required
                  min={0}
                  max={10000000}
                  value={monthlySalary}
                  onChange={(e) => setMonthlySalary(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-mono-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-4 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
                >
                  Onboard Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
