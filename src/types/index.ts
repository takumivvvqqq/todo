export type Priority = 'high' | 'medium' | 'low';
export type FilterType = 'all' | 'active' | 'completed' | 'overdue';
export type SortType = 'createdAt' | 'priority' | 'dueDate';

export interface Todo {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  category: string;
  dueDate: string | null; // YYYY-MM-DD
  createdAt: string; // ISO
  completedAt: string | null; // ISO
}

export type TodoFormData = Omit<Todo, 'id' | 'createdAt' | 'completedAt' | 'completed'>;
