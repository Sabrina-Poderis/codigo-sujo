---
sidebar_position: 11
id: capitulo-10
slug: chapter-10
title: "📖 Capítulo 10 – Programação Orientada a Gambiarra"
sidebar_label: "Capítulo 10 – POG"
---

> Adote a filosofia POG.

# 🗑️ Programação Orientada a Gambiarra

Uma gambiarra é temporária até alguém descobrir que ela começou a enviar faturamento para a conta bancária errada ou então derrubar um avião.

Este capítulo é dedicado às soluções que resolvem o problema imediato sem investigar a causa, alteram o comportamento pela exceção e transformam o prazo de sexta-feira em uma arquitetura permanente.

## ℹ️ Introdução

**Programação Orientada a Gambiarra**, ou POG, é a prática de fazer uma solução funcionar por meio de atalhos não planejados. Ela pode usar um `try/catch` vazio, um valor especial, uma alteração manual no banco ou uma condição adicionada apenas para um cliente específico.

A prática costuma surgir sob pressão. Uma integração ainda não está pronta, o deploy precisa acontecer hoje e o bug só ocorre em um ambiente que ninguém consegue reproduzir. A solução rápida parece preferível à inexistência de solução.

Quem adota POG argumenta que o sistema precisa continuar atendendo o negócio enquanto uma correção definitiva é planejada. O argumento seria válido se a gambiarra tivesse prazo, dono e visibilidade. Na maioria dos casos, ela ganha status de configuração oficial e continua viva por anos.

Uma solução temporária funciona até adquirir dependentes. Depois ela vira requisito e qualquer tentativa de removê-la vira uma reunião de impacto.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### O cliente especial no código

Uma correção isolada começa como exceção para uma integração antiga e vira uma condição de domínio sem explicação.

```typescript
function calculateInvoice(
  customerId: string,
  amount: number,
) {
  if (customerId === "cliente-42") {
    return amount * 0.99;
  }

  return amount;
}
```

O código resolve o problema daquele cliente, mas não existe uma regra que explique por que o identificador tem esse desconto. Se o cliente mudar de plano, trocar de ambiente ou migrar de conta, a exceção continua ou desaparece sem relação com o contrato.

Também fica impossível testar todas as combinações futuras. Um novo cliente com o mesmo acordo precisará de outro `if`, outra variável ou outra desculpa.

### O timeout corrigido por tentativa

Um método que falha esporadicamente recebe uma repetição agressiva sem limite, atraso ou observação.

```typescript
async function sendReport(report: object) {
  while (true) {
    try {
      await fetch("/reports", {
        method: "POST",
        body: JSON.stringify(report),
      });

      return;
    } catch {
      // tenta de novo
    }
  }
}
```

Se o endpoint estiver indisponível, o loop consome recursos enquanto mantém a promessa sem prazo. Se o mesmo relatório foi parcialmente recebido antes de falhar, outra tentativa pode duplicar o envio.

A gambiarra não diferencia erro temporário de erro permanente. Ela transforma uma operação comercial em um ciclo infinito com aparência de persistência.

### Campos de compatibilidade sem fim

Uma API antiga é mantida por meio de campos que não têm relação com o domínio atual.

```typescript
type Customer = {
  id: string;
  name: string;
  legacyName?: string;
  legacyEnabled?: boolean;
  oldField?: string;
  __version?: number;
};

function getCustomerName(customer: Customer) {
  if (customer.legacyEnabled) {
    return customer.legacyName ?? customer.name;
  }

  return customer.name;
}
```

Os campos mostram que existe compatibilidade, mas não mostram qual versão é suportada, quando ela será removida ou qual integrações ainda precisam dela.

Cada novo consumidor precisa conhecer as combinações possíveis. O objeto que deveria representar um cliente passa a representar a história de todas as versões da API.

### SQL corrigido pela propriedade

Em vez de investigar um contrato, o sistema adapta o resultado fora da camada responsável.

```typescript
async function findActiveOrders() {
  const orders = await database.query(`
    SELECT * FROM orders
  `);

  return orders
    .filter((order) => order.status !== "CANCELLED")
    .filter((order) => order.status !== null)
    .filter((order) => order.deletedAt === null);
}
```

A consulta busca todos os pedidos e a aplicação tenta corrigir o resultado. Isso pode consumir mais dados, ignorar índices e produzir um resultado diferente de uma consulta com filtro no banco.

A gambiarra também pode depender do formato dos dados. Se `deletedAt` vier como string vazia ou `status` vier em caixa alta, o filtro deixa de representar o comportamento esperado.

### Datas corrigidas manualmente

Uma diferença de fuso é tratada como um número de ajuste espalhado pela aplicação.

```typescript
function calculateDueDate(createdAt: string) {
  const date = new Date(createdAt);
  date.setHours(date.getHours() - 3);
  date.setDate(date.getDate() + 30);
  return date;
}
```

O ajuste fixa uma parte da aplicação em uma localidade. Horário de verão, UTC e datas criadas em outra região podem produzir resultados inesperados.

O problema não foi corrigido: o sistema ganhou uma informação ambígua e uma transformação que pode precisar ser revertida em outro fluxo.

---

## 🧹 Por que isso é um problema?

Gambiarras resolvem casos isolados enquanto tornam o sistema menos previsível.

Os principais problemas são:

- **Comportamento implícito:** uma condição especial não é uma regra documentada.
- **Acoplamento oculto:** o código passa a depender de IDs, datas e ambientes específicos.
- **Risco de duplicação:** cada cliente ou integração recebe sua própria exceção.
- **Loops e retry incorretos:** operações falham ou se repetem sem limites.
- **Estado inconsistente:** uma tentativa pode aplicar parcialmente uma mudança.
- **Segurança frágil:** regras ocultas podem ser usadas fora do contexto original.
- **Depuração longa:** incidentes exigem conhecer atalhos históricos.
- **Manutenção indefinida:** a dívida não tem prazo ou responsável.
- **Migração difícil:** remover a exceção pode quebrar um consumidor desconhecido.

A prática viola conceitos importantes:

1. **Explícitude:** regras especiais devem ser modeladas e documentadas.
2. **Idempotência:** repetir uma operação não deve produzir efeitos duplicados.
3. **Observabilidade:** retries e falhas precisam ser medidos.
4. **Separação:** compatibilidade não deve se espalhar pelo domínio.
5. **Responsabilidade:** soluções temporárias precisam de prazo e rastreamento.

> A gambiarra foi chamada de provisória quando entrou. Agora ela é provisória há tempo suficiente para aposentar do INSS.

## ✅ O jeito certo de fazer

O jeito certo é resolver a causa ou modelar explicitamente uma exceção temporária com prazo e observação.

Para clientes especiais, use configuração ou entidade de domínio:

```typescript
type PricingPlan = {
  id: string;
  discountRate: number;
};

function calculateInvoice(
  plan: PricingPlan,
  amount: number,
): number {
  return amount * (1 - plan.discountRate);
}
```

O identificador não precisa conhecer a regra. O plano possui um contrato claro e pode ser alterado sem novas condições no código.

### Retries com limite e atraso

Para operações temporariamente falhas, use limite, atraso e identificação de operação:

```typescript
async function sendReport(
  report: object,
  options = { attempts: 3, delayMs: 500 },
) {
  for (let attempt = 1; attempt <= options.attempts; attempt++) {
    try {
      const response = await fetch("/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (attempt === options.attempts) {
        throw error;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, options.delayMs * attempt),
      );
    }
  }

  throw new Error("Falha ao enviar relatório");
}
```

O retry é limitado e usa uma chave que ajuda o servidor a evitar processamento duplicado. Em APIs reais, a chave deveria representar a intenção da operação, não ser criada para cada tentativa, ou o servidor ainda poderá executar duas operações diferentes.

### Compatibilidade isolada

Compatibilidade pode existir em um adaptador, não espalhada pelo domínio:

```typescript
type CurrentCustomer = {
  id: string;
  name: string;
};

type LegacyCustomerResponse = {
  id: string;
  nome_legado: string;
};

function toCurrentCustomer(
  legacy: LegacyCustomerResponse,
): CurrentCustomer {
  return {
    id: legacy.id,
    name: legacy.nome_legado,
  };
}
```

O sistema atual não recebe campos `legacyName`, `oldField` ou flags sem contexto. Quando o adaptador deixa de ser necessário, ele pode ser removido isoladamente.

### Datas com modelos seguros

Use UTC internamente e representação local apenas na interface:

```typescript
function calculateDueDate(
  createdAt: Date,
  daysUntilDue: number,
): Date {
  const dueDate = new Date(createdAt);
  dueDate.setUTCDate(
    dueDate.getUTCDate() + daysUntilDue,
  );
  return dueDate;
}
```

Para internacionalização, use `Intl.DateTimeFormat` na camada de apresentação:

```typescript
function formatDueDate(
  dueDate: Date,
  locale: string,
  timeZone: string,
) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone,
  }).format(dueDate);
}
```

O valor não depende de uma correção manual por processo.

Cuidados recomendados:

- Defina uma tarefa ou issue para toda solução temporária.
- Escolha uma data de revisão e um responsável.
- Exponha temporariedade em métricas e logs.
- Modele exceções como dados, não como IDs espalhados.
- Use retries limitados e idempotência.
- Isole compatibilidade em adaptadores.
- Mantenha dados sensíveis fora de logs e mensagens.
- Antes de remover uma gambiarra, confirme consumidores externos.

Uma solução temporária pode ser aceitável. O segredo é não deixar que o “temporário” seja seu único requisito de arquitetura.

## 📚 Referências

- Microsoft, **Retry guidance for Azure services** — recomendações sobre backoff, limites e falhas transitórias. [Acessar documentação](https://learn.microsoft.com/azure/architecture/best-practices/retry-service-specific-errors)
- AWS, **Timeout, retry, and backoff with jitter** — orientações sobre retries e prevenção de contenção. [Acessar documentação](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
- MDN, **Date** — documentação oficial sobre criação e manipulação segura de datas em JavaScript. [Acessar documentação](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Date)
- MDN, **Intl.DateTimeFormat** — documentação oficial para apresentação localizada de datas. [Acessar documentação](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat)
- Martin Fowler, **Strangler Fig Application** — padrão para substituir sistemas legados de forma gradual. [Acessar artigo](https://martinfowler.com/bliki/StranglerFigApplication.html)

---
