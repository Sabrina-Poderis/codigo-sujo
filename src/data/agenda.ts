export type AgendaItem = {
  time: string;
  title: string;
  note: string;
  lunch?: boolean;
};

export const agendaItems: AgendaItem[] = [
  {
    time: "09:00",
    title: "Daily do pré-daily",
    note: "O alinhamento antes do alinhamento",
  },
  {
    time: "10:00",
    title: "Revisar pendências",
    note: "O que ficou para ontem continua aqui",
  },
  {
    time: "11:00",
    title: "Alinhamento técnico",
    note: "Quatro pessoas, sete opiniões",
  },
  {
    time: "12:00",
    title: "Almoço",
    note: "Pausa para recarregar (sem garantias)",
    lunch: true,
  },
  {
    time: "13:00",
    title: "Comitê de sobrevivência",
    note: "Pauta: continuar sobrevivendo",
  },
  {
    time: "14:00",
    title: "Deploy preventivo",
    note: "Prevenir é melhor que explicar",
  },
  {
    time: "15:00",
    title: "Revisão de bugs",
    note: "O bug voltou com companhia",
  },
  {
    time: "16:00",
    title: "Correção urgente",
    note: "Urgente desde a semana passada",
  },
  {
    time: "17:00",
    title: "Atualizar status",
    note: "Tudo segue sob controle (não segue)",
  },
  {
    time: "18:00",
    title: "Encerrar expediente",
    note: "Só mais um último commit",
  },
];
