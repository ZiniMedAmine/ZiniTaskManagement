export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  userId: string;
}

export interface TaskPayload {
  title: string;
  description: string;
  deadline: string;
}
