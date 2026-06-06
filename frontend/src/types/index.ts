export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  emailVerified: boolean
  organizationId: number | null
  organizationName: string | null
  organizationCode: string | null
  roles: string[]
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  user: User
}

export interface Organization {
  id: number
  name: string
  code: string
  description: string | null
  ownerId: number | null
  ownerName: string | null
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'CANCELLED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  progress: number
  organizationId: number
  assigneeId: number | null
  assigneeName: string | null
  creatorId: number
  creatorName: string
  createdAt: string
  updatedAt: string
  commentCount: number
}

export interface Comment {
  id: number
  content: string
  taskId: number
  authorId: number
  authorName: string
  createdAt: string
  updatedAt: string
}

export interface Invitation {
  id: number
  email: string
  token: string
  status: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED'
  expiresAt: string
  createdAt: string
  invitedByName: string
  organizationName: string
  inviteLink: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
