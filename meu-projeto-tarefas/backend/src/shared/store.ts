export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export const tasksStore: Task[] = [];