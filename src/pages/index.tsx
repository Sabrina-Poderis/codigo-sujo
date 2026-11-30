import { useState, type ReactNode } from "react";
import Link from "@docusaurus/Link";
import useBaseUrl from "@docusaurus/useBaseUrl";
import Layout from "@theme/Layout";

import styles from "./index.module.css";

export default function Home(): ReactNode {
  const [showSearchError, setShowSearchError] = useState(false);
  const coverImage = useBaseUrl("img/book_cover_leticia_coelho.jpeg");
  const astronautImage = useBaseUrl("img/dirty_code_11.svg");
  const stampImage = useBaseUrl("img/go-horse.jpg");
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
                Quarta-feira, 14 de maio — os bugs continuam firmes.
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
                  aria-describedby={showSearchError ? "search-error" : undefined}
                  placeholder="Buscar alguma esperança..."
                  onChange={(event) => {
                    setShowSearchError(event.currentTarget.value.trim().length > 0);
                  }}
                />
                <kbd>⌘ K</kbd>
              </form>
              {showSearchError && (
                <p className={styles.dashboardSearchError} id="search-error" role="alert">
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
            <article className={`${styles.dashboardCard} ${styles.burnoutCard}`}>
              <div className={styles.panelMeta}>
                <span>STATUS DA EQUIPE</span>
                <b><i /> AO VIVO</b>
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
                  <span><i className={styles.violetDot} /> Produtividade</span>
                  <span><i className={styles.acidDot} /> Gambiarra</span>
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
                <svg viewBox="0 0 500 130" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="productivityFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--violet)" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="var(--violet)" stopOpacity="0" />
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
                <span>JAN</span><span>FEV</span><span>MAR</span><span>ABR</span><span>MAI</span><span>JUN</span>
              </div>
            </article>
          </div>

          <div className={`${styles.dashboardSplit} ${styles.contentSplit}`}>
            <article className={`${styles.dashboardCard} ${styles.articlesCard}`}>
              <div className={styles.panelMeta}>
                <span>CONHECIMENTO DUVIDOSO</span>
                <Link to="/docs/chapters">Ver todos <b>→</b></Link>
              </div>
              <h3>Artigos recentes</h3>
              <div className={styles.articleList}>
                <Link to="/docs/chapter-1">
                  <span>01</span>
                  <div><small>ARQUITETURA</small><strong>Singleton global: uma história de amor e acoplamento</strong></div>
                  <small className={styles.articleDate}>8 min de arrependimento</small>
                  <b aria-hidden="true">›</b>
                </Link>
                <Link to="/docs/chapters">
                  <span>02</span>
                  <div><small>CARREIRA</small><strong>Como parecer ocupado enquanto o build roda</strong></div>
                  <small className={styles.articleDate}>5 min de arrependimento</small>
                  <b aria-hidden="true">›</b>
                </Link>
                <Link to="/docs/chapters">
                  <span>03</span>
                  <div><small>CÓDIGO</small><strong>A arte de nomear variáveis como x, xx e final2</strong></div>
                  <small className={styles.articleDate}>11 min de arrependimento</small>
                  <b aria-hidden="true">›</b>
                </Link>
              </div>
            </article>

            <article className={`${styles.dashboardCard} ${styles.calendarCard}`}>
              <div className={styles.panelMeta}>
                <span>MAIO 2025</span>
                <div className={styles.calendarArrows} aria-hidden="true">
                  <span>‹</span><b>›</b>
                </div>
              </div>
              <h3>Calendário</h3>
              <table className={styles.calendar} aria-label="Calendário de maio de 2025">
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
                    ].map(([day, fullDay]) => <th scope="col" aria-label={fullDay} key={fullDay}>{day}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      { day: "27", muted: true },
                      { day: "28", muted: true },
                      { day: "29", muted: true },
                      { day: "30", muted: true },
                      { day: "1" },
                      { day: "2" },
                      { day: "3" },
                    ],
                    [
                      { day: "4" },
                      { day: "5", event: true },
                      { day: "6" },
                      { day: "7" },
                      { day: "8" },
                      { day: "9", event: true },
                      { day: "10" },
                    ],
                    [
                      { day: "11" },
                      { day: "12" },
                      { day: "13", event: true },
                      { day: "14" },
                      { day: "15" },
                      { day: "16" },
                      { day: "17" },
                    ],
                    [
                      { day: "18" },
                      { day: "19" },
                      { day: "20", event: true },
                      { day: "21" },
                      { day: "22" },
                      { day: "23" },
                      { day: "24" },
                    ],
                    [
                      { day: "25" },
                      { day: "26" },
                      { day: "27" },
                      { day: "28" },
                      { day: "29" },
                      { day: "30" },
                      { day: "31" },
                    ],
                  ].map((week, weekIndex) => (
                    <tr key={weekIndex}>
                      {week.map((date, dayIndex) => (
                        <td key={`${weekIndex}-${dayIndex}`}>
                          <span className={`${styles.calendarDay} ${date.muted ? styles.otherMonthDay : ""}`}>
                            {date.day === "14"
                              ? <time className={styles.selectedDay} dateTime="2025-05-14">{date.day}</time>
                              : date.day}
                            {date.event && <i className={styles.calendarEvent} aria-hidden="true" />}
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
                <span className={styles.kanbanTools} aria-hidden="true">☷　⌕　•••</span>
              </div>
              <h3>Kanban da sobrevivência</h3>
              <div className={styles.kanbanColumns}>
                {[
                  {
                    title: "TO DO",
                    count: "12",
                    tone: styles.todoTone,
                    tasks: ["Refatorar o legado todo", "Resolver o bug “intermitente”"],
                  },
                  {
                    title: "DOING",
                    count: "4",
                    tone: styles.doingTone,
                    tasks: ["Ajuste rápido em produção", "Documentar depois"],
                  },
                  {
                    title: "DONE",
                    count: "1",
                    tone: styles.doneTone,
                    tasks: ["Criar o board"],
                  },
                ].map((column) => (
                  <div className={styles.kanbanColumn} key={column.title}>
                    <div className={`${styles.kanbanColumnHead} ${column.tone}`}>
                      <span><i /> {column.title}</span><small>{column.count}</small>
                    </div>
                    {column.tasks.map((task, index) => (
                      <div className={styles.taskCard} key={task}>
                        <small className={column.tone}>URGENTE</small>
                        <strong>{task}</strong>
                        <span className={styles.taskMeta}>{index === 0 ? "4h" : "1d"}　·　JS</span>
                      </div>
                    ))}
                    <span className={styles.addTask}>＋ Adicionar problema</span>
                  </div>
                ))}
              </div>
            </article>

            <article className={`${styles.dashboardCard} ${styles.agendaCard}`}>
              <div className={styles.panelMeta}>
                <span>HOJE, INFELIZMENTE</span>
                <span aria-hidden="true">▣</span>
              </div>
              <h3>Agenda do dia</h3>
              <ol className={styles.agendaList}>
                {[
                  ["09:00", "Daily do pré-daily", "O alinhamento antes do alinhamento"],
                  ["10:30", "Alinhamento do alinhamento", "30 min que poderiam ser um e-mail"],
                  ["13:00", "Comitê de sobrevivência", "Pauta: continuar sobrevivendo"],
                  ["15:30", "Revisar por que nada mudou", "A resposta é sempre dependências"],
                ].map(([time, title, note], index) => (
                  <li className={styles[`agendaTone${index + 1}`]} key={time}>
                    <time>{time}</time>
                    <span><strong>{title}</strong><small>{note}</small></span>
                  </li>
                ))}
              </ol>
              <div className={styles.agendaAlert}>
                <span>1 BUG CRÍTICO ATIVO</span><b>↗ DETALHES</b>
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
