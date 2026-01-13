import { useState, useEffect } from 'react';
import type { Todo, CreateTodoData, UpdateTodoData } from './types/todo';
import { getAllTodos, createTodo, updateTodo, deleteTodo } from './api/todo';
import './App.css';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 추가 폼 상태
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  
  // 수정 중인 할일 상태
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // 할일 목록 불러오기
  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllTodos();
      setTodos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '할일을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // 할일 추가
  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newTitle.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }

    try {
      setError(null);
      const todoData: CreateTodoData = {
        title: newTitle.trim(),
        description: newDescription.trim() || undefined,
      };
      
      await createTodo(todoData);
      setNewTitle('');
      setNewDescription('');
      await fetchTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : '할일을 추가하는데 실패했습니다.');
    }
  };

  // 할일 수정 시작
  const handleStartEdit = (todo: Todo) => {
    setEditingId(todo._id);
    setEditTitle(todo.title);
    setEditDescription(todo.description || '');
  };

  // 할일 수정 취소
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditDescription('');
  };

  // 할일 수정 저장
  const handleSaveEdit = async (id: string) => {
    if (!editTitle.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }

    try {
      setError(null);
      const updateData: UpdateTodoData = {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
      };
      
      await updateTodo(id, updateData);
      setEditingId(null);
      setEditTitle('');
      setEditDescription('');
      await fetchTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : '할일을 수정하는데 실패했습니다.');
    }
  };

  // 완료 상태 토글
  const handleToggleComplete = async (todo: Todo) => {
    try {
      setError(null);
      await updateTodo(todo._id, {
        completed: !todo.completed,
      });
      await fetchTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : '완료 상태를 변경하는데 실패했습니다.');
    }
  };

  // 할일 삭제
  const handleDeleteTodo = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) {
      return;
    }

    try {
      setError(null);
      await deleteTodo(id);
      await fetchTodos();
    } catch (err) {
      setError(err instanceof Error ? err.message : '할일을 삭제하는데 실패했습니다.');
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>할일 관리</h1>
      </header>

      <main className="app-main">
        {/* 에러 메시지 */}
        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError(null)} className="close-btn">×</button>
          </div>
        )}

        {/* 할일 추가 폼 */}
        <form onSubmit={handleAddTodo} className="todo-form">
          <div className="form-group">
            <input
              type="text"
              placeholder="할일 제목 *"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <textarea
              placeholder="설명 (선택)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="form-textarea"
              rows={3}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            추가
          </button>
        </form>

        {/* 할일 목록 */}
        <div className="todos-container">
          {loading ? (
            <div className="loading">불러오는 중...</div>
          ) : todos.length === 0 ? (
            <div className="empty-state">할일이 없습니다.</div>
          ) : (
            <ul className="todo-list">
              {todos.map((todo) => (
                <li key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                  {editingId === todo._id ? (
                    // 수정 모드
                    <div className="todo-edit">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="form-input"
                      />
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="form-textarea"
                        rows={2}
                      />
                      <div className="todo-actions">
                        <button
                          onClick={() => handleSaveEdit(todo._id)}
                          className="btn btn-sm btn-primary"
                        >
                          저장
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="btn btn-sm btn-secondary"
                        >
                          취소
                        </button>
                      </div>
                    </div>
                  ) : (
                    // 보기 모드
                    <>
                      <div className="todo-content">
                        <div className="todo-header">
                          <input
                            type="checkbox"
                            checked={todo.completed || false}
                            onChange={() => handleToggleComplete(todo)}
                            className="todo-checkbox"
                          />
                          <h3 className="todo-title">{todo.title}</h3>
                        </div>
                        {todo.description && (
                          <p className="todo-description">{todo.description}</p>
                        )}
                        {todo.createdAt && (
                          <span className="todo-date">
                            {new Date(todo.createdAt).toLocaleString('ko-KR')}
                          </span>
                        )}
                      </div>
                      <div className="todo-actions">
                        <button
                          onClick={() => handleStartEdit(todo)}
                          className="btn btn-sm btn-secondary"
                        >
                          수정
                        </button>
                        <button
                          onClick={() => handleDeleteTodo(todo._id)}
                          className="btn btn-sm btn-danger"
                        >
                          삭제
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
