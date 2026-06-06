import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  addComment, assignTask, deleteComment, deleteTask, getTask,
  listComments, updateProgress, updateTask
} from '@/api/tasks'
import { listMembers } from '@/api/organizations'
import { useAuth } from '@/contexts/AuthContext'
import type { Comment, Task, TaskPriority, TaskStatus, User } from '@/types'

const STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED']
const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>()
  const taskId = Number(id)
  const nav = useNavigate()
  const { user } = useAuth()
  const [task, setTask] = useState<Task | null>(null)
  const [members, setMembers] = useState<User[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => {
    getTask(taskId).then(setTask).catch(() => nav('/tasks'))
    listComments(taskId).then(setComments).catch(() => {})
  }

  useEffect(() => {
    load()
    listMembers().then(setMembers).catch(() => {})
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId])

  if (!task) return <div className="text-slate-500">Loading…</div>

  const onSave = async () => {
    setBusy(true)
    try {
      const t = await updateTask(task.id, {
        title: task.title, description: task.description ?? undefined,
        status: task.status, priority: task.priority,
        dueDate: task.dueDate, progress: task.progress,
        assigneeId: task.assigneeId
      })
      setTask(t)
      toast.success('Saved')
    } finally { setBusy(false) }
  }

  const onAssign = async (assigneeId: number) => {
    const t = await assignTask(task.id, assigneeId)
    setTask(t); toast.success('Assignee updated')
  }

  const onProgress = async (v: number) => {
    const t = await updateProgress(task.id, v)
    setTask(t)
  }

  const onAddComment = async (e: FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    const c = await addComment(task.id, comment.trim())
    setComments([...comments, c])
    setComment('')
  }

  const onDeleteComment = async (cid: number) => {
    await deleteComment(cid)
    setComments(comments.filter((c) => c.id !== cid))
  }

  const onDeleteTask = async () => {
    if (!confirm('Delete this task?')) return
    await deleteTask(task.id)
    toast.success('Deleted')
    nav('/tasks')
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="card p-5 space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" value={task.title}
              onChange={(e) => setTask({ ...task, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={6} value={task.description ?? ''}
              onChange={(e) => setTask({ ...task, description: e.target.value })} />
          </div>
          <div className="flex items-center justify-between">
            <button onClick={onSave} disabled={busy} className="btn-primary">
              {busy ? 'Saving…' : 'Save changes'}
            </button>
            <button onClick={onDeleteTask} className="btn-danger">Delete task</button>
          </div>
        </div>

        <div className="card">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-semibold">Comments ({comments.length})</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {comments.length === 0 && (
              <li className="px-5 py-4 text-sm text-slate-500">No comments yet</li>
            )}
            {comments.map((c) => (
              <li key={c.id} className="px-5 py-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="font-medium">{c.authorName}</div>
                  <div className="text-xs text-slate-500">
                    {new Date(c.createdAt).toLocaleString()}
                    {user?.id === c.authorId && (
                      <button onClick={() => onDeleteComment(c.id)}
                        className="ml-3 text-red-600 hover:underline">delete</button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-slate-700 whitespace-pre-wrap mt-1">{c.content}</p>
              </li>
            ))}
          </ul>
          <form onSubmit={onAddComment} className="p-5 border-t border-slate-100 space-y-2">
            <textarea className="input" rows={3} placeholder="Add a comment…"
              value={comment} onChange={(e) => setComment(e.target.value)} />
            <button className="btn-primary">Comment</button>
          </form>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="card p-5 space-y-4">
          <div>
            <label className="label">Status</label>
            <select className="input" value={task.status}
              onChange={(e) => setTask({ ...task, status: e.target.value as TaskStatus })}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input" value={task.priority}
              onChange={(e) => setTask({ ...task, priority: e.target.value as TaskPriority })}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Due date</label>
            <input type="date" className="input" value={task.dueDate ?? ''}
              onChange={(e) => setTask({ ...task, dueDate: e.target.value || null })} />
          </div>
          <div>
            <label className="label">Assignee</label>
            <select className="input" value={task.assigneeId ?? ''}
              onChange={(e) => {
                const v = e.target.value ? Number(e.target.value) : null
                if (v) onAssign(v)
                else setTask({ ...task, assigneeId: null })
              }}>
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.firstName} {m.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Progress: {task.progress}%</label>
            <input type="range" min={0} max={100} step={5} className="w-full"
              value={task.progress}
              onChange={(e) => setTask({ ...task, progress: Number(e.target.value) })}
              onMouseUp={(e) => onProgress(Number((e.target as HTMLInputElement).value))}
              onTouchEnd={(e) => onProgress(Number((e.target as HTMLInputElement).value))} />
          </div>
        </div>

        <div className="card p-5 text-sm text-slate-600 space-y-1">
          <div><span className="text-slate-400">Created by:</span> {task.creatorName}</div>
          <div><span className="text-slate-400">Created:</span> {new Date(task.createdAt).toLocaleString()}</div>
          <div><span className="text-slate-400">Updated:</span> {new Date(task.updatedAt).toLocaleString()}</div>
        </div>
      </aside>
    </div>
  )
}
