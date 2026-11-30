---
sidebar_position: 3
id: capitulo-1
slug: chapter-1
title: "📖 Capítulo 1 – Variáveis Genéricas e Significados Ocultos"
sidebar_label: "Capítulo 1 – Variáveis Genéricas e Significados Ocultos"
---

> Desenvolvedor raiz não formata, não comenta, não testa. Só entrega (e tem burnout).

---

# 🔮 Nomeie Tudo com Ambiguidade (e arrume uma bola de cristal)

O objetivo deste capítulo é transformar a leitura do código em uma atividade de adivinhação. Quanto menos uma função, variável ou tipo disser te falar o que ela faz ou sua responsabilidade, melhor.

## ℹ️ Introdução

**Nomes ambíguos** são identificadores que poderiam significar quase qualquer coisa. `data`, `value`, `temp` são candidatos perfeitos: ocupam pouco espaço, são genéricos o suficiente para serem usados em qualquer situação e vagos o suficiente para serem debatidos em code review.

A prática costuma nascer da pressa. O desenvolvedor está implementando uma tela, um endpoint ou uma integração e acredita que trocar `ciDays` por `clientInativeDays` é uma preocupação para o futuro. Essa demora parece insignificante no momento.

> Como o contexto está fresco na cabeça, até um nome como `data2` parece aceitável.

Há uma justificativa sedutora: nomes mais curtos exigem menos digitação e nomes genéricos podem ser reutilizados em muitos lugares. O problema é que a economia acontece na hora de escrever, enquanto o custo aparece todas as vezes que alguém precisar ler, buscar, depurar ou alterar o código. 

## 💻 Desenvolvimento

### O universal `data`

Considere um módulo de pedidos. A variável `data` pode representar a resposta da API, o conteúdo do pedido, a data de criação ou um objeto que mudou de significado entre a linha 1 e a linha 120.

```typescript
export function process(data: unknown) {
  const temp = data as {
    customer: { name: string };
    items: Array<{ price: number; quantity: number }>;
  };

  let value = 0;

  for (const item of temp.items) {
    value = value + item.price * item.quantity;
  }

  // O tipo mudou
  return {
    customer: temp.customer.name,
    total: value,
  };
}
```

Aqui, `data`, `temp` e `value` não descrevem o que representam. O leitor precisa inferir o papel de cada identificador a partir das linhas seguintes, como alguém tentando descobrir o personagem misterioso a partir de uma pilha de roupas sem etiquetas.

Também existe um erro técnico além da ambiguidade: `unknown` e uma conversão direta com `as` deslocam a validação da entrada para a imaginação. O compilador aceita o formato que o desenvolvedor declarou, mas o programa continua vulnerável a respostas que não seguem esse formato.

### Booleanos de Schrödinger. Podem estar true ou false dependendo que como você entende 

Nomes de booleanos podem parecer simples: `status`, `flag`, `valid` e `ok` cabem perfeitamente em quase todo contexto. O inconveniente é que quem lê a variável, e precisa adivinhar o que diabos ela significa no contexto que você criou ela.

```typescript
const flag = user.subscription === "active";
const ok = order.items.length > 0;
const valid = address.city && address.zipCode;

if (flag && ok && valid) {
  checkout();
}
```

- O que é `flag`? 
- `ok` significa que o pedido existe ou que a rede está funcionando?
- `valid` representa endereço completo, endereço selecionado ou endereço entregue?

> Se você se começou a fazer essas perguntas, é melhor refatorar tudo.

### Funções com o nome ´function´

O nome `handle` é uma excelente ferramenta para esconder responsabilidade. Ele afirma que alguma coisa será feita, mas não informa o que acontece nela, com quais dados eal trabalha ou quando o processo termina.

```typescript
function handleButton() {
  fetch("/api/orders")
    .then((response) => response.json())
    .then((orders) => {
      document.title = `${orders.length} pedidos`;
      localStorage.setItem("orders", JSON.stringify(orders));
    });
}

document
  .querySelector<HTMLButtonElement>("#orders")
  ?.addEventListener("click", handleButton);
```

A função busca pedidos, atualiza o título, grava em cache e atende a um clique. Seu nome sugere apenas que existe um botão, que quando você aperta acontecem coisas.

A consequência é uma função difícil de testar e reutilizar. Ao ler `handleButton`, o projeto não permite concluir se o comportamento é uma ação de interface, uma chamada remota ou um efeito colateral permanente. Qualquer alteração pode afetar várias responsabilidades acidentalmente.

### Tipagens que não tipam direito

Aliases e classes com nomes como `DTO`, `Data`, ou `Info` criam uma abstração sem identidade. Tudo pode entrar ali, desde que o compilador seja convencido a aceitar.

```typescript
type Data = {
  id: number;
  name: string;
  street: string;
  city: string;
};

function saveData(data: Data) {
  // ... talvez seja usuário, endereço, pedido, ou tudo junto.
}
```

Se o tipo representar um endereço de entrega, `Data` ainda produzirá dúvidas. Se começar como usuário e depois ganhar endereço e pedidos, o nome continuará tecnicamente válido ~~ e conceitualmente inútil~~.

---

## 🧹 Por que isso é um problema?

Nomes ambíguos prejudicam diretamente a legibilidade. O leitor precisa reconstruir o significado de um identificador navegando por seus usos, tipos e efeitos colaterais.

As principais consequências são:

- **Maior custo de manutenção:** mudanças simples exigem entender contextos que deveriam estar explícitos no nome.
- **Busca imprecisa:** `handle`, `process`, `data` e `temp` podem aparecer em centenas de locais, tornando refatorações lentas e inseguras.
- **Maior risco de bugs:** variáveis reaproveitadas mudam de significado sem aviso; booleans ambíguos podem representar estados conflitantes.
- **Testes frágeis:** funções genéricas escondem entradas, efeitos colaterais e responsabilidades difíceis de verificar isoladamente.
- **Onboarding lento:** novos desenvolvedores precisam perguntar o que nomes essenciais significam em vez de começar pelo comportamento observado.
- **Acoplamento desnecessário:** um identificador genérico facilita misturar conceitos que deveriam estar separados.

Esse problema também viola alguns princípios básicos de engenharia:

1. **Intenção explícita:** o código deve informar por que existe, não apenas o que a sintaxe executa.
2. **Responsabilidade única:** nomes como `handleButton` costumam mascarar funções que fazem várias coisas.
3. **Segurança de tipos:** usar `unknown`, `as` ou tipos genéricos excessivos não substitui validação.
4. **Lei de Menor Surpresa:** um nome deve representar o mesmo conceito em todo o ciclo de vida da variável.

> Quanto mais ambíguo o nome, maior o número de pessoas necessárias para explicar o código.

## ✅ O jeito certo de fazer

Comece pelo objeto real representado. Em vez de `data`, use um tipo específico. Em vez de `temp`, use o significado intermediário. Em vez de `process`, use a ação que descreve a mudança.

```typescript
type Order = {
  customer: {
    name: string;
  };
  items: Array<{
    price: number;
    quantity: number;
  }>;
};

export function calculateOrderTotal(order: Order): number {
  return order.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
}

export function summarizeOrder(order: Order) {
  return {
    customerName: order.customer.name,
    total: calculateOrderTotal(order),
  };
}
```

Os nomes agora dizem o que existe e quais operações são realizadas. `calculateOrderTotal` é uma função previsível: recebe um pedido e retorna um número.

Para booleanos, use uma frase positiva que possa ser lida naturalmente em uma condição:

```typescript
const hasActiveSubscription =
  user.subscription === "active";

const hasAtLeastOneItem =
  order.items.length > 0;

const isAddressComplete =
  Boolean(address.city) && Boolean(address.zipCode);

if (hasActiveSubscription && hasAtLeastOneItem && isAddressComplete) {
  startCheckout();
}
```

Os nomes não são apenas descritivos; eles tornam a regra de negócio explícita.

No caso de eventos e efeitos colaterais, separe a ação da origem do evento:

```typescript
async function loadAndCacheOrders(): Promise<void> {
  const response = await fetch("/api/orders");

  if (!response.ok) {
    throw new Error(`Falha ao carregar pedidos: ${response.status}`);
  }

  const orders: Order[] = await response.json();
  localStorage.setItem("orders", JSON.stringify(orders));
  document.title = `${orders.length} pedidos`;
}

document
  .querySelector<HTMLButtonElement>("#orders")
  ?.addEventListener("click", () => {
    void loadAndCacheOrders();
  });
```

Essa versão continua tendo efeitos colaterais, mas não os esconde atrás de um nome genérico. O ponto de entrada chama uma função cujo nome informa o trabalho realizado, e o tratamento de erro não depende da suposição de que uma resposta HTTP chegou corretamente.

Em APIs reais, valide dados externos em vez de converter tipos manualmente. Bibliotecas como Zod podem tornar o formato explícito e gerar erros antes que dados inválidos alcancem a regra de negócio:

```typescript
import { z } from "zod";

const OrderSchema = z.object({
  customer: z.object({
    name: z.string(),
  }),
  items: z.array(
    z.object({
      price: z.number().nonnegative(),
      quantity: z.number().int().positive(),
    }),
  ),
});

const parsedOrder = OrderSchema.safeParse(await response.json());

if (!parsedOrder.success) {
  throw new Error("Resposta inválida de pedidos");
}

const order = parsedOrder.data;
```

Os princípios recomendados são simples:

- Nomeie o conceito, não a estrutura: use `customerName`, não `value`.
- Use verbos para ações: `calculateOrderTotal`, não `handleButton`.
- Use substantivos para dados: `Order`, não `Data`.
- Use booleanos legíveis como afirmações: `hasActiveSubscription`, não `flag`.
- Evite abreviações que dependem da memória da equipe.
- Não permita que o nome geralize responsabilidades que deveriam ser separadas.
- Valide dados externos e use tipos que representem o domínio.

A clareza não exige nomes enormes em todos os casos. Exige nomes proporcionais ao contexto. Dentro de um pequeno `reduce`, `total` é suficiente; em uma entidade central do sistema, `data` não é.

---

## 📚 Referências

- Robert C. Martin, **Clean Code: A Handbook of Agile Software Craftsmanship** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship/P200000009529)
- Microsoft, **TypeScript Handbook: Everyday Types** — documentação oficial sobre tipos, inferência e narrowing em TypeScript. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- typescript-eslint, **naming-convention** — regras configuráveis para convenções de nomes em projetos TypeScript. [Acessar documentação](https://typescript-eslint.io/rules/naming-convention/)
- Google, **Google TypeScript Style Guide** — orientações sobre nomes, funções e organização de código TypeScript. [Acessar guia](https://google.github.io/styleguide/tsguide.html)
- Zod, **Basic Usage** — documentação oficial para validação e parsing de dados externos em TypeScript. [Acessar documentação](https://zod.dev/)
