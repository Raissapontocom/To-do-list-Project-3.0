import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { AlertTriangle, Loader2, Plus, RefreshCw, Trash2, ListTodo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { createTask, deleteTask, listTasks, toggleTask, type Task } from "@/services/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Minhas Tarefas — Gerenciador de Tarefas" },
      { name: "description", content: "Organize suas tarefas: adicione, conclua e exclua com facilidade." },
      { property: "og:title", content: "Minhas Tarefas" },
      { property: "og:description", content: "Organize suas tarefas: adicione, conclua e exclua com facilidade." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const KEY = ["tasks"];

function Index() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  // A API roda em localhost, então a busca acontece apenas no navegador.
  const tasksQuery = useQuery({ queryKey: KEY, queryFn: listTasks, retry: false });

  const onError = (e: Error) => setActionError(e.message);
  const setTasks = (fn: (t: Task[]) => Task[]) =>
    qc.setQueryData<Task[]>(KEY, (old) => fn(old ?? []));

  const add = useMutation({
    mutationFn: createTask,
    onSuccess: (task) => {
      setActionError(null);
      setTasks((t) => [...t, task]);
      setTitle("");
    },
    onError,
  });
  const toggle = useMutation({
    mutationFn: toggleTask,
    onSuccess: (task) => {
      setActionError(null);
      setTasks((t) => t.map((x) => (x.id === task.id ? task : x)));
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: deleteTask,
    onSuccess: (_d, id) => {
      setActionError(null);
      setTasks((t) => t.filter((x) => x.id !== id));
    },
    onError,
  });

  const tasks = tasksQuery.data ?? [];
  const done = tasks.filter((t) => t.completed).length;
  const pending = tasks.length - done;
  const trimmed = title.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    add.mutate(trimmed);
  };

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-12">
      <div className="mx-auto max-w-xl">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ListTodo className="size-5" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Minhas Tarefas</h1>
          </div>
          <div className="mt-4 flex gap-2 text-sm">
            <span className="rounded-full bg-background px-3 py-1 shadow-xs">
              <strong>{pending}</strong> pendente{pending === 1 ? "" : "s"}
            </span>
            <span className="rounded-full bg-background px-3 py-1 shadow-xs">
              <strong>{done}</strong> concluída{done === 1 ? "" : "s"}
            </span>
          </div>
        </header>

        <form onSubmit={submit} className="mb-6 flex gap-2">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Adicionar nova tarefa..."
            aria-label="Nova tarefa"
            className="h-11 bg-background"
          />
          <Button type="submit" className="h-11" disabled={!trimmed || add.isPending}>
            {add.isPending ? <Loader2 className="animate-spin" /> : <Plus />}
            Adicionar
          </Button>
        </form>

        {actionError && (
          <p role="alert" className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {actionError}
          </p>
        )}

        <section className="rounded-2xl border bg-background shadow-sm">
          {tasksQuery.isPending ? (
            <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
              <Loader2 className="size-5 animate-spin" /> Carregando tarefas...
            </div>
          ) : tasksQuery.isError ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <AlertTriangle className="size-8 text-destructive" />
              <p className="font-medium">Ops! Não conseguimos carregar suas tarefas.</p>
              <p className="text-sm text-muted-foreground">{tasksQuery.error.message}</p>
              <Button variant="outline" onClick={() => void tasksQuery.refetch()}>
                <RefreshCw /> Tentar novamente
              </Button>
            </div>
          ) : tasks.length === 0 ? (
            <p className="py-16 text-center text-muted-foreground">Nenhuma tarefa cadastrada</p>
          ) : (
            <ul className="divide-y">
              {tasks.map((task) => (
                <li key={task.id} className="flex items-center gap-3 px-4 py-3">
                  <Checkbox
                    id={`task-${task.id}`}
                    checked={task.completed}
                    disabled={toggle.isPending && toggle.variables === task.id}
                    onCheckedChange={() => toggle.mutate(task.id)}
                  />
                  <label
                    htmlFor={`task-${task.id}`}
                    className={`min-w-0 flex-1 cursor-pointer break-words ${task.completed ? "text-muted-foreground line-through" : ""}`}
                  >
                    {task.title}
                  </label>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Excluir "${task.title}"`}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                    disabled={remove.isPending && remove.variables === task.id}
                    onClick={() => remove.mutate(task.id)}
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
