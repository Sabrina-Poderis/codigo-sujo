export type KanbanTask = {
  id: string;
  title: string;
  estimate: string;
};

export type KanbanColumnId = "todo" | "doing" | "done";

export type KanbanColumn = {
  id: KanbanColumnId;
  title: string;
  count: number;
  tasks: KanbanTask[];
};

export const initialKanbanColumns: KanbanColumn[] = [
  {
    id: "todo",
    title: "TO DO",
    count: 12,
    tasks: [
      { id: "legacy-refactor", title: "Refatorar o legado todo", estimate: "4h" },
      { id: "intermittent-bug", title: "Resolver o bug “intermitente”", estimate: "1d" },
    ],
  },
  {
    id: "doing",
    title: "DOING",
    count: 4,
    tasks: [
      { id: "production-hotfix", title: "Ajuste rápido em produção", estimate: "4h" },
      { id: "write-docs", title: "Documentar depois", estimate: "1d" },
    ],
  },
  {
    id: "done",
    title: "DONE",
    count: 1,
    tasks: [{ id: "create-board", title: "Criar o board", estimate: "4h" }],
  },
];
