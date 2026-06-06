import { FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import {
  createOrg, invite, joinOrg, listInvitations, listMembers,
  myOrg, removeMember, revokeInvite
} from '@/api/organizations'
import type { Invitation, Organization, User } from '@/types'

export default function OrganizationPage() {
  const { user, refresh } = useAuth()
  const [org, setOrg] = useState<Organization | null>(null)
  const [members, setMembers] = useState<User[]>([])
  const [invites, setInvites] = useState<Invitation[]>([])
  const [loading, setLoading] = useState(true)

  // create / join forms
  const [createName, setCreateName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')

  const load = () => {
    if (!user?.organizationId) { setLoading(false); return }
    Promise.all([myOrg(), listMembers(), listInvitations()])
      .then(([o, m, i]) => { setOrg(o); setMembers(m); setInvites(i) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.organizationId])

  if (!user) return null

  if (!user.organizationId) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-1">Create organization</h2>
          <p className="text-sm text-slate-500 mb-4">Set up a workspace for your team</p>
          <form onSubmit={async (e: FormEvent) => {
            e.preventDefault()
            await createOrg(createName)
            toast.success('Organization created')
            await refresh()
          }} className="space-y-3">
            <input className="input" placeholder="Organization name" required
              value={createName} onChange={(e) => setCreateName(e.target.value)} />
            <button className="btn-primary w-full">Create</button>
          </form>
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold mb-1">Join organization</h2>
          <p className="text-sm text-slate-500 mb-4">Enter the code your admin shared with you</p>
          <form onSubmit={async (e: FormEvent) => {
            e.preventDefault()
            await joinOrg(joinCode.toUpperCase())
            toast.success('Joined organization')
            await refresh()
          }} className="space-y-3">
            <input className="input uppercase" placeholder="ORG CODE" required
              value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
            <button className="btn-primary w-full">Join</button>
          </form>
        </div>
      </div>
    )
  }

  if (loading) return <div className="text-slate-500">Loading…</div>

  const isOwner = user.roles.includes('ROLE_ORG_OWNER')

  return (
    <div className="space-y-6">
      <div className="card p-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{org?.name}</h1>
          <p className="text-slate-500 text-sm mt-1">Owner: {org?.ownerName || '—'}</p>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase text-slate-400">Organization code</div>
          <div className="text-2xl font-mono font-bold tracking-wider text-brand-700">{org?.code}</div>
          <button
            onClick={() => { navigator.clipboard.writeText(org?.code || ''); toast.success('Copied') }}
            className="text-xs text-brand-600 hover:underline mt-1"
          >Copy</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold">Members ({members.length})</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {members.map((m) => (
              <li key={m.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium">{m.firstName} {m.lastName}</div>
                  <div className="text-xs text-slate-500">{m.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  {m.roles.includes('ROLE_ORG_OWNER') && (
                    <span className="badge bg-amber-100 text-amber-700">Owner</span>
                  )}
                  {isOwner && m.id !== user.id && (
                    <button onClick={async () => {
                      if (!confirm(`Remove ${m.email}?`)) return
                      await removeMember(m.id); toast.success('Removed'); load()
                    }} className="text-xs text-red-600 hover:underline">Remove</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-semibold">Invitations</h2>
          </div>
          <form onSubmit={async (e: FormEvent) => {
            e.preventDefault()
            await invite(inviteEmail)
            setInviteEmail(''); toast.success('Invitation sent')
            load()
          }} className="px-5 py-4 flex gap-2 border-b border-slate-100">
            <input className="input" type="email" required placeholder="teammate@company.com"
              value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
            <button className="btn-primary">Invite</button>
          </form>
          <ul className="divide-y divide-slate-100">
            {invites.length === 0 && (
              <li className="px-5 py-4 text-sm text-slate-500">No invitations yet</li>
            )}
            {invites.map((i) => (
              <li key={i.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm">{i.email}</div>
                  <div className="text-xs text-slate-500">
                    {i.status} · invited by {i.invitedByName}
                  </div>
                  {i.status === 'PENDING' && (
                    <button
                      onClick={() => { navigator.clipboard.writeText(i.inviteLink); toast.success('Link copied') }}
                      className="text-xs text-brand-600 hover:underline mt-1"
                    >Copy invite link</button>
                  )}
                </div>
                {i.status === 'PENDING' && (
                  <button onClick={async () => { await revokeInvite(i.id); load() }}
                    className="text-xs text-red-600 hover:underline">Revoke</button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
