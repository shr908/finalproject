import api from './axios'
import type { Invitation, Organization, User } from '@/types'

export const lookupOrg = (code: string) =>
  api.get<Organization>(`/organizations/lookup/${code}`).then((r) => r.data)

export const myOrg = () =>
  api.get<Organization>('/organizations/me').then((r) => r.data)

export const createOrg = (name: string, description?: string) =>
  api.post<Organization>('/organizations', { name, description }).then((r) => r.data)

export const joinOrg = (code: string) =>
  api.post<Organization>(`/organizations/join/${code}`).then((r) => r.data)

export const listMembers = () =>
  api.get<User[]>('/organizations/members').then((r) => r.data)

export const removeMember = (userId: number) =>
  api.delete<void>(`/organizations/members/${userId}`)

export const listInvitations = () =>
  api.get<Invitation[]>('/organizations/invitations').then((r) => r.data)

export const invite = (email: string) =>
  api.post<Invitation>('/organizations/invitations', { email }).then((r) => r.data)

export const revokeInvite = (id: number) =>
  api.delete<void>(`/organizations/invitations/${id}`)

export const lookupInvite = (token: string) =>
  api.get<Invitation>(`/organizations/invitations/token/${token}`).then((r) => r.data)

export const acceptInvite = (token: string) =>
  api.post<Invitation>(`/organizations/invitations/token/${token}/accept`).then((r) => r.data)
