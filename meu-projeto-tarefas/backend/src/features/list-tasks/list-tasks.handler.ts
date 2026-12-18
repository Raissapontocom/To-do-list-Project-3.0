import { Task, tasksStore } from "../../shared/store.js";

export function listTasksHandler(): Task[] {
  return tasksStore;
}