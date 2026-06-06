import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { ReactNode } from 'react'

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const nav = useNavigate()

  const navItem = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${
      isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'
    }`

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button onClick={() => nav('/')} className="font-bold text-brand-700">
              TaskManager
            </button>
            <nav className="flex items-center gap-1">
              <NavLink to="/" end className={navItem}>Dashboard</NavLink>
              <NavLink to="/tasks" className={navItem}>Tasks</NavLink>
              <NavLink to="/organization" className={navItem}>Organization</NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-sm">
              <div className="font-medium">{user?.firstName} {user?.lastName}</div>
              <div className="text-xs text-slate-500">{user?.organizationName ?? 'No org'}</div>
            </div>
            <button onClick={logout} className="btn-secondary">Logout</button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
