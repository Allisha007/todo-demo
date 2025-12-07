'use client';

import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';

interface Todo {
  id: number;
  content: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 页面加载时获取所有任务
  useEffect(() => {
    fetchTodos();
  }, []);

  // 获取所有待办事项
  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/todos');
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '获取任务失败');
      }
      
      setTodos(data.data || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取任务失败';
      setError(errorMessage);
      console.error('获取任务出错:', err);
    } finally {
      setLoading(false);
    }
  };

  // 添加新任务
  const addTodo = async () => {
    if (input.trim() === '') return;
    
    try {
      setIsSubmitting(true);
      setError(null);
      
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: input.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '添加任务失败');
      }

      setInput('');
      // 重新获取列表
      await fetchTodos();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '添加任务失败';
      setError(errorMessage);
      console.error('添加任务出错:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 更新任务完成状态
  const toggleTodo = async (id: number, currentCompleted: boolean) => {
    try {
      setError(null);
      
      const response = await fetch('/api/todos', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id,
          completed: !currentCompleted,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '更新任务失败');
      }

      // 重新获取列表
      await fetchTodos();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新任务失败';
      setError(errorMessage);
      console.error('更新任务出错:', err);
    }
  };

  // 删除任务
  const deleteTodo = async (id: number) => {
    try {
      setError(null);
      
      const response = await fetch(`/api/todos?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '删除任务失败');
      }

      // 重新获取列表
      await fetchTodos();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除任务失败';
      setError(errorMessage);
      console.error('删除任务出错:', err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSubmitting) {
      addTodo();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <main className="max-w-2xl mx-auto">
        {/* 标题 */}
        <h1 className="text-4xl font-bold text-center text-blue-900 mb-8">
          我的待办清单
        </h1>

        {/* 错误提示 */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            <p>{error}</p>
          </div>
        )}

        {/* 输入框和添加按钮 */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="输入新任务..."
              disabled={isSubmitting}
              className="flex-1 px-4 py-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            />
            <button
              onClick={addTodo}
              disabled={isSubmitting}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? '添加中...' : '添加'}
            </button>
          </div>
        </div>

        {/* 任务列表 */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">
              <p className="text-lg">加载中...</p>
            </div>
          ) : todos.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p className="text-lg">暂无任务，开始添加新任务吧！</p>
            </div>
          ) : (
            <ul className="divide-y divide-blue-100">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="p-4 hover:bg-blue-50 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id, todo.completed)}
                      className="w-5 h-5 rounded border-blue-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span
                      className={`flex-1 text-lg transition-all duration-200 ${
                        todo.completed
                          ? 'line-through text-gray-400'
                          : 'text-gray-800'
                      }`}
                    >
                      {todo.content}
                    </span>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                      title="删除"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 统计信息 */}
        {todos.length > 0 && (
          <div className="mt-6 p-4 bg-blue-100 rounded-lg text-center">
            <p className="text-blue-900">
              总任务数：<span className="font-semibold">{todos.length}</span> | 
              已完成：<span className="font-semibold text-green-600">{todos.filter(t => t.completed).length}</span> | 
              待办：<span className="font-semibold text-orange-600">{todos.filter(t => !t.completed).length}</span>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
