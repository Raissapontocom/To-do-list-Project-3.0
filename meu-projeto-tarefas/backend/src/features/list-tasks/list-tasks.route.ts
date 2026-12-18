import { FastifyInstance } from "fastify";
import { listTasksHandler } from "./list-tasks.handler.js";

export async function listTasksRoute(app: FastifyInstance) {
  app.get("/tasks", async () => {
    return listTasksHandler();
  });
}