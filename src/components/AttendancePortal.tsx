import React, { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, FileDown, FileSpreadsheet, Upload } from 'lucide-react';
import { useHrms } from '../context/HrmsContext';
import { MONTHLY_CALENDAR_DEC_2026 } from '../data/seedData';
import { ALL_ATTENDANCE_STATUSES, AttendanceStatus, EMP_CODE_REGEX } from '../types/hrms';

type AttTab = 'daily' | 'calendar' | 'import';

interface ParsedImportRow {
  rowNum: number;
  empCode: string;
  empName: string;
  department: string;
  site: string;
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
  overtimeHours: number;
  valid: boolean;
  message: string;
}

const DEFAULT_PARSED_SAMPLE: ParsedImportRow[] = [
  {
    rowNum: 1,
    empCode: 'SAC-0104',
    empName: 'Vikram Deshmukh',
    department: 'Compressor Assembly',
    site: 'Pune Plant',
    status: 'Present',
    checkIn: '08:56',
    checkOut: '18:10',
    overtimeHours: 0.5,
    valid: true,
    message: 'Valid',
  },
  {
    rowNum: 2,
    empCode: 'SAC-0112',
    empName: 'Ananya Sharma',
    department: 'Field Service',
    site: 'Nashik Site B',
    status: 'Work From Site',
    checkIn: '09:05',
    checkOut: '19:30',
    overtimeHours: 1.5,
    valid: true,
    message: 'Valid',
  },
  {
    rowNum: 47,
    empCode: 'SAC-9999',
    empName: 'Unknown',
    department: '—',
    site: '—',
    status: 'Present',
    checkIn: '09:00',
    checkOut: '18:00',
    overtimeHours: 0,
    valid: false,
    message: 'Error: Employee ID not found',
  },
];

function badgeClassForStatus(status: AttendanceStatus): string {
  switch (status) {
    case 'Present':
      return 'bg-success-container text-on-success-container';
    case 'Work From Site':
      return 'bg-secondary-container text-on-secondary-container';
    case 'Late Coming':
    case 'Early Going':
    case 'Half Day':
      return 'bg-warning-container text-on-warning-container';
    case 'Paid Leave':
    case 'Holiday':
      return 'bg-accent-container text-on-accent-container';
    case 'Absent':
      return 'bg-error-container text-on-error-container';
    default:
      return 'bg-surface-container text-on-surface-variant';
  }
}

export function AttendancePortal() {
  const { attendance, updateAttendanceStatus, importAttendanceRows, employees, globalSearch, showToast } =
    useHrms();
  const [activeTab, setActiveTab] = useState<AttTab>('daily');
  const [selectedDate, setSelectedDate] = useState('2026-12-23');
  const [statusFilter, setStatusFilter] = useState<'all' | AttendanceStatus>('all');
  const [loadedFileName, setLoadedFileName] = useState('Biometric_Log_23Dec2026.xlsx');
  const [parsedRows, setParsedRows] = useState<ParsedImportRow[]>(DEFAULT_PARSED_SAMPLE);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredAttendance = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return attendance.filter((rec) => {
      const matchQ =
        !q ||
        rec.empCode.toLowerCase().includes(q) ||
        rec.empName.toLowerCase().includes(q) ||
        rec.site.toLowerCase().includes(q) ||
        rec.department.toLowerCase().includes(q);
      const matchSt = statusFilter === 'all' || rec.status === statusFilter;
      return matchQ && matchSt;
    });
  }, [attendance, globalSearch, statusFilter]);

  const validImportRows = useMemo(() => parsedRows.filter((r) => r.valid), [parsedRows]);
  const invalidCount = parsedRows.length - validImportRows.length;

  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([
      {
        EmpCode: 'SAC-0104',
        EmpName: 'Vikram Deshmukh',
        Department: 'Compressor Assembly',
        Site: 'Pune Plant',
        Date: selectedDate,
        Status: 'Present',
        CheckIn: '08:56',
        CheckOut: '18:10',
        OvertimeHours: 0.5,
      },
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'AttendanceTemplate');
    XLSX.writeFile(wb, 'Attendance_Template_Dec2026.xlsx');
    showToast('Downloaded Attendance_Template_Dec2026.xlsx', 'success');
  };

  const handleExportExcel = () => {
    const data = filteredAttendance.map((r) => ({
      EmpCode: r.empCode,
      EmpName: r.empName,
      Department: r.department,
      Site: r.site,
      Date: r.date,
      Status: r.status,
      CheckIn: r.checkIn,
      CheckOut: r.checkOut,
      OvertimeHours: r.overtimeHours,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
    XLSX.writeFile(wb, 'Monthly_Attendance_Summary_Dec2026.xlsx');
    showToast('Exported Monthly_Attendance_Summary_Dec2026.xlsx', 'success');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
      const empCodes = new Set(employees.map((emp) => emp.empCode));

      const nextRows: ParsedImportRow[] = raw.slice(0, 100).map((r, i) => {
        const empCode = String(r.EmpCode || r.empCode || '').trim().toUpperCase();
        const empName = String(r.EmpName || r.empName || 'Employee').trim();
        const department = String(r.Department || r.department || 'Pune Plant').trim();
        const site = String(r.Site || r.site || 'Pune Plant').trim();
        const statusCandidate = String(r.Status || r.status || 'Present').trim() as AttendanceStatus;
        const statusValid = ALL_ATTENDANCE_STATUSES.includes(statusCandidate);
        const codeValid = EMP_CODE_REGEX.test(empCode) && (empCodes.size === 0 || empCodes.has(empCode));
        const checkIn = String(r.CheckIn || r.checkIn || '09:00').trim();
        const checkOut = String(r.CheckOut || r.checkOut || '18:00').trim();
        const overtimeHours = Number(r.OvertimeHours || r.overtimeHours || 0) || 0;

        let valid = true;
        let message = 'Valid';
        if (!EMP_CODE_REGEX.test(empCode)) {
          valid = false;
          message = 'Error: Invalid ID format (expected SAC-XXXX)';
        } else if (!codeValid) {
          valid = false;
          message = 'Error: Employee ID not found';
        } else if (!statusValid) {
          valid = false;
          message = `Error: Unsupported status "${statusCandidate}"`;
        }

        return {
          rowNum: i + 1,
          empCode: empCode || 'EMPTY',
          empName,
          department,
          site,
          status: statusValid ? statusCandidate : 'Present',
          checkIn,
          checkOut,
          overtimeHours: Math.max(0, Math.min(24, overtimeHours)),
          valid,
          message,
        };
      });

      setLoadedFileName(file.name);
      setParsedRows(nextRows.length > 0 ? nextRows : DEFAULT_PARSED_SAMPLE);
      setActiveTab('import');
      showToast(`Parsed ${nextRows.length} rows from ${file.name}`, 'info');
    } catch {
      showToast('Unable to parse Excel file. Please use the template.', 'error');
    }
    e.target.value = '';
  };

  const handleCommitImport = async () => {
    if (validImportRows.length === 0) return;
    await importAttendanceRows(
      validImportRows.map((r) => ({
        empCode: r.empCode,
        empName: r.empName,
        department: r.department,
        site: r.site,
        date: selectedDate,
        status: r.status,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        overtimeHours: r.overtimeHours,
      })),
    );
    setActiveTab('daily');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Hidden Excel File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Action Bar & Tabs */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div
          className="inline-flex rounded bg-surface-container-low p-1 border border-outline-variant/60 overflow-x-auto max-w-full"
          role="tablist"
          aria-label="Attendance Views"
        >
          {(
            [
              { id: 'daily', label: 'Daily Entry & Log' },
              { id: 'calendar', label: 'Monthly Calendar' },
              { id: 'import', label: 'Excel Import & Validation' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="h-10 whitespace-nowrap inline-flex items-center gap-2 px-3.5 rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-secondary-container cursor-pointer"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Template (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="h-10 whitespace-nowrap inline-flex items-center gap-2 px-3.5 rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-secondary-container cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export Excel</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('import');
              fileInputRef.current?.click();
            }}
            className="h-10 whitespace-nowrap inline-flex items-center gap-2 px-3.5 rounded bg-accent text-on-accent font-label text-label-md hover:opacity-90 cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Import Biometric</span>
          </button>
        </div>
      </section>

      {/* Summary Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-md items-stretch">
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-label text-label-md text-on-surface-variant">Present (Plant)</span>
          <span className="font-headline text-headline-md text-success tabular-nums">66</span>
          <span className="font-body text-body-sm text-on-surface-variant">On-time biometric punch</span>
        </article>
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-label text-label-md text-on-surface-variant">Work From Site</span>
          <span className="font-headline text-headline-md text-accent tabular-nums">12</span>
          <span className="font-body text-body-sm text-on-surface-variant">3 active client sites</span>
        </article>
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-label text-label-md text-on-surface-variant">Late Coming</span>
          <span className="font-headline text-headline-md text-warning tabular-nums">5</span>
          <span className="font-body text-body-sm text-on-surface-variant">After 09:15 AM grace</span>
        </article>
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-label text-label-md text-on-surface-variant">Absent / Unpaid</span>
          <span className="font-headline text-headline-md text-error tabular-nums">4</span>
          <span className="font-body text-body-sm text-on-surface-variant">2 Half Day · 7 Paid Leave</span>
        </article>
        <article className="col-span-2 sm:col-span-1 bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-label text-label-md text-on-surface-variant">Overtime (MTD)</span>
          <span className="font-headline text-headline-md text-primary tabular-nums">142.5 hrs</span>
          <span className="font-body text-body-sm text-on-surface-variant">Synced to Payroll Run</span>
        </article>
      </section>

      {/* TAB 1: Daily Entry */}
      {activeTab === 'daily' && (
        <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Daily Attendance Register &amp; Manual Correction
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Supports all 9 statuses including Work From Site, Late Coming, Early Going, Weekly Off, and Holiday
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Select date"
                className="rounded border border-outline-variant bg-surface-container-low px-3 py-1.5 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | AttendanceStatus)}
                aria-label="Filter by status"
                className="rounded border border-outline-variant bg-surface-container-low px-3 py-1.5 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
              >
                <option value="all">All Statuses (9)</option>
                {ALL_ATTENDANCE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/60">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Emp ID
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Employee &amp; Location
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Status
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Check In / Out
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Overtime
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant text-right">
                    Correction
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {filteredAttendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-surface-container-low/60">
                    <td className="px-gutter-md py-3 font-mono text-mono-md text-primary tabular-nums whitespace-nowrap">
                      {rec.empCode}
                    </td>
                    <td className="px-gutter-md py-3">
                      <p className="font-title text-title-md text-on-surface">{rec.empName}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {rec.department} · {rec.site}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${badgeClassForStatus(
                          rec.status,
                        )}`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                      {rec.checkIn} – {rec.checkOut}
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                      {rec.overtimeHours.toFixed(1)} hrs
                    </td>
                    <td className="px-gutter-md py-3 text-right">
                      <select
                        aria-label={`Correct status for ${rec.empName}`}
                        value={rec.status}
                        onChange={(e) => updateAttendanceStatus(rec.id, e.target.value as AttendanceStatus)}
                        className="rounded border border-outline-variant bg-surface-container-lowest px-2 py-1 font-label text-label-sm text-on-surface cursor-pointer"
                      >
                        {ALL_ATTENDANCE_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredAttendance.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-gutter-md py-8 text-center font-body text-body-md text-on-surface-variant">
                      No attendance records match the current search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: Monthly Calendar */}
      {activeTab === 'calendar' && (
        <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Monthly Attendance Calendar — Dec 2026
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Employee-wise monthly summary: Vikram Deshmukh (SAC-0104) · 21 Present, 1 Site, 1 Late, 3 Weekly Off
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-label text-label-sm">
              <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container">P = Present</span>
              <span className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container">WFS = Site</span>
              <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container">LC = Late</span>
              <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">WO = Weekly Off</span>
              <span className="px-2 py-0.5 rounded bg-accent-container text-on-accent-container">H = Holiday</span>
            </div>
          </header>

          <div className="grid grid-cols-7 gap-2 text-center">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} className="py-2 font-label text-label-sm text-on-surface-variant">
                {d}
              </div>
            ))}

            {MONTHLY_CALENDAR_DEC_2026.map((cell, idx) => {
              let style = 'border-outline-variant/40 bg-surface-container-low text-on-surface-variant';
              if (cell.code === '') style = 'border-transparent bg-surface-container-low/50 text-on-surface-variant/40';
              if (cell.code === 'P') style = 'border-outline-variant/40 bg-success-container/40 text-on-success-container';
              if (cell.code === 'WFS') style = 'border-outline-variant/40 bg-secondary-container/70 text-on-secondary-container';
              if (cell.code === 'LC') style = 'border-outline-variant/40 bg-warning-container/60 text-on-warning-container';
              if (cell.code === 'WO') style = 'border-outline-variant/40 bg-surface-container text-on-surface-variant';
              if (cell.code === 'H') style = 'border-outline-variant/40 bg-accent-container/60 text-on-accent-container';

              return (
                <div
                  key={`${cell.day}-${idx}`}
                  className={`p-2 rounded border flex flex-col items-center gap-1 ${style} ${
                    cell.today ? 'border-2 border-accent' : ''
                  }`}
                >
                  <span className="font-mono text-mono-sm">{cell.day}</span>
                  {cell.code && <span className="font-label text-label-sm">{cell.code}</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: Excel Import */}
      {activeTab === 'import' && (
        <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Excel Attendance Import &amp; Validation
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Validate Employee IDs, date formats, and shift punch times before writing to Firestore
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 px-3.5 rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-secondary-container cursor-pointer"
              >
                Choose File
              </button>
              <button
                type="button"
                onClick={handleCommitImport}
                className="h-10 px-4 rounded bg-primary text-on-primary font-label text-label-md hover:bg-secondary cursor-pointer"
              >
                Commit Valid Rows ({validImportRows.length})
              </button>
            </div>
          </header>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="rounded-md border-2 border-dashed border-outline-variant bg-surface-container-low p-gutter-lg text-center flex flex-col items-center gap-2 cursor-pointer hover:border-accent"
          >
            <FileSpreadsheet className="w-8 h-8 text-primary" aria-hidden="true" />
            <p className="font-title text-title-md text-on-surface">Loaded: {loadedFileName}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              {parsedRows.length} rows parsed · {validImportRows.length} valid · {invalidCount} validation error
              {invalidCount === 1 ? '' : 's'} detected
            </p>
          </div>

          <div className="w-full overflow-x-auto border border-outline-variant/60 rounded">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/60">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-label text-label-sm text-on-surface-variant">
                    Row
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-label-sm text-on-surface-variant">
                    Emp ID
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-label-sm text-on-surface-variant">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-label-sm text-on-surface-variant">
                    Validation Result
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {parsedRows.map((row) => (
                  <tr key={row.rowNum} className={row.valid ? '' : 'bg-error-container/25'}>
                    <td className="px-4 py-2.5 font-mono text-mono-sm tabular-nums">
                      {String(row.rowNum).padStart(2, '0')}
                    </td>
                    <td
                      className={`px-4 py-2.5 font-mono text-mono-sm ${
                        row.valid ? 'text-primary' : 'text-error'
                      }`}
                    >
                      {row.empCode}
                    </td>
                    <td className="px-4 py-2.5 font-body text-body-sm">
                      {row.status} ({row.checkIn} – {row.checkOut})
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                          row.valid
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-error-container text-on-error-container'
                        }`}
                      >
                        {row.message}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
