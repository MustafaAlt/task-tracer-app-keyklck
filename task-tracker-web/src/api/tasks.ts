// src/api/tasks.ts
import api from "./client";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  dueDate?: string | null;
  ownerUsername: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskReq {
  title: string;
  description?: string;
  status?: TaskStatus;
  dueDate?: string;                // "YYYY-MM-DD"
  assigneeUsername?: string;       // sadece ADMIN
}

export interface UpdateTaskReq {
  title?: string;
  description?: string;
  status?: TaskStatus;
  dueDate?: string | null;
  assigneeUsername?: string;       // sadece ADMIN
}

export const TasksApi = {
  list: (all = false) => api.get<Task[]>(`/api/tasks`, { params: { all } }).then(r => r.data),
  create: (body: CreateTaskReq) => api.post<Task>(`/api/tasks`, body).then(r => r.data),
  update: (id: number, body: UpdateTaskReq) => api.put<Task>(`/api/tasks/${id}`, body).then(r => r.data),
  remove: (id: number) => api.delete<void>(`/api/tasks/${id}`).then(r => r.data),
};
