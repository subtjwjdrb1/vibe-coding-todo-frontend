export interface Todo {
  _id: string;
  title: string;
  description?: string;
  completed?: boolean;
  createdAt?: string;
}

export interface CreateTodoData {
  title: string;
  description?: string;
}

export interface UpdateTodoData {
  title?: string;
  description?: string;
  completed?: boolean;
}
