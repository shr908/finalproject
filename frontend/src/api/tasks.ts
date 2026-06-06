import api from './axios'
import type { Comment, Page, Task, TaskPriority, TaskStatus } from '@/types'

export interface TaskPayload {
  title: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
  dueDate?: string | null
  assigneeId?: number | null
  progress?: number
}

export const listTasks = (page = 0, size = 50) =>
  api.get<Page<Task>>(`/tasks?page=${page}&size=${size}&sort=createdAt,desc`).then((r) => r.data)

export const myTasks = () => api.get<Task[]>('/tasks/mine').then((r) => r.data)

export const taskStats = () => api.get<Record<string, number>>('/tasks/stats').then((r) => r.data)

export const getTask = (id: number) => api.get<Task>(`/tasks/${id}`).then((r) => r.data)

export const createTask = (payload: TaskPayload) =>
  api.post<Task>('/tasks', payload).then((r) => r.data)

export const updateTask = (id: number, payload: TaskPayload) =>
  api.put<Task>(`/tasks/${id}`, payload).then((r) => r.data)

export const assignTask = (id: number, assigneeId: number) =>
  api.patch<Task>(`/tasks/${id}/assign/${assigneeId}`).then((r) => r.data)

export const updateProgress = (id: number, value: number) =>
  api.patch<Task>(`/tasks/${id}/progress?value=${value}`).then((r) => r.data)

export const deleteTask = (id: number) => api.delete<void>(`/tasks/${id}`)

export const listComments = (taskId: number) =>
  api.get<Comment[]>(`/tasks/${taskId}/comments`).then((r) => r.data)

export const addComment = (taskId: number, content: string) =>
  api.post<Comment>(`/tasks/${taskId}/comments`, { content }).then((r) => r.data)

export const deleteComment = (commentId: number) =>
  api.delete<void>(`/tasks/comments/${commentId}`)
