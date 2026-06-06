import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { myTasks, taskStats } from '@/api/tasks'
import type { Task } from '@/types'

const StatCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="card p-5">
    <div className={`text-3xl font-bold ${color}`}>{value}</div>
    <div className="text-sm text-slate-500 mt-1">{label}</div>
  </div>
)

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Record<string, number>>({})
  const [mine, setMine] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.organizationId) { setLoading(false); return }
    Promise.all([taskStats(), myTasks()])
      .then(([s, m]) => { setStats(s); setMine(m) })
      .finally(() => setLoading(false))
  }, [user?.organizationId])

  if (!user?.organizationId) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-xl font-bold mb-2">No organization yet</h2>
        <p className="text-slate-600 mb-6">Create one or join an existing organization to start managing tasks.</p>
        <Link to="/organization" className="btn-primary">Go to Organization</Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {user.firstName}</h1>
        <p className="text-slate-500">Here's what's happening in {user.organizationName}</p>
      </div>

      {loading ? <div className="text-slate-500">Loading…</div> : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard label="To do" value={stats.todo || 0} color="text-slate-700" />
            <StatCard label="In progress" value={stats.inProgress || 0} color="text-blue-600" />
            <StatCard label="In review" value={stats.inReview || 0} color="text-amber-600" />
            <StatCard label="Done" value={stats.done || 0} color="text-emerald-600" />
            <StatCard label="Cancelled" value={stats.cancelled || 0} color="text-red-500" />
          </div>

          <div className="card">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-semibold">My tasks</h2>
              <Link to="/tasks" className="text-sm text-brand-600 hover:underline">View all</Link>
            </div>
            <ul className="divide-y divide-slate-100">
              {mine.length === 0 && (
                <li className="px-5 py-6 text-center text-slate-500 text-sm">No tasks assigned to you</li>
              )}
              {mine.slice(0, 8).map((t) => (
                <li key={t.id} className="px-5 py-3 flex items-center justify-between">
                  <Link to={`/tasks/${t.id}`} className="font-medium hover:text-brand-600">{t.title}</Link>
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <span className="badge bg-slate-100 text-slate-700">{t.status.replace('_', ' ')}</span>
                    <span>{t.progress}%</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
