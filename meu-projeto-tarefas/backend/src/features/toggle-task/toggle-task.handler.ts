import { Task, tasksStore } from "../../shared/store.js";

export function toggleTaskHandler(id: string): Task | null {
  const task = tasksStore.find((item) => item.id === id);
  if (!task) return null;

  task.completed = !task.completed;
  return task;
}