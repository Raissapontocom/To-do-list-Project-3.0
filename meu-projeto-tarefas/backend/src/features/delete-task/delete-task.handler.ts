import { tasksStore } from "../../shared/store.js";

export function deleteTaskHandler(id: string): boolean {
  const index = tasksStore.findIndex((item) => item.id === id);
  if (index === -1) return false;

  tasksStore.splice(index, 1);
  return true;
}