import { useEffect, useState, type ReactNode } from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Layout from "@theme/Layout";

import { chapters } from "../data/chapters";
import styles from "./index.module.css";

type KanbanTask = {
  id: string;
  title: string;
  estimate: string;
};

type KanbanColumn = {
  id: string;
  title: string;
  count: number;
  tone: string;
  tasks: KanbanTask[];
};

const initialKanbanColumns: KanbanColumn[] = [
  {
    id: "todo",
    title: "TO DO",
    count: 12,
    tone: styles.todoTone,
    tasks: [
      { id: "legacy-refactor", title: "Refatorar o legado todo", estimate: "4h" },
      { id: "intermittent-bug", title: "Resolver o bug “intermitente”", estimate: "1d" },
    ],
  },
  {
    id: "doing",
    title: "DOING",
    count: 4,
    tone: styles.doingTone,
    tasks: [
      { id: "production-hotfix", title: "Ajuste rápido em produção", estimate: "4h" },
      { id: "write-docs", title: "Documentar depois", estimate: "1d" },
    ],
  },
  {
    id: "done",
    title: "DONE",
    count: 1,
    tone: styles.doneTone,
    tasks: [{ id: "create-board", title: "Criar o board", estimate: "4h" }],
  },
];

function getCalendarWeeks(today: Date) {
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const eventDays = new Set([5, 9, 13, 20]);

  const days = Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(year, month, index - firstWeekday + 1);
    const dateYear = date.getFullYear();
    const dateMonth = date.getMonth();
    const day = date.getDate();
    const isCurrentMonth = dateMonth === month;

    return {
      day,
      isCurrentMonth,
      isToday:
        dateYear === today.getFullYear() &&
        dateMonth === today.getMonth() &&
        day === today.getDate(),
      hasEvent: isCurrentMonth && eventDays.has(day),
      dateTime: [
        dateYear,
        String(dateMonth + 1).padStart(2, "0"),
        String(day).padStart(2, "0"),
      ].join("-"),
    };
  });

  return Array.from({ length: cellCount / 7 }, (_, index) =>
    days.slice(index * 7, (index + 1) * 7),
  );
}

export default function Home(): ReactNode {
  const [showSearchError, setShowSearchError] = useState(false);
  const [currentDate, setCurrentDate] = useState("");
  const [calendarDate, setCalendarDate] = useState<Date | null>(null);
  const [problemErrorColumn, setProblemErrorColumn] = useState<string | null>(null);
  const [kanbanColumns, setKanbanColumns] = useState(initialKanbanColumns);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dropTargetColumnId, setDropTargetColumnId] = useState<string | null>(null);
  const [kanbanAnnouncement, setKanbanAnnouncement] = useState("");
  const coverImage = useBaseUrl("img/book_cover_leticia_coelho.jpeg");
  const astronautImage = useBaseUrl("img/dirty_code_11.svg");
  const stampImage = useBaseUrl("img/go-horse.jpg");

  useEffect(() => {
    const now = new Date();
    const formattedDate = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now);

    setCalendarDate(now);
    setCurrentDate(
      `${formattedDate.charAt(0).toLocaleUpperCase("pt-BR")}${formattedDate.slice(1)}`,
    );
  }, []);

  const calendarMonth = calendarDate
    ? new Intl.DateTimeFormat("pt-BR", {
        month: "long",
        year: "numeric",
      }).format(calendarDate)
    : "";
  const calendarWeeks = calendarDate ? getCalendarWeeks(calendarDate) : [];

  const moveKanbanTask = (taskId: string, targetColumnId: string) => {
    const sourceColumn = kanbanColumns.find((column) =>
      column.tasks.some((task) => task.id === taskId),
    );
    const targetColumn = kanbanColumns.find(
      (column) => column.id === targetColumnId,
    );
    const task = sourceColumn?.tasks.find((item) => item.id === taskId);

    if (!sourceColumn || !targetColumn || !task || sourceColumn.id === targetColumn.id) {
      return;
    }

    setKanbanColumns((columns) =>
      columns.map((column) => {
        if (column.id === sourceColumn.id) {
          return {
            ...column,
            count: column.count - 1,
            tasks: column.tasks.filter((item) => item.id !== taskId),
          };
        }

        if (column.id === targetColumn.id) {
          return {
            ...column,
            count: column.count + 1,
            tasks: [...column.tasks, task],
          };
        }

        return column;
      }),
    );
    setKanbanAnnouncement(`${task.title} movido para ${targetColumn.title}.`);
  };

  return (
    <Layout
      title="Código Sujo"
      description="Um tutorial reverso de más práticas de programação"
    >
      <main className={styles.home}>
        <section className={styles.hero}>
          <div className={styles.heroNoise} />
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>[ SISTEMA DE CONTENÇÃO // ONLINE ]</p>
            <h1>
              CÓDIGO
              <br />
              <span>SUJO</span>
            </h1>
            <p className={styles.intro}>
              O anti-manual que transforma más práticas em conhecimento útil.
              Entre por sua conta e risco.
            </p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryButton} to="/docs/intro">
                Iniciar contaminação <span>↗</span>
              </Link>
              <a className={styles.textButton} href="#manifesto">
                Ver o manifesto <span>↓</span>
              </a>
            </div>
          </div>
          <div className={styles.coverFrame}>
            <span className={styles.coverLabel}>
              ARQUIVO 001 / LETÍCIA COELHO
            </span>
            <img
              src={coverImage}
              alt="Galáxia roxa com lixo em órbita e um astronauta"
            />
            <img
              className={styles.astronaut}
              src={astronautImage}
              alt="Astronauta flutuando"
            />
            <span className={styles.orbitLine} />
          </div>
          <div className={styles.coordinates}>
            -23.5505° S<br />
            46.6333° W
          </div>
        </section>

        <div className={styles.bug} aria-hidden="true">
          <span>BUG_404</span>◈
        </div>

        <div className={styles.ticker} aria-label="Avisos do Código Sujo">
          <div className={styles.tickerTrack} aria-hidden="true">
            {Array.from({ length: 2 }, (_, index) => (
              <span className={styles.tickerSet} key={index}>
                <b>FUNCIONA NA MINHA MÁQUINA</b>
                <i>✳</i>
                <b>SEM TEMPO PRA TESTES</b>
                <i>✳</i>
                <b>BUGS SÃO FEATURES</b>
                <i>✳</i>
                <b>DEPLOY NA SEXTA</b>
                <i>✳</i>
              </span>
            ))}
          </div>
        </div>

        <section className={styles.dashboard} aria-labelledby="dashboard-title">
          <header className={styles.dashboardHeader}>
            <div>
              <p className={styles.dashboardIndex}>02 / PAINEL DE CONTROLE</p>
              <h2 id="dashboard-title">
                Visão geral do <span>caos.</span>
              </h2>
              <p className={styles.dashboardSubtitle}>
                {currentDate || "Hoje"} — os bugs continuam firmes.
              </p>
            </div>
            <div className={styles.dashboardSearchWrap}>
              <form
                className={styles.dashboardSearch}
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  setShowSearchError(true);
                }}
              >
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  aria-label="Buscar alguma esperança"
                  aria-invalid={showSearchError}
                  aria-describedby={
                    showSearchError ? "search-error" : undefined
                  }
                  placeholder="Buscar alguma esperança..."
                  onChange={(event) => {
                    setShowSearchError(
                      event.currentTarget.value.trim().length > 0,
                    );
                  }}
                />
                <kbd>⌘ K</kbd>
              </form>
              {showSearchError && (
                <p
                  className={styles.dashboardSearchError}
                  id="search-error"
                  role="alert"
                >
                  Erro 500: esperança não encontrada
                </p>
              )}
            </div>
          </header>

          <div className={styles.metricGrid}>
            {[
              {
                label: "BUGS CONHECIDOS",
                value: "2.847",
                note: "+12 esta semana",
                icon: "⌘",
                style: styles.metricViolet,
              },
              {
                label: "ISSUES ABERTAS",
                value: "438",
                note: "+7 nos últimos dias",
                icon: "!",
                style: styles.metricOrange,
              },
              {
                label: "TRANSGRESSÕES",
                value: "91",
                note: "quase normal...",
                icon: "♟",
                style: styles.metricPink,
              },
              {
                label: "ENTREGAS",
                value: "07",
                note: "tecnicamente entregue",
                icon: "↗",
                style: styles.metricAcid,
              },
            ].map((metric) => (
              <article
                className={`${styles.metricCard} ${metric.style}`}
                key={metric.label}
              >
                <div className={styles.metricTop}>
                  <span>{metric.label}</span>
                  <b aria-hidden="true">{metric.icon}</b>
                </div>
                <strong>{metric.value}</strong>
                <small>{metric.note}</small>
              </article>
            ))}
          </div>

          <div className={styles.dashboardSplit}>
            <article
              className={`${styles.dashboardCard} ${styles.burnoutCard}`}
            >
              <div className={styles.panelMeta}>
                <span>STATUS DA EQUIPE</span>
                <b>
                  <i /> AO VIVO
                </b>
              </div>
              <h3>Burnout-o-metro</h3>
              <div className={styles.teamMember}>
                <span className={styles.avatar}>JS</span>
                <span>
                  <strong>João da Silva</strong>
                  <small>Senior Full Stack Overthinker</small>
                </span>
                <span className={styles.memberMood}>ENTREGUE</span>
              </div>
              <div className={styles.meterTrack}>
                <span />
              </div>
              <p className={styles.burnoutNote}>
                56 min em deploy e eu nem comecei a compilar.
                <strong> — tudo sob controle</strong>
              </p>
            </article>

            <article className={`${styles.dashboardCard} ${styles.trendCard}`}>
              <div className={styles.panelMeta}>
                <span>ÚLTIMOS 6 MESES</span>
                <div className={styles.trendLegend}>
                  <span>
                    <i className={styles.violetDot} /> Produtividade
                  </span>
                  <span>
                    <i className={styles.acidDot} /> Gambiarra
                  </span>
                </div>
              </div>
              <h3>Produtividade vs. gambiarra</h3>
              <div
                className={styles.trendChart}
                role="img"
                aria-label="Gráfico: a produtividade cai enquanto a quantidade de gambiarras aumenta"
              >
                <span className={styles.trendGridLine} />
                <span className={styles.trendGridLine} />
                <span className={styles.trendGridLine} />
                <svg
                  viewBox="0 0 500 130"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id="productivityFill"
                      x1="0"
                      x2="0"
                      y1="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--violet)"
                        stopOpacity="0.22"
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--violet)"
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>
                  <path
                    className={styles.productivityArea}
                    d="M0 24 C50 29 62 35 100 37 S160 41 200 53 S270 69 300 76 S370 83 400 90 S460 99 500 107 L500 130 L0 130 Z"
                  />
                  <path
                    className={styles.productivityLine}
                    pathLength={1}
                    d="M0 24 C50 29 62 35 100 37 S160 41 200 53 S270 69 300 76 S370 83 400 90 S460 99 500 107"
                  />
                  <path
                    className={styles.gambiarraLine}
                    pathLength={1}
                    d="M0 111 C50 104 70 100 100 97 S165 91 200 84 S260 67 300 57 S365 45 400 37 S460 26 500 15"
                  />
                </svg>
              </div>
              <div className={styles.trendMonths} aria-hidden="true">
                <span>JAN</span>
                <span>FEV</span>
                <span>MAR</span>
                <span>ABR</span>
                <span>MAI</span>
                <span>JUN</span>
              </div>
            </article>
          </div>

          <div className={`${styles.dashboardSplit} ${styles.contentSplit}`}>
            <article
              className={`${styles.dashboardCard} ${styles.articlesCard}`}
            >
              <div className={styles.panelMeta}>
                <span>CONHECIMENTO DUVIDOSO</span>
                <Link to="/docs/chapters">
                  Ver todos <b>→</b>
                </Link>
              </div>
              <h3>Artigos recentes</h3>
              <div className={styles.articleList}>
                {chapters.map((chapter) => (
                  <Link
                    className={styles.articleLink}
                    key={chapter.number}
                    to={`/docs/chapter-${chapter.number}`}
                  >
                    <span className={styles.articleNumber}>
                      {String(chapter.number).padStart(2, "0")}
                    </span>
                    <div className={styles.articleContent}>
                      <small className={styles.articleChapter}>
                        Capítulo {chapter.number}: {chapter.name}
                      </small>
                      <strong className={styles.articleTitle}>
                        {chapter.summary}
                      </strong>
                    </div>
                    <b className={styles.articleArrow} aria-hidden="true">
                      ›
                    </b>
                  </Link>
                ))}
              </div>
            </article>
            <article
              className={`${styles.dashboardCard} ${styles.calendarCard}`}
            >
              <div className={styles.panelMeta}>
                <span>
                  {calendarMonth
                    ? calendarMonth.toLocaleUpperCase("pt-BR")
                    : "CARREGANDO"}
                </span>
                <div
                  className={styles.calendarArrows}
                  aria-hidden="true"
                  title="Esses botões não funcionam"
                >
                  <span>‹</span>
                  <b>›</b>
                </div>
              </div>
              <h3>Calendário</h3>
              <table
                className={styles.calendar}
                aria-label={
                  calendarMonth
                    ? `Calendário de ${calendarMonth}`
                    : "Calendário carregando"
                }
                aria-busy={!calendarDate}
              >
                <thead>
                  <tr>
                    {[
                      ["D", "Domingo"],
                      ["S", "Segunda-feira"],
                      ["T", "Terça-feira"],
                      ["Q", "Quarta-feira"],
                      ["Q", "Quinta-feira"],
                      ["S", "Sexta-feira"],
                      ["S", "Sábado"],
                    ].map(([day, fullDay]) => (
                      <th scope="col" aria-label={fullDay} key={fullDay}>
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {calendarWeeks.map((week, weekIndex) => (
                    <tr key={weekIndex}>
                      {week.map((date, dayIndex) => (
                        <td key={`${weekIndex}-${dayIndex}`}>
                          <span
                            className={`${styles.calendarDay} ${date.isCurrentMonth ? "" : styles.otherMonthDay}`}
                          >
                            {date.isToday ? (
                              <time
                                className={styles.selectedDay}
                                dateTime={date.dateTime}
                              >
                                {date.day}
                              </time>
                            ) : (
                              date.day
                            )}
                            {date.hasEvent && (
                              <i
                                className={styles.calendarEvent}
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          </div>

          <div className={`${styles.dashboardSplit} ${styles.contentSplit}`}>
            <article className={`${styles.dashboardCard} ${styles.kanbanCard}`}>
              <div className={styles.panelMeta}>
                <span>SPRINT 47 — ATRASADA</span>
                <span className={styles.kanbanTools} aria-hidden="true">
                  ☷　⌕　•••
                </span>
              </div>
              <h3>Kanban da sobrevivência</h3>
              <div className={styles.kanbanColumns}>
                {kanbanColumns.map((column) => (
                  <div
                    className={`${styles.kanbanColumn} ${dropTargetColumnId === column.id ? styles.kanbanColumnDropTarget : ""}`}
                    key={column.id}
                    role="group"
                    aria-label={`${column.title} raia`}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                      setDropTargetColumnId(column.id);
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      moveKanbanTask(
                        event.dataTransfer.getData("text/plain"),
                        column.id,
                      );
                      setDraggedTaskId(null);
                      setDropTargetColumnId(null);
                    }}
                  >
                    <div
                      className={`${styles.kanbanColumnHead} ${column.tone}`}
                    >
                      <span>
                        <i /> {column.title}
                      </span>
                      <small>{column.count}</small>
                    </div>
                    {column.tasks.map((task) => (
                      <div
                        className={`${styles.taskCard} ${draggedTaskId === task.id ? styles.taskCardDragging : ""}`}
                        key={task.id}
                        draggable
                        role="group"
                        aria-label={`${task.title}. Arraste para outra raia ou use Alt + seta esquerda/direita.`}
                        tabIndex={0}
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", task.id);
                          setDraggedTaskId(task.id);
                        }}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDropTargetColumnId(null);
                        }}
                        onKeyDown={(event) => {
                          if (
                            !event.altKey ||
                            (event.key !== "ArrowLeft" &&
                              event.key !== "ArrowRight")
                          ) {
                            return;
                          }

                          event.preventDefault();
                          const currentIndex = kanbanColumns.findIndex((item) =>
                            item.tasks.some(
                              (kanbanTask) => kanbanTask.id === task.id,
                            ),
                          );
                          const targetColumn =
                            kanbanColumns[
                              currentIndex +
                                (event.key === "ArrowRight" ? 1 : -1)
                            ];

                          if (targetColumn) {
                            moveKanbanTask(task.id, targetColumn.id);
                          }
                        }}
                      >
                        <small className={column.tone}>URGENTE</small>
                        <strong>{task.title}</strong>
                        <span className={styles.taskMeta}>
                          {task.estimate}　·　JS
                        </span>
                      </div>
                    ))}
                    <div className={styles.addTaskWrap}>
                      <button
                        className={styles.addTask}
                        type="button"
                        aria-expanded={problemErrorColumn === column.title}
                        aria-describedby={
                          problemErrorColumn === column.title
                            ? `add-problem-error-${column.title.toLowerCase().replace(" ", "-")}`
                            : undefined
                        }
                        onClick={() =>
                          setProblemErrorColumn((activeColumn) =>
                            activeColumn === column.title ? null : column.title,
                          )
                        }
                      >
                        ＋ Adicionar problema
                      </button>
                      {problemErrorColumn === column.title && (
                        <span
                          className={styles.addProblemError}
                          id={`add-problem-error-${column.title.toLowerCase().replace(" ", "-")}`}
                          role="alert"
                        >
                          essa feature vai ser feita em algum momento
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className={styles.visuallyHidden} aria-live="polite">
                {kanbanAnnouncement}
              </p>
            </article>

            <article className={`${styles.dashboardCard} ${styles.agendaCard}`}>
              <div className={styles.panelMeta}>
                <span>HOJE, INFELIZMENTE</span>
                <span aria-hidden="true">▣</span>
              </div>
              <h3>Agenda do dia</h3>
              <ol className={styles.agendaList}>
                {[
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
                ].map(({ time, title, note, lunch }) => (
                  <li
                    className={lunch ? styles.lunchItem : undefined}
                    key={time}
                  >
                    <time>{time}</time>
                    <span>
                      <strong>{title}</strong>
                      <small>{note}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <div className={styles.agendaAlert}>
                <span>1 BUG CRÍTICO ATIVO</span>
                <b>↗ DETALHES</b>
              </div>
            </article>
          </div>
        </section>

        <footer className={styles.stampFooter}>
          <span>FIM DA TRANSMISSÃO // 2026</span>
          <img src={stampImage} alt="Selo de aprovação Go Horse" />
          <span>
            APROVADO PELO COMITÊ
            <br />
            DE MÁS DECISÕES
          </span>
        </footer>
      </main>
    </Layout>
  );
}
