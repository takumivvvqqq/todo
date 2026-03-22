'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, ListTodo, CheckSquare, Trash2 } from 'lucide-react';
import { useTodos } from '@/hooks/useTodos';
import { TodoItem } from './TodoItem';
import { TodoModal } from './TodoModal';
import type { FilterType, SortType, Todo, TodoFormData } from '@/types';

const FILTER_TABS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'すべて' },
  { key: 'active', label: '未完了' },
  { key: 'completed', label: '完了済み' },
  { key: 'overdue', label: '期限切れ' },
];

const CATEGORIES_FILTER = ['すべて', '仕事', '個人', '買い物', '健康', '学習', 'その他'];

export function TodoApp() {
  const { todos, loaded, addTodo, updateTodo, deleteTodo, toggleTodo, deleteCompleted } =
    useTodos();

  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('createdAt');
  const [categoryFilter, setCategoryFilter] = useState('すべて');
  const [showModal, setShowModal] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const active = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;
    const overdue = todos.filter(t => !t.completed && !!t.dueDate && t.dueDate < today).length;
    return { total: todos.length, active, completed, overdue };
  }, [todos, today]);

  const filteredTodos = useMemo(() => {
    let result = todos;

    switch (filter) {
      case 'active':
        result = result.filter(t => !t.completed);
        break;
      case 'completed':
        result = result.filter(t => t.completed);
        break;
      case 'overdue':
        result = result.filter(t => !t.completed && !!t.dueDate && t.dueDate < today);
        break;
    }

    if (categoryFilter !== 'すべて') {
      result = result.filter(t => t.category === categoryFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
      );
    }

    const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
    return [...result].sort((a, b) => {
      if (sortBy === 'priority') {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [todos, filter, categoryFilter, search, sortBy, today]);

  const handleSubmit = (data: TodoFormData) => {
    if (editingTodo) {
      updateTodo(editingTodo.id, data);
    } else {
      addTodo(data);
    }
    setShowModal(false);
    setEditingTodo(null);
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTodo(null);
  };

  const filterCount = (key: FilterType) => {
    if (key === 'active') return stats.active;
    if (key === 'completed') return stats.completed;
    if (key === 'overdue') return stats.overdue;
    return stats.total;
  };

  if (!loaded) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg">
        <div className="max-w-4xl mx-auto px-4 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ListTodo className="w-7 h-7" />
            <h1 className="text-xl font-bold tracking-tight">Todoアプリ</h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-white text-indigo-600 px-4 py-2 rounded-full text-sm font-semibold shadow hover:shadow-md transition-all hover:bg-indigo-50 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            タスクを追加
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          {[
            {
              label: '合計',
              value: stats.total,
              textColor: 'text-slate-700',
              bg: 'bg-white',
              border: 'border-slate-200',
            },
            {
              label: '未完了',
              value: stats.active,
              textColor: 'text-indigo-600',
              bg: 'bg-indigo-50',
              border: 'border-indigo-100',
            },
            {
              label: '完了済み',
              value: stats.completed,
              textColor: 'text-emerald-600',
              bg: 'bg-emerald-50',
              border: 'border-emerald-100',
            },
            {
              label: '期限切れ',
              value: stats.overdue,
              textColor: stats.overdue > 0 ? 'text-red-600' : 'text-slate-400',
              bg: stats.overdue > 0 ? 'bg-red-50' : 'bg-white',
              border: stats.overdue > 0 ? 'border-red-100' : 'border-slate-200',
            },
          ].map(({ label, value, textColor, bg, border }) => (
            <div
              key={label}
              className={`${bg} border ${border} rounded-xl p-3 text-center shadow-sm`}
            >
              <div className={`text-2xl font-bold ${textColor}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200">
          {FILTER_TABS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                filter === key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {label}
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full min-w-[1.25rem] text-center ${
                  filter === key ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {filterCount(key)}
              </span>
            </button>
          ))}
        </div>

        {/* Search + controls */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="タスクを検索..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES_FILTER.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as SortType)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="createdAt">作成日順</option>
            <option value="priority">優先度順</option>
            <option value="dueDate">期限日順</option>
          </select>
        </div>

        {/* Todo list */}
        {filteredTodos.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <CheckSquare className="w-14 h-14 text-slate-200 mx-auto mb-4" />
            <p className="text-lg font-semibold text-slate-400">タスクがありません</p>
            <p className="text-sm text-slate-400 mt-1">
              {filter === 'all'
                ? '右上の「タスクを追加」ボタンから作成しましょう'
                : 'フィルターを変更してみてください'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onEdit={handleEdit}
                onDelete={deleteTodo}
                today={today}
              />
            ))}
          </div>
        )}

        {/* Bulk delete completed */}
        {stats.completed > 0 && (
          <div className="flex justify-end pt-1">
            <button
              onClick={deleteCompleted}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-500 transition-colors py-1 px-2 rounded-lg hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              完了済みを一括削除（{stats.completed}件）
            </button>
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <TodoModal todo={editingTodo} onSubmit={handleSubmit} onClose={handleCloseModal} />
      )}
    </div>
  );
}
