'use client';
import StatusBadge from '@/components/badges/StatusBadge';
import { useSaveError } from '@/hooks/useSaveError';

import { useMemo, useState, useEffect } from 'react';
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Target, CheckCircle2, Circle, Loader2, XCircle, AlertCircle,
  ClipboardList, X, Calendar, PenLine, Trash2, Check,
  LayoutGrid, List,
} from 'lucide-react';

import TaskFormModal from '@/components/internal/modals/TaskFormModal';
import WeekStrip from '@/components/internal/proker/WeekStrip';
import ProkerDetailSection from '@/components/internal/proker/ProkerDetailSection';
import ProkerDetailModal from '@/components/internal/proker/ProkerDetailModal';
import ProkerFormModal from '@/components/internal/proker/ProkerFormModal';
import ConfirmDeleteModal from '@/components/shared/ConfirmDeleteModal';
import { allBidang, allJenisKegiatan, type ProkerDetail } from '@/data/internal/proker-data';
import { type TaskStatus } from '@/data/internal/task-types';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import { useApi, useMutate } from '@/lib/use-api';

type Tab = 'all' | 'mine';
type StatusFilter = 'all' | 'TODO' | 'IN_PROGRESS' | 'DONE';
type ScopeFilter = 'all' | 'mine';
type ProkerView = 'card' | 'list';

const statusBadge: Record<TaskStatus, { label: string; cls: string }> = {
  TODO: { label: 'TODO', cls: 'bg-neutral-100 text-neutral-700' },
  IN_PROGRESS: { label: 'IN PROGRESS', cls: 'bg-blue-100 text-blue-700' },
  DONE: { label: 'DONE', cls: 'bg-green-100 text-green-700' },
  REJECTED: { label: 'REJECTED', cls: 'bg-primary-soft text-primary' },
};

const statusOptions: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];

const jenisBadge: Record<string, string> = {
  'Pembinaan Anggota / Internal': 'bg-blue-100 text-blue-700',
  'Kegiatan Kolaborasi': 'bg-purple-100 text-purple-700',
  'Pengabdian Masyarakat / Eksternal': 'bg-green-100 text-green-700',
};

function StatusIcon({ status }: { status: TaskStatus }) {
  if (status === 'DONE') return <CheckCircle2 size={14} className="text-green-600" />;
  if (status === 'IN_PROGRESS') return <Loader2 size={14} className="text-blue-600" />;
  if (status === 'REJECTED') return <XCircle size={14} className="text-primary" />;
  return <Circle size={14} className="text-neutral-500" />;
}

function formatDue(daysOffset: number): { label: string; cls: string; isOverdue: boolean } {
  if (daysOffset < 0) return { label: `Overdue ${Math.abs(daysOffset)}d`, cls: 'text-primary font-semibold', isOverdue: true };
  if (daysOffset === 0) return { label: 'Hari ini', cls: 'text-yellow-700 font-semibold', isOverdue: false };
  if (daysOffset === 1) return { label: 'Besok', cls: 'text-yellow-700', isOverdue: false };
  return { label: `${daysOffset} hari lagi`, cls: 'text-neutral-500', isOverdue: false };
}

export default function ProkerPage() {
  const {user} = useAuth();
  const router = useRouter();
  const { isAdmin, isPengurusBidang } = useRole();

  function goToKader(name: string) {
    router.push(`/internal/kader`);
  }

  const [tab, setTab] = useState<Tab>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('mine');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [statusDropdownId, setStatusDropdownId] = useState<string | null>(null);
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [expandedProkerId, setExpandedProkerId] = useState<string | null>(null);
  const [filterBidang, setFilterBidang] = useState(isPengurusBidang && user.bidang ? user.bidang : 'Semua');
  const [filterJenis, setFilterJenis] = useState('Semua');

  // Proker CRUD - fetches from API
  const { data: apiData, refetch } = useApi<{ data: any[] }>('/api/proker');
  const { mutate } = useMutate();
  const [prokers, setProkers] = useState<any[]>([]);
  const [detailModalId, setDetailModalId] = useState<string | null>(null);
  const [formModalId, setFormModalId] = useState<string | null>(null);
  const [deleteModalId, setDeleteModalId] = useState<string | null>(null);
  const { saveError, setSaveError } = useSaveError();

  useEffect(() => {
    if (apiData?.data) setProkers(apiData.data);
  }, [apiData]);

  const detailProker = useMemo(() => prokers.find((p) => p.id === detailModalId) ?? null, [prokers, detailModalId]);
  const editProker = useMemo(() => prokers.find((p) => p.id === formModalId) ?? null, [prokers, formModalId]);

  async function handleSaveProker(data: Partial<ProkerDetail>, id?: string) {
    setSaveError(null);
    try {
      if (id) {
        await mutate(`/api/proker/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      } else {
        await mutate('/api/proker', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      }
      setFormModalId(null);
      refetch();
    } catch { setSaveError('Gagal menyimpan proker'); }
  }

  async function handleDeleteProker(id: string) {
    setSaveError(null);
    try {
      await mutate(`/api/proker/${id}`, { method: 'DELETE' });
      setDetailModalId(null);
      setDeleteModalId(null);
      refetch();
    } catch { setSaveError('Gagal menghapus proker'); }
  }

  async function handleCreateTask(dto: { prokerId: string; title: string; description: string; deadline: string; assignedTo?: string; status: string }) {
    setSaveError(null);
    try {
      await mutate('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dto) });
      refetch();
    } catch { setSaveError('Gagal membuat task'); }
  }

  async function handleUpdateStatus(taskId: string, newStatus: TaskStatus) {
    setSaveError(null);
    try {
      await mutate(`/api/tasks/${taskId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) });
      setStatusDropdownId(null);
      refetch();
    } catch { setSaveError('Gagal update status'); }
  }

  async function handleApprove(taskId: string) {
    setSaveError(null);
    try {
      await mutate(`/api/tasks/${taskId}/approve`, { method: 'PUT' });
      refetch();
    } catch { setSaveError('Gagal approve task'); }
  }

  async function handleReject(taskId: string) {
    setSaveError(null);
    try {
      await mutate(`/api/tasks/${taskId}/reject`, { method: 'PUT' });
      refetch();
    } catch { setSaveError('Gagal reject task'); }
  }

  // View toggle
  const [view, setView] = useState<ProkerView>('card');
  useEffect(() => {
    const saved = localStorage.getItem('alfath:proker-view') as ProkerView | null;
    if (saved === 'card' || saved === 'list') setView(saved);
  }, []);
  function setViewAndSave(v: ProkerView) { setView(v); localStorage.setItem('alfath:proker-view', v); }

  // Filtering logic
  const filteredProkers = useMemo(() => {
    return prokers.filter((p) => {
      const mBidang = filterBidang === 'Semua' || p.bidang === filterBidang;
      const mJenis = filterJenis === 'Semua' || p.jenisKegiatan === filterJenis;
      return mBidang && mJenis;
    });
  }, [filterBidang, filterJenis]);

  const allTasks = useMemo(() => {
    return prokers.flatMap((p) =>
      (p.tasks ?? []).map((t: any) => ({
        id: t.id,
        title: t.title,
        prokerTitle: p.title,
        status: t.status,
        daysOffset: t.deadline ? Math.round((new Date(t.deadline).getTime() - Date.now()) / (24 * 60 * 60 * 1000)) : 0,
        isMine: t.assignedToId === user?.id,
        assignedTo: t.assignedTo || t.assignedToId || '-',
        assignedToId: t.assignedToId,
      })),
    );
  }, [prokers, user?.id]);

  const filteredTasks = useMemo(() => {
    let tasks = allTasks;
    if (scopeFilter === 'mine') {
      tasks = tasks.filter((t) => t.isMine);
    } else if (isPengurusBidang && user.bidang) {
      const bidangProkerIds = new Set(
        prokers.filter((p) => p.bidang === user.bidang).map((p) => p.id),
      );
      tasks = tasks.filter((t) => bidangProkerIds.has(t.prokerTitle) || prokers.some((p) => p.id === t.prokerTitle && p.bidang === user.bidang));
    }
    if (statusFilter !== 'all') tasks = tasks.filter((t) => t.status === statusFilter);
    return tasks;
  }, [allTasks, scopeFilter, statusFilter, isPengurusBidang, user.bidang, prokers]);

  function handleSelectDay(_daysOffset: number) {
    setTab('mine');
    setStatusFilter('all');
  }

  const detailTask = useMemo(() => allTasks.find((t) => t.id === detailTaskId) ?? null, [allTasks, detailTaskId]);

  function shortJenis(jenis: string): string {
    if (jenis.includes('Pembinaan')) return 'Pembinaan';
    if (jenis.includes('Kolaborasi')) return 'Kolaborasi';
    if (jenis.includes('Pengabdian')) return 'Pengabdian';
    return jenis;
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight flex items-center gap-2">
            <Target className="text-primary" size={28} /> Proker & Task
          </h1>
          <p className="text-sm text-neutral-500">{user.bidang} - LDK ALFATH {user.faculty.shortName}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(isAdmin || isPengurusBidang) && (
            <button type="button" onClick={() => setFormModalId('__new__')}
              className="inline-flex items-center gap-1.5 bg-ink text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-charcoal transition-colors">
              <span className="text-base leading-none">+</span> Proker Baru
            </button>
          )}
          <button type="button" onClick={() => setIsTaskModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">
            <span className="text-base leading-none">+</span> Tambah Task
          </button>
        </div>
      </div>

      <WeekStrip onSelectDay={handleSelectDay} />

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-cream-100 overflow-hidden">
        <div className="px-5 py-3 border-b border-cream-100 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-2">
            {(['all', 'mine'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)}
                className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${tab === t ? 'bg-ink text-white' : 'bg-transparent text-neutral-600 hover:bg-cream-50'}`}>
                {t === 'all' ? 'Semua Proker' : 'Task Saya'}
              </button>
            ))}
          </div>
          {tab === 'all' && (
            <div className="flex items-center gap-2">
              <select value={filterBidang} onChange={(e) => setFilterBidang(e.target.value)}
                className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-2 py-1.5 text-ink focus:outline-none focus:border-primary">
                {allBidang.map((b) => <option key={b} value={b}>{b === 'Semua' ? 'Semua Bidang' : b}</option>)}
              </select>
              <select value={filterJenis} onChange={(e) => setFilterJenis(e.target.value)}
                className="text-xs bg-cream-50 border border-cream-200 rounded-lg px-2 py-1.5 text-ink focus:outline-none focus:border-primary">
                {allJenisKegiatan.map((j) => <option key={j} value={j}>{j === 'Semua' ? 'Semua Jenis' : shortJenis(j)}</option>)}
              </select>
              <div className="flex gap-0.5 bg-cream-100 rounded-lg p-0.5">
                <button type="button" onClick={() => setViewAndSave('card')} aria-pressed={view === 'card'}
                  className={`p-1.5 rounded transition-colors ${view === 'card' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500'}`}><LayoutGrid size={13} /></button>
                <button type="button" onClick={() => setViewAndSave('list')} aria-pressed={view === 'list'}
                  className={`p-1.5 rounded transition-colors ${view === 'list' ? 'bg-white shadow-sm text-primary' : 'text-neutral-500'}`}><List size={13} /></button>
              </div>
            </div>
          )}
        </div>

        {/* Tab: Semua Proker */}
        {tab === 'all' && (
          view === 'card' ? (
            <div className="px-5 py-4">
              {filteredProkers.length === 0 ? (
                <div className="text-center py-12">
                  <p className="font-semibold text-ink mb-1">Tidak ada proker dengan filter ini.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProkers.map((p) => {
                    return (
                      <article key={p.id}
                        onClick={() => setDetailModalId(p.id)}
                        className="border border-cream-200 rounded-lg p-4 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-ink mb-1.5 text-sm leading-snug">{p.title}</h3>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-cream-100 text-neutral-700">{p.bidang}</span>
                              <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${jenisBadge[p.jenisKegiatan] || 'bg-cream-100 text-neutral-700'}`}>{shortJenis(p.jenisKegiatan)}</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-[10px] text-neutral-500 mb-3">{p.startDate} - {p.endDate} / {p.dana}</p>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 bg-cream-100 rounded-full overflow-hidden flex-1">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${p.progress}%` }} />
                          </div>
                          <span className="text-[10px] font-semibold text-neutral-600">{p.progress}%</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-cream-100 bg-cream-50">
                    <th className="px-4 py-3 text-left font-bold text-neutral-500 uppercase tracking-wider">Proker</th>
                    <th className="px-4 py-3 text-left font-bold text-neutral-500 uppercase tracking-wider">Bidang</th>
                    <th className="px-4 py-3 text-left font-bold text-neutral-500 uppercase tracking-wider">Jenis</th>
                    <th className="px-4 py-3 text-left font-bold text-neutral-500 uppercase tracking-wider">Waktu</th>
                    <th className="px-4 py-3 text-left font-bold text-neutral-500 uppercase tracking-wider">PIC</th>
                    <th className="px-4 py-3 text-left font-bold text-neutral-500 uppercase tracking-wider">Dana</th>
                    <th className="px-4 py-3 text-left font-bold text-neutral-500 uppercase tracking-wider">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProkers.length === 0 ? (
                    <tr><td colSpan={7} className="px-4 py-12 text-center text-neutral-500">Tidak ada proker dengan filter ini.</td></tr>
                  ) : (
                    filteredProkers.map((p) => {
                      const isExpanded = expandedProkerId === p.id;
                      const prokerTasks = (p.tasks ?? []).map((t: any): { id: string; title: string; status: string; daysOffset: number } => ({
                        id: t.id, title: t.title, status: t.status,
                        daysOffset: t.deadline ? Math.round((new Date(t.deadline).getTime() - Date.now()) / (24 * 60 * 60 * 1000)) : 0,
                      }));
                      return (
                        <React.Fragment key={p.id}>
                          <tr onClick={() => setExpandedProkerId(isExpanded ? null : p.id)}
                            className="border-b border-cream-100 hover:bg-cream-50 transition-colors cursor-pointer">
                            <td className="px-4 py-3 font-semibold text-ink">{p.title}</td>
                            <td className="px-4 py-3 text-neutral-600">{p.bidang}</td>
                            <td className="px-4 py-3"><span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${jenisBadge[p.jenisKegiatan] || 'bg-cream-100 text-neutral-700'}`}>{shortJenis(p.jenisKegiatan)}</span></td>
                            <td className="px-4 py-3 text-neutral-600">{p.startDate}</td>
                            <td className="px-4 py-3 text-neutral-600">{p.pic || '-'}</td>
                            <td className="px-4 py-3 text-neutral-600">{p.dana}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 bg-cream-100 rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${p.progress}%` }} /></div>
                                <span className="text-neutral-600 font-semibold">{p.progress}%</span>
                              </div>
                            </td>
                          </tr>
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.tr
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                className="border-b border-cream-100"
                              >
                                <td colSpan={7} className="px-4 py-0 overflow-hidden">
                                  <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                                    className="py-4"
                                  >
                                    <ProkerDetailSection proker={p} />
                                    <div className="mt-4 pt-4 border-t border-cream-100">
                                      <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-2">Task ({prokerTasks.length})</h4>
                                      {prokerTasks.length === 0 ? (
                                        <p className="text-xs text-neutral-400 text-center py-2">Belum ada task.</p>
                                      ) : (
                                        <div className="space-y-1.5">
                                          {prokerTasks.map((task: any) => {
                                            const due = formatDue(task.daysOffset);
                                            return (
                                              <div key={task.id} className="flex items-center justify-between gap-2 px-2 py-1.5 rounded bg-white border border-cream-100 text-xs">
                                                <div className="flex items-center gap-2 min-w-0">
                                                  <StatusIcon status={task.status} />
                                                  <span className="truncate">{task.title}</span>
                                                  <span className="text-neutral-400">
                                                    <button type="button" onClick={(e) => { e.stopPropagation(); goToKader(task.assignedTo); }}
                                                      className="hover:text-primary hover:underline transition-colors">{task.assignedTo}</button>
                                                  </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                                  <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full ${(statusBadge as any)[task.status]?.cls}`}>{(statusBadge as any)[task.status]?.label}</span>
                                                  <span className={`text-[10px] ${due.cls}`}>{due.label}</span>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  </motion.div>
                                </td>
                              </motion.tr>
                            )}
                          </AnimatePresence>
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* Tab: Task Saya */}
        {tab === 'mine' && (
          <div>
            {/* Scope + Status Filter */}
            <div className="px-5 py-3 border-b border-cream-100 flex items-center gap-3 flex-wrap">
          {(isAdmin || isPengurusBidang) && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => setScopeFilter('all')}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${scopeFilter === 'all' ? 'bg-ink text-white' : 'bg-cream-100 text-neutral-600 hover:bg-cream-200'}`}>Semua Task</button>
                  <button type="button" onClick={() => setScopeFilter('mine')}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${scopeFilter === 'mine' ? 'bg-ink text-white' : 'bg-cream-100 text-neutral-600 hover:bg-cream-200'}`}>Task Saya Pribadi</button>
                </div>
              )}
              <span className="text-neutral-300">|</span>
              {(['all', 'TODO', 'IN_PROGRESS', 'DONE'] as const).map((s) => (
                <button key={s} type="button" onClick={() => setStatusFilter(s)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${statusFilter === s ? 'bg-primary text-white' : 'bg-cream-100 text-neutral-600 hover:bg-cream-200'}`}>
                  {s === 'all' ? 'Semua' : s === 'IN_PROGRESS' ? 'In Progress' : s}
                </button>
              ))}
            </div>

            {/* Task List */}
            <div className="px-5 py-4 space-y-3">
              {filteredTasks.length === 0 ? (
                <div className="text-center py-12">
                  <p className="font-semibold text-ink mb-1">{statusFilter === 'all' ? 'Tidak ada task.' : statusFilter === 'DONE' ? 'Belum ada task selesai.' : `Tidak ada task ${statusFilter === 'IN_PROGRESS' ? 'In Progress' : statusFilter}.`}</p>
                  <p className="text-sm text-neutral-500 mb-4">Klik "Tambah Task" untuk membuat task baru.</p>
                  <button type="button" onClick={() => setIsTaskModalOpen(true)}
                    className="inline-flex items-center gap-1.5 bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-primary-dark transition-colors">
                    <span className="text-base leading-none">+</span> Tambah Task
                  </button>
                </div>
              ) : (
                filteredTasks.map((task) => {
                  const due = formatDue(task.daysOffset);
                  const isDropdownOpen = statusDropdownId === task.id;
                  return (
                    <article key={task.id} className="border border-cream-200 rounded-lg p-4 hover:border-primary/40 transition-colors">
                      <div className="flex items-start justify-between gap-3 mb-2 flex-wrap">
                        <div className="flex items-start gap-2 flex-1 min-w-0">
                          <StatusIcon status={task.status} />
                          <div>
                            <h4 className="font-bold text-sm text-ink leading-tight">{task.title}</h4>
                            <p className="text-xs text-neutral-500 mt-0.5">
                              Proker: {task.prokerTitle}
                              {scopeFilter === 'all' && <span className="ml-2 text-neutral-400">
                                - <button type="button" onClick={() => goToKader(task.assignedTo)}
                                  className="hover:text-primary hover:underline transition-colors">{task.assignedTo}</button>
                              </span>}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${(statusBadge as any)[task.status]?.cls}`}>{(statusBadge as any)[task.status]?.label}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <p className={`text-xs ${due.cls} flex items-center gap-1`}>{due.isOverdue && <AlertCircle size={12} />}Due: {due.label}</p>
                        <div className="flex gap-2 relative">
                          {task.status !== 'DONE' && (
                            <>
                              <div className="relative">
                                <button type="button" onClick={() => setStatusDropdownId(isDropdownOpen ? null : task.id)}
                                  className="text-xs font-semibold text-primary hover:text-primary-dark transition-colors">Update Status</button>
                                <AnimatePresence>
                                  {isDropdownOpen && (
                                    <motion.div initial={{ opacity: 0, y: -4, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.95 }}
                                      transition={{ duration: 0.15 }}
                                      className="absolute bottom-full left-0 mb-1 w-40 bg-white rounded-lg shadow-lg border border-cream-200 overflow-hidden z-20">
                                      {statusOptions.map((s) => (
                                        <button key={s} type="button" onClick={() => handleUpdateStatus(task.id, s)}
                                          className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors text-left ${s === task.status ? 'bg-primary-soft text-primary font-bold' : 'text-ink hover:bg-cream-50'}`}>
                                          <span className={`w-1.5 h-1.5 rounded-full ${s === 'TODO' ? 'bg-neutral-400' : s === 'IN_PROGRESS' ? 'bg-blue-500' : 'bg-green-500'}`} />
                                          {s === 'IN_PROGRESS' ? 'In Progress' : s}
                                        </button>
                                      ))}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                              <span className="text-xs text-neutral-300">-</span>
                            </>
                          )}
                          <button type="button" onClick={() => setDetailTaskId(task.id)}
                            className="text-xs font-semibold text-neutral-600 hover:text-ink transition-colors">Lihat Detail</button>
                          {isAdmin && task.status !== 'DONE' && task.status !== 'REJECTED' && (
                            <>
                              <span className="text-xs text-neutral-300">-</span>
                              <button type="button" onClick={() => handleApprove(task.id)} className="text-xs font-semibold text-green-600 hover:text-green-800 flex items-center gap-0.5"><Check size={12} /> Approve</button>
                              <button type="button" onClick={() => handleReject(task.id)} className="text-xs font-semibold text-primary hover:text-primary-dark flex items-center gap-0.5"><XCircle size={12} /> Reject</button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      <TaskFormModal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} onSave={handleCreateTask} />

      {/* Detail Modal */}
      <AnimatePresence>
        {detailTask && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
              onClick={() => setDetailTaskId(null)} className="fixed inset-0 bg-ink/40 z-40" aria-hidden="true" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none" role="dialog" aria-modal="true">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md pointer-events-auto">
                <div className="px-5 py-4 border-b border-cream-100 flex items-center justify-between">
                  <h2 className="font-bold text-ink flex items-center gap-2"><ClipboardList size={16} className="text-primary" /> Detail Task</h2>
                  <button type="button" onClick={() => setDetailTaskId(null)} aria-label="Tutup"
                    className="w-8 h-8 flex items-center justify-center text-neutral-500 hover:bg-cream-50 rounded-lg transition-colors"><X size={16} /></button>
                </div>
                <div className="px-5 py-5 space-y-4">
                  <h3 className="text-lg font-bold text-ink">{detailTask.title}</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-cream-50 rounded-lg p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Status</p>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${(statusBadge as any)[detailTask.status]?.cls}`}><StatusIcon status={detailTask.status} />{(statusBadge as any)[detailTask.status]?.label}</span>
                    </div>
                    <div className="bg-cream-50 rounded-lg p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Due Date</p>
                      <p className={`text-xs font-semibold flex items-center gap-1 ${formatDue(detailTask.daysOffset).cls}`}><Calendar size={12} />{formatDue(detailTask.daysOffset).label}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Proker</p>
                    <p className="text-sm text-ink font-medium">{detailTask.prokerTitle}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-0.5">Assignee</p>
                    <button type="button" onClick={() => goToKader(detailTask.assignedTo)}
                      className="text-sm text-ink font-medium hover:text-primary hover:underline transition-colors">{detailTask.assignedTo}</button>
                  </div>
                </div>
                <div className="px-5 py-4 border-t border-cream-100 flex items-center justify-end gap-2">
                  <button type="button" onClick={() => setDetailTaskId(null)}
                    className="text-sm font-semibold text-neutral-600 hover:text-ink px-4 py-2.5 rounded-lg transition-colors">Tutup</button>
                </div>
              </div>
            </motion.div>
          </>
        )}a
      </AnimatePresence>

      {/* Proker Detail Modal */}
      <ProkerDetailModal isOpen={!!detailProker} onClose={() => setDetailModalId(null)} proker={detailProker}
        onEdit={(p) => { setDetailModalId(null); setFormModalId(p.id); }}
        onDelete={(p) => { setDetailModalId(null); setDeleteModalId(p.id); }}
        onAddTask={() => { setDetailModalId(null); setIsTaskModalOpen(true); }} />

      {/* Proker Form Modal (Add/Edit) */}
      <ProkerFormModal isOpen={formModalId !== null} onClose={() => setFormModalId(null)}
        onSave={handleSaveProker} editProker={editProker} />

      {/* Confirm Delete */}
      <ConfirmDeleteModal isOpen={!!deleteModalId} onClose={() => setDeleteModalId(null)}
        onConfirm={() => deleteModalId && handleDeleteProker(deleteModalId)}
        title="Hapus Proker" message="Apakah Anda yakin ingin menghapus proker ini? Seluruh data terkait akan hilang." />
    </div>
  );
}
