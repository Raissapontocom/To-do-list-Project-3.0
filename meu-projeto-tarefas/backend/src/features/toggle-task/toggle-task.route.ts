import { FastifyInstance } from "fastify";
import { toggleTaskHandler } from "./toggle-task.handler.js";

export async function toggleTaskRoute(app: FastifyInstance) {
  app.patch<{ Params: { id: string } }>("/tasks/:id/toggle", async (request, reply) => {
    const updated = toggleTaskHandler(request.params.id);
    if (!updated) {
      return reply.status(404).send({ message: "Tarefa não encontrada." });
    }
    return updated;
  });
}