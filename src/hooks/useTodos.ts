'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Todo, TodoFormData } from '@/types';

const STORAGE_KEY = 'todos-app-v1';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function addDays(base: Date, n: number): string {
  return new Date(base.getTime() + n * 86400000).toISOString().split('T')[0];
}

function getInitialTodos(): Todo[] {
  const today = new Date();
  const iso = (d: Date) => d.toISOString();
  const daysAgo = (n: number) => new Date(today.getTime() - n * 86400000);

  return [
    {
      id: 'sample-1',
      title: 'プロジェクト企画書を作成する',
      description: 'Q2プロジェクトの詳細な企画書を作成し、チームメンバーに共有する',
      completed: false,
      priority: 'high',
      category: '仕事',
      dueDate: addDays(today, 2),
      createdAt: iso(daysAgo(1)),
      completedAt: null,
    },
    {
      id: 'sample-2',
      title: '歯医者の予約を取る',
      description: '',
      completed: false,
      priority: 'medium',
      category: '健康',
      dueDate: addDays(today, 0),
      createdAt: iso(daysAgo(2)),
      completedAt: null,
    },
    {
      id: 'sample-3',
      title: 'TypeScriptの本を読む',
      description: '第3章〜第5章まで読み進める。特に型ガードのセクションに注目する',
      completed: false,
      priority: 'low',
      category: '学習',
      dueDate: addDays(today, 5),
      createdAt: iso(daysAgo(3)),
      completedAt: null,
    },
    {
      id: 'sample-4',
      title: '週次レポートを提出',
      description: '今週の進捗をまとめて上司に提出する',
      completed: true,
      priority: 'medium',
      category: '仕事',
      dueDate: addDays(today, -1),
      createdAt: iso(daysAgo(5)),
      completedAt: iso(daysAgo(0)),
    },
    {
      id: 'sample-5',
      title: '定期健診の予約',
      description: '半年ぶりの定期健診。血液検査も合わせて予約する',
      completed: false,
      priority: 'high',
      category: '健康',
      dueDate: addDays(today, -3),
      createdAt: iso(daysAgo(7)),
      completedAt: null,
    },
    {
      id: 'sample-6',
      title: '買い物：日用品の補充',
      description: 'シャンプー、洗剤、トイレットペーパーを購入',
      completed: false,
      priority: 'low',
      category: '買い物',
      dueDate: addDays(today, 1),
      createdAt: iso(daysAgo(1)),
      completedAt: null,
    },
  ];
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage (or set sample data)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setTodos(JSON.parse(saved));
      } else {
        setTodos(getInitialTodos());
      }
    } catch {
      setTodos(getInitialTodos());
    }
    setLoaded(true);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos, loaded]);

  const addTodo = useCallback((data: TodoFormData) => {
    setTodos(prev => [
      {
        ...data,
        id: generateId(),
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
      },
      ...prev,
    ]);
  }, []);

  const updateTodo = useCallback((id: string, updates: Partial<Todo>) => {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev =>
      prev.map(t =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : null,
            }
          : t,
      ),
    );
  }, []);

  const deleteCompleted = useCallback(() => {
    setTodos(prev => prev.filter(t => !t.completed));
  }, []);

  return { todos, loaded, addTodo, updateTodo, deleteTodo, toggleTodo, deleteCompleted };
}
