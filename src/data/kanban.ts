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
    count: 14,
    tasks: [
      { id: "legacy-refactor", title: "Refatorar o legado todo", estimate: "4h" },
      { id: "intermittent-bug", title: "Resolver o bug “intermitente”", estimate: "1d" },
      { id: "friday-only-bug", title: "Descobrir por que funciona só na sexta", estimate: "2h" },
      { id: "final-version", title: "Renomear final_v2_agora_sim", estimate: "1h" },
    ],
  },
  {
    id: "doing",
    title: "DOING",
    count: 6,
    tasks: [
      { id: "production-hotfix", title: "Ajuste rápido em produção", estimate: "4h" },
      { id: "write-docs", title: "Documentar depois", estimate: "1d" },
      { id: "manual-merge", title: "Corrigir conflito de merge manualmente", estimate: "3h" },
      { id: "mystery-deploy", title: "Investigar o deploy que ninguém fez", estimate: "2h" },
    ],
  },
  {
    id: "done",
    title: "DONE",
    count: 3,
    tasks: [
      { id: "create-board", title: "Criar o board", estimate: "4h" },
      { id: "add-dependency", title: "Adicionar mais uma dependência", estimate: "30m" },
      { id: "close-unreproducible-issue", title: "Fechar issue sem reproduzir", estimate: "1h" },
    ],
  },
];
