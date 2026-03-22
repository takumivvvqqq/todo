'use client';

import { Pencil, Trash2, Calendar, Tag } from 'lucide-react';
import type { Todo } from '@/types';

interface Props {
  todo: Todo;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  today: string;
}

const PRIORITY_CONFIG = {
  high: {
    label: '高',
    borderLeft: 'border-l-red-400',
    badge: 'bg-red-100 text-red-700',
  },
  medium: {
    label: '中',
    borderLeft: 'border-l-amber-400',
    badge: 'bg-amber-100 text-amber-700',
  },
  low: {
    label: '低',
    borderLeft: 'border-l-emerald-400',
    badge: 'bg-emerald-100 text-emerald-700',
  },
} as const;

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');
  return `${year}/${month}/${day}`;
}

function getDueDateInfo(
  dueDate: string,
  today: string,
  completed: boolean,
): { label: string; className: string } {
  if (completed) return { label: formatDate(dueDate), className: 'text-slate-400' };
  const diff = Math.round(
    (new Date(dueDate).getTime() - new Date(today).getTime()) / 86400000,
  );
  if (diff < 0)
    return {
      label: `${formatDate(dueDate)} (${Math.abs(diff)}日超過)`,
      className: 'text-red-500 font-medium',
    };
  if (diff === 0) return { label: '今日が期限', className: 'text-amber-500 font-medium' };
  if (diff === 1) return { label: `${formatDate(dueDate)} (明日)`, className: 'text-amber-400' };
  return { label: `${formatDate(dueDate)} (あと${diff}日)`, className: 'text-slate-500' };
}

export function TodoItem({ todo, onToggle, onEdit, onDelete, today }: Props) {
  const p = PRIORITY_CONFIG[todo.priority];
  const isOverdue = !todo.completed && !!todo.dueDate && todo.dueDate < today;

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 border-l-4 ${p.borderLeft} shadow-sm hover:shadow-md transition-all duration-200 p-4 flex gap-3 ${
        isOverdue ? 'bg-red-50/40' : ''
      } ${todo.completed ? 'opacity-70' : ''}`}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle(todo.id)}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
          todo.completed
            ? 'bg-emerald-500 border-emerald-500'
            : 'border-slate-300 hover:border-indigo-400'
        }`}
        aria-label={todo.completed ? '未完了に戻す' : '完了にする'}
      >
        {todo.completed && (
          <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
            <path
              d="M2 6l3 3 5-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${p.badge}`}
            >
              {p.label}
            </span>
            <span
              className={`font-semibold text-sm leading-snug ${
                todo.completed ? 'line-through text-slate-400' : 'text-slate-800'
              }`}
            >
              {todo.title}
            </span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => onEdit(todo)}
              className="p-1.5 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 rounded-lg transition-colors"
              aria-label="編集"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(todo.id)}
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              aria-label="削除"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {todo.description && (
          <p
            className={`text-xs mt-1 line-clamp-2 ${
              todo.completed ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {todo.description}
          </p>
        )}

        <div className="flex items-center gap-3 mt-2 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-slate-400">
            <Tag className="w-3 h-3" />
            {todo.category}
          </span>
          {todo.dueDate &&
            (() => {
              const { label, className } = getDueDateInfo(todo.dueDate, today, todo.completed);
              return (
                <span className={`flex items-center gap-1 text-xs ${className}`}>
                  <Calendar className="w-3 h-3" />
                  {label}
                </span>
              );
            })()}
        </div>
      </div>
    </div>
  );
}
