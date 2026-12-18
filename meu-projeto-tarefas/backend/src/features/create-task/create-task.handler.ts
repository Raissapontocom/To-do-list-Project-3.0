import { randomUUID } from "node:crypto";
import { Task, tasksStore } from "../../shared/store.js";

export interface CreateTaskInput {
  title?: string;
}

export function createTaskHandler(input: CreateTaskInput): Task {
  const title = input.title?.trim();

  if (!title) {
    throw new Error("O título da tarefa é obrigatório.");
  }

  const newTask: Task = {
    id: randomUUID(),
    title,
    completed: false,
  };

  tasksStore.push(newTask);
  return newTask;
}