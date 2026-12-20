export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token: string;
  user: User;
}

export interface Subject {
  _id: string;
  name: string;
  description?: string;
  color: string;
  userId: string;
}

export interface Task {
  _id: string;
  id?: string;
  title: string;
  subject?: Subject | string | null;
  priority: "low" | "medium" | "high";
  status: "pending" | "in-progress" | "completed";
  dueDate?: string | null;
  userId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface TasksResponse {
  success: boolean;
  count: number;
  pagination?: PaginationMeta;
  data: Task[];
}
