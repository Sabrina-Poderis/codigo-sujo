---
sidebar_position: 7
id: capitulo-6
slug: chapter-6
title: "📖 Capítulo 6 – Erros genéricos e destratados"
sidebar_label: "Capítulo 6 – Erros genéricos e destratados"
---

> Trate seus erros apenas quando o sistema cair. Afinal é uma ótima experiência de coworking ficar preso por 4 horas numa warrom as 18:47 de uma quinta-feira por conta de um problema que poderia ter sido percebido antes (trauma da autora).

# ❌ Erros genéricos e destratados

Um sistema não precisa informar exatamente o que deu errado. Basta dizer “algo deu errado”, preferencialmente depois de remover o identificador da requisição, a causa original e o único arquivo de log que poderia ajudar.

Este capítulo é dedicado às exceções genéricas, aos erros engolidos e às mensagens que tratam usuários e desenvolvedores como se fossem responsáveis por decifrar hieróglifos.

## ℹ️ Introdução

**Erros genéricos e destratados** são falhas tratadas sem contexto suficiente para identificar o que aconteceu, onde aconteceu e o que deve acontecer depois. Incluem mensagens como `Erro inesperado`, tipos únicos para problemas diferentes e blocos `catch` que transformam qualquer exceção em silêncio ou texto genérico.

Essa prática nasce da pressa e da falsa ideia de que ninguém precisa saber o motivo da falha. Uma mensagem curta parece suficiente para o usuário, enquanto a equipe acredita que uma exceção genérica será fácil de adicionar mais tarde. O problema é que “mais tarde” costuma chegar durante um incidente às 18:47 de uma quinta-feira.

O erro genérico também parece uma boa ideia para evitar vazamento de detalhes técnicos ou de dados sensíveis. Essa proteção é legítima na interface, mas não é motivo para descartar as informações úteis no log interno. Segurança não exige confundir o usuário e, ao mesmo tempo, confundir a equipe de operações.

O correto é separar o que o usuário pode ver do que o sistema precisa registrar. Quando essa separação não existe, cada camada cria sua própria versão do que aconteceu.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### `Algo deu errado`, a tese de mestrado em falta de contexto

Uma API encontra uma validação, uma falha de banco e uma integração indisponível. A implementação responde à todos com a mesma frase.

```typescript
function handleError(error: unknown) {
  console.log(error);

  return {
    status: 500,
    body: {
      message: "Algo deu errado",
    },
  };
}

app.post("/orders", async (request, response) => {
  try {
    const order = await createOrder(request.body);
    response.status(201).json(order);
  } catch (error) {
    response.status(handleError(error).status).json(
      handleError(error).body,
    );
  }
});
```

A resposta é segura no sentido mais superficial, mas não permite identificar o problema. Um pedido inválido, uma indisponibilidade temporária e uma falha interna recebem a mesma classificação.

Além disso, `console.log(error)` pode registrar o objeto inteiro sem um identificador de correlação, sem contexto da operação e sem tratamento consistente de dados sensíveis. O usuário não recebe detalhes úteis e o suporte ainda precisa adivinhar qual requisição caiu.

### O catch que engole tudo

O bloco `catch` vazio é uma das experiências mais silenciosas da engenharia de software. Ninguém sabe que ocorreu uma falha e o sistema continua funcionando, até o próximo bug descobrir que uma etapa foi pulada.

```typescript
async function importarClientes() {
  try {
    const clientes = await buscarClientes();
    await salvarClientes(clientes);
  } catch {
    // Nada a fazer
  }
}

importarClientes();
```

A importação pode terminar sem registros novos, com apenas parte deles ou com dados inconsistentes. Como o chamador recebe `undefined` em vez de uma indicação de falha, não existe uma forma confiável de tentar novamente ou alertar um usuário.

Esse silêncio é pior do que uma mensagem ruim. Ele transforma a exceção em uma ausência de comportamento e dificulta a distinção entre “nenhum cliente encontrado” e “não foi possível consultar a fonte”.

### Uma exceção para governar todos os problemas

Usar `Error` em toda situação também parece economizar trabalho. O nome da classe é igual, mas os significados são completamente diferentes.

```typescript
async function atualizarPedido(pedidoId: string, dados: object) {
  const pedido = await pedidoRepository.findById(pedidoId);

  if (!pedido) {
    throw new Error("Pedido não encontrado");
  }

  if (pedido.status === "PAGO") {
    throw new Error("Pedido já pago");
  }

  if (!dados) {
    throw new Error("Dados inválidos");
  }

  await pedidoRepository.update(pedidoId, dados);
}
```

Todas as falhas são `Error`, mas seus comportamentos são diferentes. O pedido ausente pode produzir 404, o pedido já pago pode produzir conflito 409 e os dados inválidos devem produzir 400.

Comparar `error.message` para tomar essa decisão é frágil. Uma alteração de texto pode quebrar a API sem alterar o código que lança a exceção. Testes passam a depender da mensagem em vez do tipo ou da categoria da falha.

### O erro que troca o contexto original

Em uma cadeia de chamadas, capturar uma exceção e lançar outra sem preservar o original pode apagar a causa útil.

```typescript
async function pagarPedido(pedidoId: string) {
  try {
    await paymentGateway.charge(pedidoId);
  } catch (error) {
    throw new Error("Falha ao processar pagamento");
  }
}

async function finalizarPedido(pedidoId: string) {
  try {
    await pagarPedido(pedidoId);
  } catch (error) {
    throw new Error("Falha ao finalizar pedido");
  }
}
```

A primeira exceção pode conter o código da operadora, uma resposta HTTP ou uma mensagem temporária. Depois das duas camadas, o único dado restante é “falha ao finalizar pedido”.

O desenvolvedor não sabe se o problema foi timeout, cartão recusado, saldo insuficiente ou falha interna do gateway. A aplicação perdeu o contexto em vez de organizá-lo.

### A API que revela tudo ou nada

Algumas mensagens tornam o usuário parte da investigação técnica. Outras escondem até um estado que ele poderia resolver sozinho.

```typescript
app.post("/login", async (request, response) => {
  try {
    await authService.login(
      request.body.email,
      request.body.password,
    );

    response.status(200).json({ ok: true });
  } catch (error) {
    response.status(401).json({
      message: String(error),
      stack: error instanceof Error ? error.stack : null,
      sql: "SELECT * FROM users",
    });
  }
});
```

A resposta pode expor detalhes internos, traços de implementação ou até dados sensíveis. E o problema não termina na resposta: o usuário ainda não sabe se o endereço existe, se a senha está incorreta ou se o sistema ficou indisponível.

---

## 🧹 Por que isso é um problema?

Erros genéricos tornam falhas difíceis de diagnosticar, testar e responder corretamente.

Os principais problemas são:

- **Perda de contexto:** causa, operação e identificador da requisição desaparecem.
- **Classificação incorreta:** erros de validação, conflito e infraestrutura recebem o mesmo status.
- **Depuração demorada:** o desenvolvedor precisa correlacionar logs incompletos.
- **Falhas silenciosas:** processos continuam sem indicar que uma etapa não foi executada.
- **Testes frágeis:** testes comparam textos em vez de tipos ou categorias estáveis.
- **Vazamento de segurança:** detalhes internos podem ser expostos em respostas HTTP.
- **Experiência confusa:** usuários recebem mensagens que não mostram como agir.
- **Fluxos incompletos:** clientes não conseguem distinguir falha temporária de erro permanente.
- **Observabilidade insuficiente:** métricas e alertas não sabem qual tipo de falha ocorreu.

Essa prática também viola princípios importantes:

1. **Exceções como informação:** uma falha deve preservar dados úteis, sem repetir detalhes sensíveis.
2. **Separação de contexto:** usuário, logs e monitoramento podem receber representações diferentes.
3. **Tratamento explícito:** o chamador deve saber quais falhas podem ocorrer e como responder.
4. **Fallback seguro:** quando uma operação falha, o estado da aplicação deve permanecer previsível.
5. **Observabilidade:** eventos precisam carregar identificação, operação e nível de severidade adequados.

Uma mensagem curta não é o problema. O problema é quando ela substitui toda a estrutura necessária para entender e reagir à falha.

> O sistema disse apenas “algo deu errado”, como quem cobre a bagagem com uma manta e espera que o aeroporto não faça perguntas.

## ✅ O jeito certo de fazer

A solução é representar cada categoria relevante por um tipo ou classe própria e traduzir essa categoria nas fronteiras da aplicação. Logs e respostas podem conter informações diferentes.

No TypeScript, podemos começar com classes específicas:

```typescript
class OrderNotFoundError extends Error {
  constructor(public readonly orderId: string) {
    super(`Pedido não encontrado: ${orderId}`);
    this.name = "OrderNotFoundError";
  }
}

class InvalidOrderError extends Error {
  constructor(public readonly reason: string) {
    super(reason);
    this.name = "InvalidOrderError";
  }
}

class PaymentGatewayError extends Error {
  constructor(
    public readonly gatewayCode: string,
    options?: ErrorOptions,
  ) {
    super("Falha no gateway de pagamento", options);
    this.name = "PaymentGatewayError";
  }
}
```

O tipo permite que o chamador decida o que fazer sem comparar frases:

```typescript
async function updateOrder(
  orderId: string,
  data: object,
) {
  const order = await orderRepository.findById(orderId);

  if (!order) {
    throw new OrderNotFoundError(orderId);
  }

  if (!isValidOrderData(data)) {
    throw new InvalidOrderError("Dados do pedido inválidos");
  }

  await orderRepository.update(orderId, data);
}
```

Na borda HTTP, convertemos tipos de domínio em respostas públicas:

```typescript
app.patch("/orders/:orderId", async (request, response) => {
  try {
    await updateOrder(request.params.orderId, request.body);
    response.status(204).send();
  } catch (error) {
    if (error instanceof InvalidOrderError) {
      response.status(400).json({
        code: "INVALID_ORDER",
        message: "Os dados do pedido são inválidos",
      });
      return;
    }

    if (error instanceof OrderNotFoundError) {
      response.status(404).json({
        code: "ORDER_NOT_FOUND",
        message: "Pedido não encontrado",
      });
      return;
    }

    throw error;
  }
});
```

Erros desconhecidos não são transformados em uma resposta falsa. Eles seguem para um middleware que registra o contexto e responde de forma segura.

```typescript
app.use((error: unknown, request: Request, response: Response, next: NextFunction) => {
  const requestId = request.header("x-request-id") ?? crypto.randomUUID();

  console.error("Unhandled application error", {
    requestId,
    method: request.method,
    path: request.path,
    error,
  });

  response.setHeader("x-request-id", requestId);
  response.status(500).json({
    code: "INTERNAL_ERROR",
    message: "Não foi possível concluir a operação",
  });
});
```

O middleware não precisa imprimir segredos ou objetos inteiros por padrão. Os dados devem seguir a política de logs da aplicação e ocultar informações sensíveis.

### Preservar a causa original

Quando uma exceção é convertida em outra, use `cause` para preservar o contexto:

```typescript
async function payOrder(orderId: string) {
  try {
    await paymentGateway.charge(orderId);
  } catch (error) {
    throw new PaymentGatewayError(
      "PAYMENT_PROVIDER_FAILURE",
      { cause: error },
    );
  }
}
```

É possível registrar o erro original sem enviá-lo ao usuário:

```typescript
try {
  await payOrder("pedido-123");
} catch (error) {
  if (error instanceof PaymentGatewayError) {
    console.error("Payment failed", {
      gatewayCode: error.gatewayCode,
      cause: error.cause,
    });
  }
}
```

### O que evitar

- Usar uma única exceção para todas as regras.
- Comparar `error.message` para decidir status ou fluxo.
- Retornar `null` ou `undefined` para esconder uma falha.
- Engolir exceções sem registrar ou propagar.
- Incluir stack trace em respostas públicas.
- Enviar objetos internos ou dados sensíveis ao cliente.
- Substituir a causa sem motivo e sem preservar o contexto.
- Expor mensagens diferentes que revelem existência de usuários.

Cuidados recomendados:

- Modele erros relevantes ao domínio, não detalhes de implementação.
- Use status HTTP coerentes com a categoria do problema.
- Mantenha mensagens públicas estáveis e compreensíveis.
- Gere identificadores de correlação para cada requisição.
- Registre entrada relevante, contexto e causa em logs estruturados.
- Sanitize dados pessoais e credenciais antes do registro.
- Diferencie falhas temporárias e permanentes quando isso muda o retry.
- Trate timeouts e cancelamentos como estados previsíveis.

Um erro bem projetado permite agir no domínio, diagnosticar no sistema e explicar apenas o necessário ao usuário.

## 📚 Referências

- MDN Web Docs, **Control flow and error handling** — documentação oficial sobre exceções em JavaScript. [Acessar documentação](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Control_flow_and_error_handling)
- Microsoft, **TypeScript Handbook: Classes** — documentação oficial sobre classes e herança usadas para modelar exceções. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/classes.html)
- Express, **Writing error handlers** — documentação oficial sobre tratamento centralizado de erros em Express. [Acessar documentação](https://expressjs.com/en/guide/error-handling.html)
- Google Cloud, **Error reporting** — orientação sobre contexto e observabilidade de erros em aplicações distribuídas. [Acessar documentação](https://cloud.google.com/error-reporting/docs)
- OpenTelemetry, **Semantic Conventions: Exceptions** — convenções para registrar exceções em telemetria distribuída. [Acessar documentação](https://opentelemetry.io/docs/specs/semconv/exceptions/exceptions/)

---

