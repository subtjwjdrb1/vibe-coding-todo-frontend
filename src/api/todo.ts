import type { Todo, CreateTodoData, UpdateTodoData } from '../types/todo';

// 개발 환경에서는 프록시 사용 (/api), 프로덕션에서는 직접 백엔드 URL 사용
const getApiBaseUrl = () => {
  // 프로덕션 환경에서는 환경변수에서 백엔드 URL을 가져옴
  if (import.meta.env.VITE_BACKEND_URL) {
    return `${import.meta.env.VITE_BACKEND_URL}/api/todos`;
  }
  // 개발 환경에서는 프록시 사용
  return '/api/todos';
};

const API_BASE_URL = getApiBaseUrl();

// 모든 할일 조회
export async function getAllTodos(): Promise<Todo[]> {
  const response = await fetch(API_BASE_URL);
  if (!response.ok) {
    throw new Error('할일을 불러오는데 실패했습니다.');
  }
  return response.json();
}

// 특정 할일 조회
export async function getTodoById(id: string): Promise<Todo> {
  const response = await fetch(`${API_BASE_URL}/${id}`);
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('할일을 찾을 수 없습니다.');
    }
    throw new Error('할일을 불러오는데 실패했습니다.');
  }
  return response.json();
}

// 할일 생성
export async function createTodo(data: CreateTodoData): Promise<Todo> {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || '할일을 생성하는데 실패했습니다.');
  }
  
  return response.json();
}

// 할일 수정
export async function updateTodo(id: string, data: UpdateTodoData): Promise<Todo> {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || '할일을 수정하는데 실패했습니다.');
  }
  
  return response.json();
}

// 할일 삭제
export async function deleteTodo(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || '할일을 삭제하는데 실패했습니다.');
  }
}
