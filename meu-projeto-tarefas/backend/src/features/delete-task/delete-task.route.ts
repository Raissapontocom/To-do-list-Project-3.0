import { FastifyInstance } from "fastify";
import { deleteTaskHandler } from "./delete-task.handler.js";

export async function deleteTaskRoute(app: FastifyInstance) {
  app.delete<{ Params: { id: string } }>("/tasks/:id", async (request, reply) => {
    const deleted = deleteTaskHandler(request.params.id);
    if (!deleted) {
      return reply.status(404).send({ message: "Tarefa não encontrada." });
    }
    return reply.status(204).send();
  });
}