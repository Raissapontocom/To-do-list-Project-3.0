import Fastify from "fastify";
import cors from "@fastify/cors";
import { createTaskRoute } from "./features/create-task/create-task.route.js";
import { listTasksRoute } from "./features/list-tasks/list-tasks.route.js";
import { toggleTaskRoute } from "./features/toggle-task/toggle-task.route.js";
import { deleteTaskRoute } from "./features/delete-task/delete-task.route.js";

const app = Fastify({ logger: true });

app.addContentTypeParser("application/json", { parseAs: "string" }, (req, body, done) => {
  const raw = typeof body === "string" ? body.trim() : "";
  if (!raw) {
    done(null, {});
    return;
  }
  try {
    done(null, JSON.parse(raw));
  } catch (err) {
    done(err as Error, undefined);
  }
});

await app.register(cors, {
  origin: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
});

await app.register(createTaskRoute);
await app.register(listTasksRoute);
await app.register(toggleTaskRoute);
await app.register(deleteTaskRoute);

app.listen({ port: 3000, host: "0.0.0.0" }, (err) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
});