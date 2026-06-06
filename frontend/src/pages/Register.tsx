import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'

type Mode = 'join' | 'create' | 'none'

export default function Register() {
  const { user, signup } = useAuth()
  const nav = useNavigate()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<Mode>('create')
  const [orgName, setOrgName] = useState('')
  const [orgCode, setOrgCode] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await signup({
        firstName, lastName, email, password,
        organizationCode: mode === 'join' ? orgCode.toUpperCase() : undefined,
        organizationName: mode === 'create' ? orgName : undefined
      })
      toast.success('Account created!')
      nav('/')
    } catch {
      // toast handled in axios interceptor
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8">
      <div className="card p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Create account</h1>
        <p className="text-sm text-slate-500 mb-6">Start managing your team's work</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">First name</label>
              <input className="input" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div>
              <label className="label">Last name</label>
              <input className="input" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Password (min 8 chars)</label>
            <input className="input" type="password" required minLength={8}
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <div>
            <label className="label">Organization</label>
            <div className="flex gap-2 mb-3">
              <button type="button" onClick={() => setMode('create')}
                className={mode === 'create' ? 'btn-primary' : 'btn-secondary'}>
                Create new
              </button>
              <button type="button" onClick={() => setMode('join')}
                className={mode === 'join' ? 'btn-primary' : 'btn-secondary'}>
                Join with code
              </button>
              <button type="button" onClick={() => setMode('none')}
                className={mode === 'none' ? 'btn-primary' : 'btn-secondary'}>
                Skip for now
              </button>
            </div>
            {mode === 'create' && (
              <input className="input" placeholder="Organization name" required={mode === 'create'}
                value={orgName} onChange={(e) => setOrgName(e.target.value)} />
            )}
            {mode === 'join' && (
              <input className="input uppercase" placeholder="Organization code" required={mode === 'join'}
                value={orgCode} onChange={(e) => setOrgCode(e.target.value)} />
            )}
          </div>

          <button className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Creating…' : 'Create account'}
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-600 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
