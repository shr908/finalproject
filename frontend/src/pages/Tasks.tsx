import { FormEvent, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { createTask, deleteTask, listTasks, TaskPayload } from '@/api/tasks'
import { listMembers } from '@/api/organizations'
import type { Task, TaskPriority, TaskStatus, User } from '@/types'

const STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED']
const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

const statusColors: Record<TaskStatus, string> = {
  TODO: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  IN_REVIEW: 'bg-amber-100 text-amber-700',
  DONE: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700'
}

const priorityColors: Record<TaskPriority, string> = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-orange-100 text-orange-700',
  URGENT: 'bg-red-100 text-red-700'
}

export default function Tasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [members, setMembers] = useState<User[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'ALL'>('ALL')

  const load = () => {
    setLoading(true)
    listTasks(0, 100)
      .then((p) => setTasks(p.content))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!user?.organizationId) { setLoading(false); return }
    load()
    listMembers().then(setMembers).catch(() => {})
  }, [user?.organizationId])

  if (!user?.organizationId) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-xl font-bold mb-2">No organization yet</h2>
        <Link to="/organization" className="btn-primary">Set up organization</Link>
      </div>
    )
  }

  const filtered = filterStatus === 'ALL'
    ? tasks
    : tasks.filter((t) => t.status === filterStatus)

  const onDelete = async (id: number) => {
    if (!confirm('Delete this task?')) return
    await deleteTask(id)
    toast.success('Task deleted')
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : '+ New task'}
        </button>
      </div>

      {showForm && (
        <NewTaskForm members={members} onCreated={() => { setShowForm(false); load() }} />
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => setFilterStatus('ALL')}
          className={filterStatus === 'ALL' ? 'btn-primary' : 'btn-secondary'}>All</button>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={filterStatus === s ? 'btn-primary' : 'btn-secondary'}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Title</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-left px-4 py-3 font-medium">Priority</th>
              <th className="text-left px-4 py-3 font-medium">Assignee</th>
              <th className="text-left px-4 py-3 font-medium">Due</th>
              <th className="text-left px-4 py-3 font-medium">Progress</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-500">Loading…</td></tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center text-slate-500">No tasks</td></tr>
            )}
            {filtered.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link to={`/tasks/${t.id}`} className="font-medium text-slate-900 hover:text-brand-600">
                    {t.title}
                  </Link>
                  {t.commentCount > 0 && (
                    <span className="ml-2 text-xs text-slate-400">{t.commentCount} comments</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${statusColors[t.status]}`}>{t.status.replace('_', ' ')}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${priorityColors[t.priority]}`}>{t.priority}</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{t.assigneeName || '—'}</td>
                <td className="px-4 py-3 text-slate-600">{t.dueDate || '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-slate-200 rounded">
                      <div className="h-2 bg-brand-600 rounded" style={{ width: `${t.progress}%` }} />
                    </div>
                    <span className="text-xs text-slate-500">{t.progress}%</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => onDelete(t.id)} className="text-red-600 text-xs hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function NewTaskForm({ members, onCreated }: { members: User[]; onCreated: () => void }) {
  const [payload, setPayload] = useState<TaskPayload>({
    title: '', description: '', status: 'TODO', priority: 'MEDIUM', progress: 0
  })
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await createTask({
        ...payload,
        assigneeId: payload.assigneeId ? Number(payload.assigneeId) : undefined,
        dueDate: payload.dueDate || undefined
      })
      toast.success('Task created')
      onCreated()
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <label className="label">Title</label>
        <input className="input" required value={payload.title}
          onChange={(e) => setPayload({ ...payload, title: e.target.value })} />
      </div>
      <div className="md:col-span-2">
        <label className="label">Description</label>
        <textarea className="input" rows={3} value={payload.description ?? ''}
          onChange={(e) => setPayload({ ...payload, description: e.target.value })} />
      </div>
      <div>
        <label className="label">Status</label>
        <select className="input" value={payload.status}
          onChange={(e) => setPayload({ ...payload, status: e.target.value as TaskStatus })}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Priority</label>
        <select className="input" value={payload.priority}
          onChange={(e) => setPayload({ ...payload, priority: e.target.value as TaskPriority })}>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Assignee</label>
        <select className="input" value={payload.assigneeId ?? ''}
          onChange={(e) => setPayload({ ...payload, assigneeId: e.target.value ? Number(e.target.value) : null })}>
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Due date</label>
        <input type="date" className="input" value={payload.dueDate ?? ''}
          onChange={(e) => setPayload({ ...payload, dueDate: e.target.value || null })} />
      </div>
      <div className="md:col-span-2">
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Create task'}</button>
      </div>
    </form>
  )
}
