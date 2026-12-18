# Diário de Bordo — Projeto App Web (Vertical Slice + Docker)

- **Projeto:** Minhas Tarefas (Gerenciador de Tarefas / To-Do List)
- **Repositório Git:** `[INSIRA AQUI O LINK DO SEU REPOSITÓRIO NO GITHUB]`
- **Arquitetura:** Vertical Slice Architecture
- **Containerização:** Docker & Docker Compose

- **Aluno(A): Raissa Freitas Alves
- **RA: 5168410

---

## 1. Visão Geral e Objetivo do Projeto

O objetivo deste projeto foi desenvolver uma aplicação web full-stack funcional de gerenciamento de tarefas (**Minhas Tarefas**), aplicando o padrão arquitetural **Vertical Slice** no back-end e garantindo portabilidade e isolamento do ambiente através de **Docker** e **Docker Compose**.

O tema de gerenciamento de tarefas (CRUD) foi escolhido estrategicamente para permitir validar de forma clara e objetiva o fluxo completo de comunicação entre cliente, API REST e containers sem complexidade excessiva de regras de negócio.

---

## 2. Tecnologias Utilizadas

### Back-end (API REST)
- **Node.js (v22):** Ambiente de execução JavaScript server-side.
- **TypeScript:** Tipagem estática para maior segurança e legibilidade nas interfaces de entrada, saída e modelos de dados.
- **Fastify (v5):** Framework web de alta performance utilizado para roteamento HTTP, parsing de requisições e resposta JSON.
- **@fastify/cors:** Plugin responsável por habilitar Cross-Origin Resource Sharing (CORS), permitindo que o front-end consuma a API em portas diferentes.

### Front-end (Interface Web)
- **React + TypeScript:** Biblioteca para construção da interface reativa e componentizada.
- **Tailwind CSS:** Estilização utilitária para layout responsivo, estados visuais (tarefas concluídas riscadas, mensagens de erro e carregamento).
- **Vite & Bun:** Bundler moderno e runtime utilizados para build e execução rápida do servidor de desenvolvimento do front-end.
- **Fetch API:** Camada isolada em `src/services/api.ts` responsável pelas requisições HTTP (`GET`, `POST`, `PATCH`, `DELETE`) para a API.

### Infraestrutura e DevOps
- **Docker:** Criação de imagens isoladas e leves (`node:22-alpine` para o back-end e `oven/bun:1-alpine` para o front-end).
- **Docker Compose:** Orquestração dos múltiplos containers (`tasks-backend` e `tasks-frontend`), configurando portas, variáveis de ambiente (`VITE_API_URL`) e ordem de inicialização (`depends_on`).
- **Git / GitHub:** Controle de versão e hospedagem do código-fonte.

---

## 3. Como a Arquitetura Vertical Slice foi Aplicada

Diferente da arquitetura em camadas horizontais tradicionais (onde o código é fatiado por responsabilidade técnica em pastas como `controllers/`, `services/` e `repositories/`), a **Vertical Slice Architecture** organiza o sistema por **funcionalidades de negócio (fatias verticais)**.

No diretório `backend/src/features/`, cada caso de uso é autocontido e possui sua própria definição de rota HTTP e sua regra de negócio/manipulação de dados:

```text
backend/src/
├── features/
│   ├── create-task/               # Fatia 1: Criação de tarefa
│   │   ├── create-task.route.ts   # Endpoint POST /tasks e validação HTTP
│   │   └── create-task.handler.ts # Regra de criação, validação de título e geração de UUID
│   ├── list-tasks/                # Fatia 2: Listagem de tarefas
│   │   ├── list-tasks.route.ts    # Endpoint GET /tasks
│   │   └── list-tasks.handler.ts  # Recuperação das tarefas cadastradas
│   ├── toggle-task/               # Fatia 3: Alternar conclusão
│   │   ├── toggle-task.route.ts   # Endpoint PATCH /tasks/:id/toggle
│   │   └── toggle-task.handler.ts # Lógica de alternância do estado boolean (completed)
│   └── delete-task/               # Fatia 4: Exclusão de tarefa
│       ├── delete-task.route.ts   # Endpoint DELETE /tasks/:id
│       └── delete-task.handler.ts # Remoção da tarefa pelo identificador
├── shared/
│   └── store.ts                   # Estrutura de dados e armazenamento em memória compartilhado
└── server.ts                      # Ponto de entrada: configura Fastify, CORS e registra as slices
```

### Vantagens observadas no projeto
- **Baixo acoplamento entre funcionalidades:** Alterar a regra de exclusão (`delete-task`) não exige tocar nem arriscar efeitos colaterais na criação (`create-task`).
- **Alta coesão e legibilidade:** Para entender ou dar manutenção em uma rota, todos os arquivos relacionados estão dentro da mesma pasta de feature.

---

## 4. Como o Docker foi Utilizado

A containerização foi estruturada para que qualquer pessoa consiga subir toda a aplicação com um único comando (`docker compose up --build`), sem precisar instalar Node.js, Bun ou dependências manualmente na máquina host:

1. **`backend/Dockerfile`:** Utiliza a imagem base `node:22-alpine`, instala as dependências (`npm install`), compila o TypeScript para JavaScript (`npm run build` -> `dist/`) e inicia o servidor na porta `3000`.
2. **`frontend/Dockerfile`:** Utiliza a imagem base `oven/bun:1-alpine`, instala os pacotes a partir do `bun.lock` (`bun install`) e expõe o servidor Vite na porta `5173` acessível externamente (`--host 0.0.0.0`).
3. **`docker-compose.yml`:** Conecta os dois serviços na mesma rede virtual interna do Docker, mapeia as portas `3000:3000` (API) e `5173:5173` (Web) e injeta a variável `VITE_API_URL=http://localhost:3000` no front-end.

---

## 5. Registro Cronológico das Etapas (Log de Desenvolvimento)

### Etapa 1 — Definição de Escopo e Arquitetura
- Escolha do domínio de Lista de Tarefas (*To-Do*) por permitir foco na qualidade arquitetural e na infraestrutura Docker.
- Definição do contrato REST entre front-end e back-end com 4 operações principais (`GET`, `POST`, `PATCH`, `DELETE`).

### Etapa 2 — Construção do Front-end
- Geração e estruturação da interface em React + TypeScript com contadores dinâmicos de tarefas pendentes e concluídas, validação de campo vazio e tratamento de estados de erro/carregamento.
- Adição de ícone personalizado (`favicon`) e isolamento das chamadas HTTP em `src/services/api.ts`.

### Etapa 3 — Implementação do Back-end em Vertical Slice
- Criação das 4 fatias independentes em `backend/src/features/`.
- Configuração do servidor Fastify com suporte a ES Modules (`"type": "module"`) e liberação de CORS.
- **Ajuste técnico identificado nos testes:** O front-end enviava o cabeçalho `Content-Type: application/json` nas requisições `PATCH` e `DELETE` mesmo sem corpo (body), fazendo o Fastify retornar erro `400 (FST_ERR_CTP_EMPTY_JSON_BODY)`. O problema foi resolvido adicionando um parser customizado no `server.ts` para aceitar corpos JSON vazios.

### Etapa 4 — Orquestração com Docker Compose e Validação
- Criação dos arquivos `Dockerfile` individuais e do `docker-compose.yml` na raiz.
- Execução via `docker compose up --build` e validação completa no navegador (`http://localhost:5173`): criação de tarefas, marcação como concluída (texto riscado e atualização de contadores) e exclusão.

### Etapa 5 — Versionamento e Entrega
- Organização final do repositório Git, documentação no `README.md` e registro completo neste `DIARIO_DE_BORDO.md`.