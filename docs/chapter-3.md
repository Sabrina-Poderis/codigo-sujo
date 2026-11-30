---
sidebar_position: 4
id: capitulo-3
slug: chapter-3
title: "📖 Capítulo 3 – 100 (sem) Comentários"
sidebar_label: "Capítulo 3 – 100 (sem) Comentários"
---

> Nada melhor do que um comentário dizendo o óbvio.

# 🙄 100 (sem) Comentários

O comentário era para explicar o que o código não conseguia dizer. Em vez disso, às vezes ele descreve o que o código acabou de fazer, repete uma assinatura, apresenta a história de uma correção ou registra uma desculpa que ficou velha antes do próximo deploy.

Este capítulo é sobre a arte de usar comentários em excesso, escrever comentários obsoletos e transformar documentação em um guia turístico para decisões que o código nunca conseguiu expressar. Quando a explicação é mais importante que a implementação, o bug também ganha outra camada para se esconder.

## ℹ️ Introdução

Comentários são textos inseridos no código para comunicar intenção, contexto ou exceções que não ficam evidentes na implementação. **Comentários úteis** podem explicar uma regra de negócio incomum, justificar uma restrição técnica ou alertar sobre uma consequência que não seria descoberta pela leitura superficial.

A prática do excesso nasce da boa intenção de ajudar a próxima pessoa. O problema é que o comentário passa a compensar nomes ruins, funções confusas e decisões sem explicação. “Depois eu refatoro” vira “depois eu explico”, e o comentário assume que a implementação está acima de qualquer dúvida.

Comentários em excesso parecem uma boa ideia porque produzem uma sensação imediata de documentação. Cada linha recebe uma tradução; cada `if` ganha um pequeno relato. O código continua confuso, mas agora confuso em duas linguagens.

Nada impede que o comentário esteja errado. Ele não é executado, não recebe cobertura de testes e não produz erro de compilação quando contradiz o comportamento. Quando a mudança acontece sem atualizar a explicação, o código passa a contar duas versões da verdade.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### O comentário que translitera o código

Nada explica uma ação melhor do que repetir exatamente o que acaba de ser escrito, preferencialmente em frases tão vagas quanto o código.

```typescript
// Incrementa o contador
contador++;

// Verifica se o usuário existe
if (usuario) {
  // Executa a próxima ação
  proximaAcao();
}

// Retorna o resultado
return resultado;
```

Esses comentários não acrescentam contexto. Eles traduzem instruções simples para português, como uma legenda que informa que um personagem abriu a porta enquanto a câmera mostra o personagem abrindo a porta.

Quando o código muda, o comentário pode continuar falando da primeira versão. `contador++` vira `contador += lote`, mas o comentário “incrementa o contador” continua tecnicamente certo e conceitualmente insuficiente.

### O comentário que serve de lápide

Código comentado é o modo mais elegante de manter um exército de soldados mortos dentro do repositório. Afinal, alguém pode precisar da versão antiga em breve — provavelmente no mesmo nível de necessidade em que alguém precisa dos anexos de uma conta de 2017.

```typescript
async function salvarPedido(pedido: Pedido) {
  // const pedidoNormalizado = normalizarPedidoLegado(pedido);
  // pedidoNormalizado.status = "PENDENTE";
  // await pedidoRepository.salvar(pedidoNormalizado);

  await pedidoRepository.salvar(pedido);
}
```

O trecho antigo não é compilado, não é testado e não pertence à documentação publicada. Ele existe apenas para ocupar espaço, gerar dúvidas e atrapalhar qualquer busca por `pedidoRepository`.

O código comentado também não informa por que foi desativado. O próximo desenvolvedor precisa descobrir se o bloco foi substituído, abandonado por falhar em produção ou simplesmente removido do mundo por razões pessoais.

### O comentário que explica o nome e admite a derrota

Quando o nome é ambíguo, a equipe às vezes escreve um comentário como se fosse uma função de resgate.

```typescript
// Processa os dados importantes do cliente
function processar(dados: ClienteData) {
  // data é a resposta da API
  const data = dados;

  // Calcula o valor de cada item
  let valor = 0;

  for (const item of data.items) {
    // Multiplica preço pela quantidade
    valor += item.preco * item.quantidade;
  }

  return valor;
}
```

Aqui o comentário tenta dar dignidade a nomes vagos. Porém, `processar` continua processando, `dados` continua dados e `valor` continua sem informar se representa subtotal, desconto ou total final.

Comentários dessa espécie são um sintoma. Em vez de explicar melhor o nome, a equipe está pagando aluguel em cima de uma abstração ruim.

### O comentário como tutorial de integração

Alguns comentários são necessários para explicar uma API ou uma regra externa. Outros são apenas a transcrição integral da documentação que já existe no portal do fornecedor.

```typescript
// Faz uma requisição POST para a rota /payments
// Envia o corpo da requisição em JSON
// Aguarda a resposta
// Se deu certo, pega o ID
// Retorna o ID
async function criarPagamento(dados: object) {
  const resposta = await fetch("/payments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });

  const corpo = await resposta.json();
  return corpo.id;
}
```

A sequência é visível no código. O comentário não informa quais dados são obrigatórios, quais falhas podem acontecer, por que o endpoint não deve ser chamado sem uma autorização ou qual é o significado do identificador retornado.

O resultado é uma documentação duplicada. Qualquer mudança no método HTTP, no formato da resposta ou no tratamento de erro exige atualizar o bloco inteiro.

### O TODO sem prazo nem responsável

O comentário `TODO` é uma promessa com aparência de tarefa. Quando não existe referência, responsável ou prazo, ele vira mobiliário permanente.

```typescript
// TODO: melhorar isso
function calcularDesconto(cliente: Cliente, pedido: Pedido) {
  if (cliente.tipo === "VIP") {
    return pedido.total * 0.2;
  }

  // TODO: verificar regra de 2023
  return pedido.total * 0.05;
}
```

O que precisa melhorar? Qual é a regra nova? A regra antiga é segura? Quem decidiu esse desconto? “Melhorar” não define uma mudança e “verificar” não informa como resolvê-la.

No fim, o comentário serve como atestado da dívida técnica, mas não paga a dívida. Dependendo da versão da equipe, ele pode ser ignorado por lint, build e code review ao mesmo tempo.

---

## 🧹 Por que isso é um problema?

Comentários podem ser úteis, mas seu excesso ou desatualização introduz problemas reais:

- **Documentação duplicada:** comentários repetem o código e precisam ser mantidos independentemente dele.
- **Informação obsoleta:** ao mudar a implementação sem alterar o comentário, o repositório passa a conter instruções falsas.
- **Ruído visual:** comentários excessivos dificultam identificar decisões, blocos e regras importantes.
- **Nomeação insuficiente:** comentários compensam temporariamente nomes ambíguos ou funções sem responsabilidade clara.
- **Código morto persistente:** blocos comentados deixam alternativas antigas, dependências e sintaxes obsoletas no repositório.
- **Falsa sensação de documentação:** nenhum comentário substitui testes, nomes precisos e documentação versionada.
- **Busca menos confiável:** referências antigas continuam aparecendo em pesquisas, mesmo sem fazer parte do programa executável.
- **Risco de manutenção:** dois desenvolvedores podem fazer alterações em locais diferentes acreditando que cada uma confirma a outra.

A prática também prejudica princípios importantes:

1. **Fonte única de verdade:** a implementação e o comentário precisam representar o mesmo comportamento.
2. **Intenção explícita:** bons nomes devem reduzir a necessidade de traduzir instruções óbvias.
3. **Código executável como especificação:** regras sem testes podem divergir da explicação a qualquer momento.
4. **Custos de manutenção:** toda instrução textual é um ativo que precisa ser criado, revisado e atualizado.

O problema não é comentar. É usar comentário como alívio para decisões que deveriam ser expressas no código, ou como arquivo de versões descartadas.

> Um comentário errado não é neutro: ele afirma com confiança o que o compilador não conseguiu verificar.

## ✅ O jeito certo de fazer

Escreva comentários para explicar **por que** uma decisão existe, não para repetir **o que** o código executa. Prefira nomes claros, funções coesas e tipos que expressem a intenção.

No caso da transcrição de uma operação, o comentário pode ser removido e o nome da função pode transmitir o comportamento:

```typescript
function incrementCounter(counter: number): number {
  return counter + 1;
}
```

Se existe uma regra não óbvia, o comentário pode ser curto e justificar a exceção:

```typescript
function calculateRefundDays(
  paymentDate: Date,
  cancellationDate: Date,
): number {
  // The chargeback deadline includes weekends in this legacy contract.
  const deadlineInDays = 30;

  const elapsedMilliseconds =
    cancellationDate.getTime() - paymentDate.getTime();

  const elapsedDays = Math.floor(
    elapsedMilliseconds / (1000 * 60 * 60 * 24),
  );

  return Math.max(0, deadlineInDays - elapsedDays);
}
```

O comentário explica uma exceção de domínio que não seria deduzida apenas pelos nomes. Ele não repete o cálculo.

Para entradas externas, a documentação mais útil é do formato, das falhas e das decisões da integração:

```typescript
type CreatePaymentInput = {
  amountInCents: number;
  currency: "BRL";
};

async function createPayment(
  input: CreatePaymentInput,
): Promise<{ paymentId: string }> {
  const response = await fetch("/payments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Payment creation failed: ${response.status}`);
  }

  const result = await response.json();

  if (typeof result.id !== "string") {
    throw new Error("Payment response has an invalid identifier");
  }

  return { paymentId: result.id };
}
```

O tipo `CreatePaymentInput` documenta o contrato de entrada. A função verifica falha HTTP e o formato da resposta. Não existe comentário dizendo “faz uma requisição POST”, porque isso já é visível no código.

### Comentários de negócio e alternativas

Nem todo contexto cabe em um nome. Em vez de escrever comentários longos antes de uma decisão complexa, considere estas opções:

- Extraia uma função chamada pela regra de domínio.
- Crie um tipo que represente o estado correto.
- Use uma tabela ou uma estratégia quando existem muitos casos.
- Registre a justificativa em uma issue ou em documentação técnica versionada.
- Adicione testes que expressem o comportamento esperado.
- Use comentários curtos apenas para contexto que não pode ser inferido pelo código.

Por exemplo, uma regra baseada em um contrato externo pode ganhar testes além do comentário:

```typescript
function isInsideLegacyChargebackDeadline(
  elapsedDays: number,
  includesWeekends: boolean,
): boolean {
  if (includesWeekends) {
    return elapsedDays <= 30;
  }

  return elapsedDays <= 22;
}
```

O teste explicita a diferença entre os contratos:

```typescript
describe("isInsideLegacyChargebackDeadline", () => {
  it("includes weekends in the 30-day legacy deadline", () => {
    expect(
      isInsideLegacyChargebackDeadline(30, true),
    ).toBe(true);
  });

  it("uses 22 weekdays in the standard deadline", () => {
    expect(
      isInsideLegacyChargebackDeadline(22, false),
    ).toBe(true);
  });
});
```

### Como manter comentários úteis

- Comente decisões não óbvias e suas restrições.
- Não comente sintaxe, retorno ou fluxo perfeitamente visível.
- Use nomes que tornam comentários rotineiros desnecessários.
- Delete código morto em vez de deixá-lo comentado.
- Transforme `TODO` em uma tarefa rastreável com contexto e responsável.
- Revise comentários nas mudanças que alteram o comportamento.
- Prefira documentação versionada para contratos extensos e diagramas.
- Mantenha o comentário próximo da regra que ele explica.

Comentários não precisam ser proibidos. Precisam justificar seu custo de manutenção.

---

## 📚 Referências

- Robert C. Martin, **Clean Code: A Handbook of Agile Software Craftsmanship** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship/P200000009529)
- Martin Fowler, **Refactoring: Improving the Design of Existing Code** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/refactoring-improving-the-design-of-existing-code/P200000009521)
- Jest, **Getting Started** — documentação oficial sobre testes e assertions em JavaScript e TypeScript. [Acessar documentação](https://jestjs.io/docs/getting-started)
- Microsoft, **TypeScript Handbook: JSDoc Reference** — documentação oficial sobre JSDoc em projetos TypeScript. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/jsdoc-supported-types.html)
- Microsoft, **TypeScript Handbook: Everyday Types** — documentação oficial sobre tipos que podem substituir comentários de contrato. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)

---

