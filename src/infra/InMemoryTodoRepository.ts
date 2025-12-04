import { Todo } from "../domain/Todo";
import { ITodoRepository } from "../core/ITodoRepository";
import { randomUUID } from "crypto";

export class InMemoryTodoRepository implements ITodoRepository {
  private todos: Todo[] = [];

  async create(
    todoData: Omit<Todo, "id" | "createdAt" | "updatedAt">
  ): Promise<Todo> {
    const id = randomUUID();
    const now = new Date();

    const todo: Todo = {
      ...todoData,
      id,
      createdAt: now,
      updatedAt: now,
    };

    this.todos.push({...todo});
    return todo;
  }

  async update(
    id: string,
    updates: Partial<Omit<Todo, "id" | "userId" | "createdAt">>
  ): Promise<Todo | null> {
    const index = this.todos.findIndex((t) => t.id === id);

    if (index === -1) {
      return null;
    }

    const updatedTodo = {
      ...this.todos[index],
      ...updates,
      updatedAt: new Date(),
    };

    this.todos[index] = updatedTodo;

    return {...updatedTodo};
  }

  async findById(id: string): Promise<Todo | null> {
    const todo = this.todos.find((t) => t.id === id);
    return todo? {...todo} : null;
  }

  async findByUserId(userId: string): Promise<Todo[]> {
    return this.todos.filter((t) => t.userId === userId).map(t => ({...t}));
  }

  async findDueReminders(currentTime: Date): Promise<Todo[]> {
    return this.todos
      .filter((t) => t.status === 'PENDING' && t.remindAt && t.remindAt <= currentTime)
      .map(t => ({...t}));
  }
}
