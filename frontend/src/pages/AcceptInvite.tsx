import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { acceptInvite, lookupInvite } from '@/api/organizations'
import { useAuth } from '@/contexts/AuthContext'
import type { Invitation } from '@/types'

export default function AcceptInvite() {
  const { token } = useParams<{ token: string }>()
  const nav = useNavigate()
  const { refresh } = useAuth()
  const [inv, setInv] = useState<Invitation | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!token) return
    lookupInvite(token).then(setInv).catch(() => nav('/')).finally(() => setLoading(false))
  }, [token, nav])

  if (loading) return <div className="text-slate-500">Loading invitation…</div>
  if (!inv) return <div className="text-slate-500">Invitation not found</div>

  const onAccept = async () => {
    if (!token) return
    setBusy(true)
    try {
      await acceptInvite(token)
      await refresh()
      toast.success('Joined organization!')
      nav('/')
    } finally { setBusy(false) }
  }

  return (
    <div className="card p-8 max-w-md mx-auto text-center">
      <h1 className="text-2xl font-bold mb-2">You're invited</h1>
      <p className="text-slate-600 mb-1">
        <strong>{inv.invitedByName}</strong> invited <strong>{inv.email}</strong>
      </p>
      <p className="text-slate-600 mb-6">to join <strong>{inv.organizationName}</strong></p>
      <div className="text-xs text-slate-400 mb-4">Status: {inv.status}</div>
      <button onClick={onAccept} disabled={busy || inv.status !== 'PENDING'}
        className="btn-primary w-full">
        {busy ? 'Joining…' : inv.status === 'PENDING' ? 'Accept invitation' : 'No longer available'}
      </button>
    </div>
  )
}
