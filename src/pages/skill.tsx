import type { ReactNode } from "react";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";

import styles from "./skill.module.css";

const repositoryBase =
  "https://github.com/Sabrina-Poderis/codigo-sujo/blob/main";

const skillUrl =
  `${repositoryBase}/.github/skills/dirty-code-senior-review/SKILL.md`;
const agentUrl =
  `${repositoryBase}/.github/agents/dirty-code-senior-reviewer.agent.md`;

export default function ReviewSenior(): ReactNode {
  return (
    <Layout
      title="Dirty Code Senior Review"
      description="Revisa merge requests como um senior e relaciona cada erro a uma prática de Código Sujo."
    >
      <main className={styles.page}>
        <section className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>
              [ NOVA SKILL // COPILOT // DIRTY CODE SENIOR REVIEW ]
            </p>
            <h1>
              REVISOR DO
              <br />
              <span>CÓDIGO SUJO</span>
            </h1>
            <p>
              Encontre defeitos reais antes do merge. Receba a categoria,
              a prática suja correspondente e uma correção objetiva — com
              humor suficiente para tornar o code review suportável.
            </p>
            <div className={styles.actions}>
              <a
                className={styles.primaryButton}
                href={skillUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir a skill <span>↗</span>
              </a>
              <a
                className={styles.secondaryButton}
                href={agentUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir o agente <span>↗</span>
              </a>
            </div>
          </div>

          <aside className={styles.terminal} aria-label="Exemplo da revisão">
            <div className={styles.terminalHead}>
              <span>SR-MR-REVIEWER</span>
              <span>ONLINE</span>
            </div>
            <code className={styles.terminalCommand}>
              $ dirty-code senior-review merge-request
            </code>
            <strong>[BLOQUEANTE] CONCORRÊNCIA · POG</strong>
            <p>
              O retry tenta infinitamente. O endpoint chama isso de timeout;
              o sistema chama isso de plano de aposentadoria.
            </p>
            <small>Correção: limite, backoff e identificador de correlação.</small>
          </aside>
        </section>

        <section className={styles.content}>
          <header className={styles.sectionHead}>
            <div>
              <p className={styles.sectionIndex}>01 / COMO FUNCIONA</p>
              <h2>
                Menos opinião.<br />
                <span>Mais evidência.</span>
              </h2>
            </div>
          </header>

          <div className={styles.grid}>
            <article className={styles.card}>
              <span className={styles.cardNumber}>01</span>
              <h3>Confirma antes de apontar</h3>
              <p>
                O agente lê o diff completo, o contexto, os testes e as
                interfaces públicas antes de declarar um problema.
              </p>
            </article>
            <article className={styles.card}>
              <span className={styles.cardNumber}>02</span>
              <h3>Classifica o defeito</h3>
              <p>
                Cada achado combina categoria técnica, severidade e prática
                suja documentada por este projeto.
              </p>
            </article>
            <article className={styles.card}>
              <span className={styles.cardNumber}>03</span>
              <h3>Corrige sem humilhar</h3>
              <p>
                O comentário é seco e passivo-agressivo na medida certa,
                apontando para o código e nunca para a pessoa.
              </p>
            </article>
          </div>

          <div className={styles.installSection}>
            <article className={styles.installCard}>
              <p className={styles.sectionIndex}>02 / INSTALAÇÃO</p>
              <h3>Ative no VS Code</h3>
              <ol className={styles.steps}>
                <li>
                  <strong>1. Copie os arquivos</strong>
                  <p>
                    Coloque a skill em
                    <code>.github/skills/dirty-code-senior-review/</code>
                    e o agente em
                    <code>.github/agents/</code>.
                  </p>
                </li>
                <li>
                  <strong>2. Solicite a revisão</strong>
                  <p>
                    Peça ao Copilot para “revisar este merge request com o
                    agente dirty-code-senior-reviewer”.
                  </p>
                </li>
                <li>
                  <strong>3. Inclua o diff</strong>
                  <p>
                    Informe o branch, PR ou selecione as alterações abertas
                    para o agente analisar.
                  </p>
                </li>
              </ol>
              <code className={styles.codeBlock}>
                {`Revisar este merge request com o
Dirty Code Senior Review.
Priorizar defeitos reais e relacionar cada
problema à prática suja correspondente.`}
              </code>
            </article>

            <article className={styles.findingCard}>
              <p className={styles.sectionIndex}>03 / FORMATO</p>
              <h3>O que um comentário deve entregar</h3>
              <div className={styles.findingExample}>
                <strong>IMPORTANTE · CONTRATO/API · DEPENDÊNCIA CIRCULAR</strong>
                <h4>Local: src/services/order.ts:42</h4>
                <p>
                  <strong>Problema:</strong> O módulo importa o usuário, que
                  por sua vez importa o módulo de pedido.
                </p>
                <p>
                  <strong>Correção:</strong> Inverter a dependência ou extrair
                  uma interface mínima de leitura de cliente.
                </p>
                <blockquote>
                  “Dois módulos unidos pelo ciclo não estão desacoplados.
                  Estão apenas esperando juntos pela inicialização.”
                </blockquote>
              </div>
            </article>
          </div>

          <div className={styles.files}>
            <a
              className={styles.fileLink}
              href={skillUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>
                <strong>SKILL.md</strong>
                <small>Taxonomia, severidade e fluxo de revisão</small>
              </span>
              <b>↗</b>
            </a>
            <a
              className={styles.fileLink}
              href={agentUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>
                <strong>dirty-code-senior-reviewer.agent.md</strong>
                <small>Perfil e instruções adicionais do agente</small>
              </span>
              <b>↗</b>
            </a>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>FIM DA TRANSMISSÃO // REVIEW 001</span>
          <Link to="/">Voltar para o caos ←</Link>
        </footer>
      </main>
    </Layout>
  );
}
