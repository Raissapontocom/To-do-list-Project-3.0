import { FastifyInstance } from "fastify";
import { createTaskHandler, CreateTaskInput } from "./create-task.handler.js";

export async function createTaskRoute(app: FastifyInstance) {
  app.post<{ Body: CreateTaskInput }>("/tasks", async (request, reply) => {
    try {
      const task = createTaskHandler(request.body ?? {});
      return reply.status(201).send(task);
    } catch (err) {
      return reply.status(400).send({ message: (err as Error).message });
    }
  });
}