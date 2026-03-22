import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Todoアプリ',
  description: 'シンプルで使いやすいTodoアプリ',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="bg-slate-50 min-h-screen antialiased">{children}</body>
    </html>
  );
}
