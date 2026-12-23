import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Building2, Database, FileDown, FolderLock, Plus, ShieldCheck } from 'lucide-react';
import * as XLSX from 'xlsx';
import { useHrms } from '../context/HrmsContext';
import { formatShortDate } from '../types/hrms';

export function DepartmentsView() {
  const { departments, addDepartment } = useHrms();
  const [name, setName] = useState('');
  const [site, setSite] = useState('Pune Plant');
  const [headName, setHeadName] = useState('');
  const [headcount, setHeadcount] = useState('8');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !headName.trim()) return;
    await addDepartment({
      name: name.trim(),
      site,
      headName: headName.trim(),
      headcount: Math.max(0, Number(headcount) || 0),
    });
    setName('');
    setHeadName('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
        {departments.map((dept) => (
          <article
            key={dept.id}
            className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">{dept.name}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{dept.site}</p>
              </div>
              <span className="w-9 h-9 rounded-full bg-secondary-container text-primary flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </span>
            </div>
            <div className="pt-gutter-sm border-t border-outline-variant/40 flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant">
                Head: <strong className="text-on-surface font-medium">{dept.headName}</strong>
              </span>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                {dept.headcount} staff
              </span>
            </div>
          </article>
        ))}
      </section>

      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)]">
        <h2 className="font-headline text-headline-sm text-on-surface mb-4">Add Department or Site</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm items-end">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">Department Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Maintenance"
              className="h-10 rounded border border-outline-variant px-3 font-body text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">Plant / Site</span>
            <select
              value={site}
              onChange={(e) => setSite(e.target.value)}
              className="h-10 rounded border border-outline-variant px-3 font-body text-body-sm cursor-pointer"
            >
              <option>Pune Plant</option>
              <option>Chakan Warehouse</option>
              <option>Nashik Site B</option>
              <option>Pune HQ</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">Department Head</span>
            <input
              type="text"
              required
              value={headName}
              onChange={(e) => setHeadName(e.target.value)}
              placeholder="Lead Name"
              className="h-10 rounded border border-outline-variant px-3 font-body text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">Headcount</span>
            <input
              type="number"
              min={0}
              value={headcount}
              onChange={(e) => setHeadcount(e.target.value)}
              className="h-10 rounded border border-outline-variant px-3 font-mono text-mono-sm"
            />
          </label>
          <button
            type="submit"
            className="h-10 inline-flex items-center justify-center gap-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Dept</span>
          </button>
        </form>
      </section>
    </div>
  );
}

export function DocumentsView() {
  const { documents, addDocument } = useHrms();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Safety Permit');
  const [empCode, setEmpCode] = useState('SAC-0104');
  const [empName, setEmpName] = useState('Vikram Deshmukh');
  const [expiryDate, setExpiryDate] = useState('2027-12-31');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addDocument({
      title: title.trim(),
      category,
      empCode,
      empName,
      expiryDate,
      status: 'Valid',
    });
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 flex items-center justify-between">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Compliance Document Vault
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Tracks safety permits, operator licenses, and certification expiries
            </p>
          </div>
          <span className="w-9 h-9 rounded-full bg-secondary-container text-primary flex items-center justify-center">
            <FolderLock className="w-4 h-4" />
          </span>
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant/60">
              <tr>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Document</th>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Category</th>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Assigned To</th>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Expiry</th>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {documents.map((docItem) => (
                <tr key={docItem.id} className="hover:bg-surface-container-low/60">
                  <td className="px-gutter-md py-3 font-title text-title-md text-on-surface">{docItem.title}</td>
                  <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface-variant">{docItem.category}</td>
                  <td className="px-gutter-md py-3">
                    <span className="font-body text-body-md text-on-surface">{docItem.empName}</span>
                    <span className="block font-mono text-mono-sm text-on-surface-variant">{docItem.empCode}</span>
                  </td>
                  <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                    {formatShortDate(docItem.expiryDate)}
                  </td>
                  <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                    <span
                      className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                        docItem.status === 'Valid'
                          ? 'bg-success-container text-on-success-container'
                          : docItem.status === 'Expiring Soon'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {docItem.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)]">
        <h2 className="font-headline text-headline-sm text-on-surface mb-4">Register New Document</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm items-end">
          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="font-label text-label-sm text-on-surface">Document Title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Confined Space Entry Permit"
              className="h-10 rounded border border-outline-variant px-3 font-body text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">Employee</span>
            <select
              value={empCode}
              onChange={(e) => {
                setEmpCode(e.target.value);
                const map: Record<string, string> = {
                  'SAC-0104': 'Vikram Deshmukh',
                  'SAC-0112': 'Ananya Sharma',
                  'SAC-0087': 'Sandeep Verma',
                  'SAC-0142': 'Priya Nair',
                };
                setEmpName(map[e.target.value] || 'Vikram Deshmukh');
              }}
              className="h-10 rounded border border-outline-variant px-3 font-body text-body-sm cursor-pointer"
            >
              <option value="SAC-0104">Vikram Deshmukh (SAC-0104)</option>
              <option value="SAC-0112">Ananya Sharma (SAC-0112)</option>
              <option value="SAC-0087">Sandeep Verma (SAC-0087)</option>
              <option value="SAC-0142">Priya Nair (SAC-0142)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface">Expiry Date</span>
            <input
              type="date"
              required
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="h-10 rounded border border-outline-variant px-3 font-body text-body-sm"
            />
          </label>
          <button
            type="submit"
            onClick={() => setCategory('Safety Permit')}
            className="h-10 inline-flex items-center justify-center gap-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Record</span>
          </button>
        </form>
      </section>
    </div>
  );
}

export function ReportsView() {
  const { departments, employees, attendance, leaves, showToast } = useHrms();

  const exportFullBundle = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(employees), 'Employees');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(attendance), 'Attendance');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(leaves), 'Leaves');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(departments), 'Departments');
    XLSX.writeFile(wb, 'SAI_AIR_COMPRESSOR_HRMS_Report_Dec2026.xlsx');
    showToast('Exported SAI_AIR_COMPRESSOR_HRMS_Report_Dec2026.xlsx', 'success');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-gutter-md">
        <header className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Department Headcount Distribution
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Live workforce allocation across Pune Plant, Chakan Warehouse, Nashik Site B &amp; HQ
            </p>
          </div>
          <button
            type="button"
            onClick={exportFullBundle}
            className="h-10 inline-flex items-center gap-2 px-4 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            <span>Export Full Workbook (.xlsx)</span>
          </button>
        </header>

        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departments} margin={{ top: 10, right: 16, left: -16, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1E2EC" vertical={false} />
              <XAxis
                dataKey="name"
                axisLine={{ stroke: '#C4C6D0' }}
                tickLine={false}
                tick={{ fill: '#44474F', fontSize: 11, fontFamily: 'Reddit Sans, sans-serif' }}
              />
              <YAxis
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
              <Bar dataKey="headcount" name="Employees" fill="#0F2A56" radius={[4, 4, 0, 0]} barSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

export function SettingsRbacView() {
  const { user, firestoreConnected, seedFirestoreStarterData, signInWithGoogle } = useHrms();
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedFirestoreStarterData();
    } finally {
      setSeeding(false);
    }
  };

  const matrix = [
    { module: 'Executive Dashboard & Analytics', superAdmin: 'Full', hr: 'Full', emp: 'Own Summary' },
    { module: 'Employee Directory & Salaries', superAdmin: 'Full', hr: 'Edit', emp: 'Self Only' },
    { module: 'Attendance Entry & Excel Import', superAdmin: 'Full', hr: 'Full', emp: 'Own Punch' },
    { module: 'Leave Requests & Approvals', superAdmin: 'Full', hr: 'Approve', emp: 'Apply / View' },
    { module: 'Monthly Payroll & Statutory PF/ESI', superAdmin: 'Approve / Lock', hr: 'Draft / Run', emp: 'Own Slips' },
    { module: 'Tasks, KPIs & Supervisor Remarks', superAdmin: 'Full', hr: 'Full', emp: 'Update Progress' },
    { module: 'RBAC Roles & Security Rules', superAdmin: 'Full', hr: 'Read', emp: 'No Access' },
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-full bg-secondary-container text-primary flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Cloud Firestore Sync &amp; Auth Status
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {user
                ? `Signed in as ${user.email} · ${firestoreConnected ? 'Connected to Firestore' : 'Offline'}`
                : 'Currently browsing in local preview mode. Sign in with Google to enable live Firestore persistence.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!user ? (
            <button
              type="button"
              onClick={() => signInWithGoogle('Super Admin')}
              className="h-10 px-4 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
            >
              Sign In with Google
            </button>
          ) : (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="h-10 px-4 rounded bg-accent text-on-accent font-label text-label-md hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {seeding ? 'Syncing…' : 'Sync Starter Records'}
            </button>
          )}
        </div>
      </section>

      <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
        <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Firestore RBAC Permission Matrix
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Enforced server-side via hardened Firestore security rules
            </p>
          </div>
        </header>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant/60">
              <tr>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Module</th>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Super Admin</th>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">HR Manager</th>
                <th className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">Employee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {matrix.map((row) => (
                <tr key={row.module} className="hover:bg-surface-container-low/60">
                  <td className="px-gutter-md py-3 font-title text-title-md text-on-surface">{row.module}</td>
                  <td className="px-gutter-md py-3 font-body text-body-sm text-success font-medium">{row.superAdmin}</td>
                  <td className="px-gutter-md py-3 font-body text-body-sm text-primary">{row.hr}</td>
                  <td className="px-gutter-md py-3 font-body text-body-sm text-on-surface-variant">{row.emp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
