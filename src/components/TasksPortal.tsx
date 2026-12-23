import React, { useMemo, useState } from 'react';
import { Check, FileDown, Plus, X } from 'lucide-react';
import { useHrms } from '../context/HrmsContext';
import { PERFORMANCE_REPORTS_SEED } from '../data/seedData';
import { formatShortDate, TaskPriority } from '../types/hrms';

const ASSIGNEE_PRESETS = [
  { name: 'Vikram Deshmukh', code: 'SAC-0104', department: 'Assembly' },
  { name: 'Ananya Sharma', code: 'SAC-0112', department: 'Field Service' },
  { name: 'Sandeep Verma', code: 'SAC-0087', department: 'Warehouse' },
  { name: 'Priya Nair', code: 'SAC-0142', department: 'Quality Control' },
];

export function TasksPortal() {
  const { tasks, createTask, updateTaskProgress, updateTaskRemark, globalSearch, showToast } =
    useHrms();
  const [activeTab, setActiveTab] = useState<'board' | 'performance'>('board');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newAssigneeIdx, setNewAssigneeIdx] = useState(0);
  const [newDeadline, setNewDeadline] = useState('2026-12-30');
  const [newPriority, setNewPriority] = useState<TaskPriority>('Medium');

  const [remarkDrafts, setRemarkDrafts] = useState<Record<string, string>>({});

  const filteredTasks = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchQ =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.assigneeName.toLowerCase().includes(q) ||
        t.assigneeCode.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q);
      const matchPr = priorityFilter === 'all' || t.priority === priorityFilter;
      return matchQ && matchPr;
    });
  }, [tasks, globalSearch, priorityFilter]);

  const activeTaskCount = Math.max(18, 14 + tasks.filter((t) => t.status === 'Open').length);
  const highPriorityCount = Math.max(
    tasks.filter((t) => t.priority === 'High' && t.status === 'Open').length,
    tasks.filter((t) => t.priority === 'High').length + 3,
  );

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const assignee = ASSIGNEE_PRESETS[newAssigneeIdx] || ASSIGNEE_PRESETS[0];
    await createTask({
      title: newTitle,
      assigneeName: assignee.name,
      assigneeCode: assignee.code,
      department: assignee.department,
      deadline: newDeadline,
      priority: newPriority,
    });
    setNewTitle('');
    setModalOpen(false);
  };

  const handleExportReport = () => {
    const header = 'Employee,Code,Department,Tasks Completed,On-Time Rate,Supervisor Rating\n';
    const body = PERFORMANCE_REPORTS_SEED.map(
      (r) => `"${r.name}",${r.empCode},"${r.department}","${r.completed}",${r.onTime},"${r.rating}"`,
    ).join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Q4_Performance_Report_2026.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Q4_Performance_Report_2026.csv', 'success');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* KPI Summary Row */}
      <section aria-label="Task & Performance Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-title text-title-md text-on-surface-variant">Active Tasks</span>
          <p className="font-headline text-headline-lg text-primary tabular-nums">{activeTaskCount}</p>
          <span className="font-body text-body-sm text-on-surface-variant">Across 6 departments</span>
        </article>
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-title text-title-md text-on-surface-variant">High Priority</span>
          <p className="font-headline text-headline-lg text-error tabular-nums">{highPriorityCount}</p>
          <span className="font-body text-body-sm text-on-surface-variant">2 due within 48 hours</span>
        </article>
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-title text-title-md text-on-surface-variant">Completed (MTD)</span>
          <p className="font-headline text-headline-lg text-success tabular-nums">42</p>
          <span className="font-body text-body-sm text-on-surface-variant">91.3% on-time delivery</span>
        </article>
        <article className="bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-md shadow-[0_1px_3px_rgba(15,42,86,0.05)] flex flex-col gap-1">
          <span className="font-title text-title-md text-on-surface-variant">Avg KPI Rating</span>
          <p className="font-headline text-headline-lg text-accent tabular-nums">4.4 / 5</p>
          <span className="font-body text-body-sm text-on-surface-variant">Q4 supervisor evaluations</span>
        </article>
      </section>

      {/* View Switcher & Assign Action */}
      <section className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div
          className="inline-flex rounded bg-surface-container-low p-1 border border-outline-variant/60"
          role="tablist"
          aria-label="Task Views"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'board'}
            onClick={() => setActiveTab('board')}
            className={`px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap cursor-pointer ${
              activeTab === 'board'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Task Assignments
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'performance'}
            onClick={() => setActiveTab('performance')}
            className={`px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap cursor-pointer ${
              activeTab === 'performance'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-primary'
            }`}
          >
            Performance Reports
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            aria-label="Filter by priority"
            className="h-10 rounded border border-outline-variant bg-surface-container-lowest px-3 font-label text-label-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="h-10 whitespace-nowrap inline-flex items-center gap-2 px-4 rounded bg-accent text-on-accent font-label text-label-md hover:opacity-90 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Assign New Task</span>
          </button>
        </div>
      </section>

      {/* TAB 1: Task Assignments */}
      {activeTab === 'board' && (
        <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50">
            <h2 className="font-headline text-headline-sm text-on-surface">
              Assigned Tasks &amp; Supervisor Remarks
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Track deadlines, update completion progress, and record supervisor feedback
            </p>
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/60">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Task &amp; Assignee
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Priority
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Deadline
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Progress
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Supervisor Remarks
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {filteredTasks.map((task) => {
                  const prClass =
                    task.priority === 'High'
                      ? 'bg-error-container text-on-error-container'
                      : task.priority === 'Medium'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-secondary-container text-on-secondary-container';
                  const barColor =
                    task.progress === 100
                      ? 'bg-success'
                      : task.priority === 'High' && task.progress < 70
                        ? 'bg-accent'
                        : 'bg-primary';
                  const draftValue = remarkDrafts[task.id] ?? task.remark;

                  return (
                    <tr key={task.id} className="hover:bg-surface-container-low/60">
                      <td className="px-gutter-md py-3">
                        <p className="font-title text-title-md text-on-surface">{task.title}</p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {task.assigneeName} ({task.assigneeCode}) · {task.department}
                        </p>
                      </td>
                      <td className="px-gutter-md py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full font-label text-label-sm ${prClass}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3 font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                        {formatShortDate(task.deadline)}
                      </td>
                      <td className="px-gutter-md py-3 min-w-[170px]">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-surface-container-high overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                          <span
                            className={`font-mono text-mono-sm tabular-nums ${
                              task.progress === 100 ? 'text-success' : 'text-primary'
                            }`}
                          >
                            {task.progress}%
                          </span>
                          <button
                            type="button"
                            onClick={() => updateTaskProgress(task.id, Math.min(100, task.progress + 20))}
                            aria-label="Increase progress"
                            className="p-1 rounded bg-surface-container-low hover:bg-secondary-container text-primary cursor-pointer"
                          >
                            {task.progress === 100 ? (
                              <Check className="w-3.5 h-3.5 text-success" />
                            ) : (
                              <Plus className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-gutter-md py-3">
                        <input
                          type="text"
                          value={draftValue}
                          placeholder="Add supervisor remark..."
                          aria-label={`Supervisor remark for ${task.title}`}
                          onChange={(e) =>
                            setRemarkDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          onBlur={() => {
                            if (draftValue !== task.remark) {
                              void updateTaskRemark(task.id, draftValue);
                            }
                          }}
                          className="w-full min-w-[200px] rounded border border-outline-variant/70 bg-surface-container-lowest px-2.5 py-1 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                        />
                      </td>
                    </tr>
                  );
                })}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-gutter-md py-8 text-center font-body text-body-md text-on-surface-variant">
                      No tasks match your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 2: Performance Reports */}
      {activeTab === 'performance' && (
        <section className="bg-surface-container-lowest rounded-md border border-outline-variant/60 shadow-[0_1px_3px_rgba(15,42,86,0.05)] overflow-hidden">
          <header className="px-gutter-lg py-gutter-md border-b border-outline-variant/50 flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Employee Performance Reports — Q4 2026
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Aggregated task completion, deadline adherence, and supervisor KPI ratings
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportReport}
              className="h-10 px-3.5 rounded border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-secondary-container inline-flex items-center gap-2 cursor-pointer"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </header>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/60">
                <tr>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Employee
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Tasks Completed
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    On-Time Rate
                  </th>
                  <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-on-surface-variant">
                    Supervisor Rating
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {PERFORMANCE_REPORTS_SEED.map((rep) => (
                  <tr key={rep.empCode} className="hover:bg-surface-container-low/60">
                    <td className="px-gutter-md py-3">
                      <p className="font-title text-title-md text-on-surface">{rep.name}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        {rep.empCode} · {rep.department}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-md text-primary tabular-nums">
                      {rep.completed}
                    </td>
                    <td
                      className={`px-gutter-md py-3 font-mono text-mono-md tabular-nums ${
                        rep.tone === 'success' ? 'text-success' : 'text-primary'
                      }`}
                    >
                      {rep.onTime}
                    </td>
                    <td className="px-gutter-md py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full font-label text-label-sm tabular-nums ${
                          rep.tone === 'success'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {rep.rating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Assign Task Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="assign-modal-title"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md bg-surface-container-lowest rounded-md border border-outline-variant/60 p-gutter-lg shadow-xl flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between">
              <h2 id="assign-modal-title" className="font-headline text-headline-sm text-on-surface">
                Assign New Task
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
            <form onSubmit={handleCreateTask} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Task Title</span>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Inspect 50HP Motor Alignment"
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Assign To</span>
                <select
                  value={newAssigneeIdx}
                  onChange={(e) => setNewAssigneeIdx(Number(e.target.value))}
                  className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-md text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
                >
                  {ASSIGNEE_PRESETS.map((p, idx) => (
                    <option key={p.code} value={idx}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Deadline</span>
                  <input
                    type="date"
                    required
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Priority</span>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                    className="w-full rounded border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 cursor-pointer"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </label>
              </div>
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
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
