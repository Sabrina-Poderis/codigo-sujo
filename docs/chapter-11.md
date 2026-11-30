---
sidebar_position: 12
id: capitulo-11
slug: chapter-11
title: "📖 Capítulo 11 – O Maravilhoso Mundo das Dependências Circulares"
sidebar_label: "Capítulo 11 – Dependências Circulares"
---

> Nunca isole responsabilidades.

# 🔄️ O Maravilhoso Mundo das Dependências Circulares

Uma dependência é circular quando o módulo A precisa do módulo B, o módulo B precisa do módulo A e todos concordam que a inicialização deveria ser responsabilidade do destino.

Este capítulo é dedicado à arquitetura que roda em círculos: classes que chamam umas às outras, módulos que dependem do que dependem deles e alterações que exigem recompilar a realidade.

## ℹ️ Introdução

Uma **dependência circular** ocorre quando dois ou mais módulos dependem direta ou indiretamente uns dos outros. Em JavaScript e TypeScript, isso pode resultar em referências não inicializadas, classes indefinidas ou comportamento que depende da ordem de importação.

A prática nasce quando o limite entre módulos não está claro. Um módulo de usuários importa pedidos, pedidos importa usuários e os dois começam a compartilhar regras que pertencem a apenas um deles.

Quem defende o ciclo argumenta que os conceitos representam o mesmo domínio e precisam conversar. Às vezes é verdade que eles se relacionam, mas relacionamento não exige acoplamento direto. Uma pessoa pode conhecer outra sem controlar o endereço da outra pessoa.

O ciclo parece elegante em diagramas pequenos porque os nomes ficam próximos. Em uma aplicação real, ele transforma mudanças locais em sequências de impacto globais.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### Usuário importa pedido, pedido importa usuário

O módulo de usuários consulta pedidos para montar um perfil. O módulo de pedidos consulta usuários para validar o comprador.

```typescript
// userService.ts
import { findOrdersByCustomer } from "./orderService";

export async function findCustomerProfile(customerId: string) {
  const customer = await findCustomer(customerId);
  const orders = await findOrdersByCustomer(customerId);

  return { ...customer, orders };
}

export async function findCustomer(customerId: string) {
  return customerRepository.findById(customerId);
}
```

```typescript
// orderService.ts
import { findCustomer } from "./userService";

export async function createOrder(
  customerId: string,
  items: Item[],
) {
  const customer = await findCustomer(customerId);

  if (!customer) {
    throw new Error("Cliente não encontrado");
  }

  return orderRepository.create(customerId, items);
}

export async function findOrdersByCustomer(customerId: string) {
  return orderRepository.findByCustomerId(customerId);
}
```

Cada módulo depende do outro. `userService` importa pedidos e `orderService` importa usuários.

Em ferramentas com transpile ou bundling, a ordem de inicialização pode alterar o resultado. A importação pode receber uma função ainda não atribuída ou uma referência que será preenchida depois.

### Classes que se instanciam pela recursão

Em vez de receber dependências, duas classes criam uma instância da outra internamente.

```typescript
class InvoiceService {
  private customerService = new CustomerService();

  createInvoice(customerId: string) {
    const customer =
      this.customerService.findCustomer(customerId);

    return {
      customer,
      total: 0,
    };
  }
}

class CustomerService {
  private invoiceService = new InvoiceService();

  findCustomer(customerId: string) {
    return customerRepository.findById(customerId);
  }

  findCustomerInvoices(customerId: string) {
    return this.invoiceService.createInvoice(customerId);
  }
}
```

Cada instância tenta criar a instância oposta. Mesmo que o construtor não faça isso imediatamente, o acoplamento impede que os dois objetos sejam testados ou configurados separadamente.

O código cria um grafo que não possui um ponto claro de composição. Alterar a criação de uma das classes pode exigir alterar todas as instâncias.

### EventEmitter como fio condutor

O acoplamento explícito pode ser substituído por eventos globais que apontam igualmente em todas as direções.

```typescript
eventBus.on("customer.created", (customer) => {
  auditService.record("customer.created", customer);
});

eventBus.on("audit.completed", (event) => {
  customerService.markAuditCompleted(event.customerId);
});

eventBus.on("customer.audit.completed", () => {
  notificationService.notify("customer-ready");
});
```

O grafo deixa de ser visível no import. Agora ele aparece apenas em callbacks espalhados por módulos diferentes.

Quando um evento dispara outro evento que dispara o primeiro, o ciclo ocorre em runtime em vez de ocorrer na compilação. Nenhum módulo parece depender diretamente do outro, mas o sistema continua acoplado por nomes de eventos.

### Barrel export que enriquece o ciclo

Um arquivo central exporta todos os módulos e todos os módulos importam desse barrel.

```typescript
// services/index.ts
export * from "./customerService";
export * from "./orderService";
export * from "./invoiceService";
```

```typescript
// invoiceService.ts
import {
  findCustomer,
  findOrder,
  createAuditEvent,
} from "./index";
```

Qualquer módulo novo pode carregar todos os outros por efeito da exportação central. O carregador precisa resolver muitos módulos ao iniciar um único fluxo.

A circularidade pode ficar escondida por ferramentas que tentam impedir a inicialização incorreta. O aplicativo passa a depender de detalhes de carregamento em vez de um gráfico explícito.

---

## 🧹 Por que isso é um problema?

Dependências circulares dificultam inicialização, teste e evolução.

Os principais problemas são:

- **Inicialização imprevisível:** módulos podem ser usados antes de estar completamente avaliados.
- **Acoplamento elevado:** alterar uma unidade exige compreender outra unidade que depende dela.
- **Reutilização limitada:** um módulo não pode ser usado sem carregar o grafo inteiro.
- **Testes difíceis:** mocks precisam incluir objetos que deveriam ser independentes.
- **Debug complexo:** a ordem de execução afeta o resultado.
- **Ciclos em runtime:** eventos e callbacks podem retornar ao fluxo original.
- **Dificuldade de modularização:** extrair uma unidade exige levar o restante junto.
- **Custos de carregamento:** barrels podem avaliar módulos que não participam da operação.
- **Arquitetura confusa:** os limites reais ficam determinados pela ordem de importação.

A prática prejudica princípios importantes:

1. **Arquitetura em camadas:** módulos de baixo nível não devem depender de módulos de alto nível.
2. **Inversão de dependência:** dependências devem apontar para abstrações estáveis.
3. **Coesão:** módulos relacionados devem ter responsabilidades claras.
4. **Inicialização explícita:** criação e composição devem ocorrer em um ponto previsível.
5. **Baixo acoplamento:** mudanças locais não devem exigir conhecimento do grafo inteiro.

> Dois módulos circularmente dependentes não estão se ajudando. Eles estão segurando um ao outro para não cair em arquivos diferentes.

## ✅ O jeito certo de fazer

A solução é quebrar o ciclo por responsabilidade, abstração ou composição.

No exemplo de cliente e pedido, o pedido pode depender de uma interface mínima:

```typescript
type CustomerReader = {
  findById(customerId: string): Promise<Customer | null>;
};

export async function createOrder(
  customerId: string,
  items: Item[],
  customers: CustomerReader,
) {
  const customer = await customers.findById(customerId);

  if (!customer) {
    throw new OrderError("Cliente não encontrado");
  }

  return orderRepository.create(customerId, items);
}
```

O módulo de pedidos não importa `userService`. Ele recebe uma dependência definida por uma interface pequena.

O perfil pode combinar resultados em uma camada de aplicação sem criar referência bidirecional:

```typescript
async function findCustomerProfile(
  customerId: string,
  customers: CustomerReader,
  orders: OrderReader,
) {
  const [customer, customerOrders] = await Promise.all([
    customers.findById(customerId),
    orders.findByCustomerId(customerId),
  ]);

  if (!customer) {
    throw new CustomerNotFoundError(customerId);
  }

  return {
    customer,
    orders: customerOrders,
  };
}
```

Cada módulo lê dados por uma interface ou função própria.

### Compor dependências explicitamente

Em vez de cada classe criar a outra, construa os objetos em um ponto central:

```typescript
const customerRepository =
  new CustomerDatabaseRepository(database);

const orderRepository =
  new OrderDatabaseRepository(database);

const customerReader = new CustomerReaderService(
  customerRepository,
);

const orderReader = new OrderReaderService(
  orderRepository,
);

const createOrder = new CreateOrderUseCase(
  customerReader,
  orderRepository,
);
```

A composição não elimina as relações. Ela elimina a inicialização implícita e mostra o grafo em um único lugar.

### Quebrar eventos globais

Não use um evento como muleta para qualquer relacionamento. Prefira fluxos explícitos ou uma abstração específica:

```typescript
async function registerCustomer(
  input: CustomerInput,
) {
  const customer =
    await customerRepository.create(input);

  await auditRepository.record({
    type: "customer.created",
    customerId: customer.id,
  });

  await notificationService.sendCustomerReady(customer);

  return customer;
}
```

Eventos ainda são úteis em integrações assíncronas, mas o fluxo deve ter contratos claros, idempotência e estado observável. A relação não deve depender de uma sequência invisível de callbacks.

### Evitar barrels por conveniência

Importe o módulo diretamente quando o gráfico deve ser explícito:

```typescript
import { CustomerReader } from "./customer/CustomerReader";
import { CreateOrderUseCase } from "./order/CreateOrderUseCase";
```

Barrels podem ser úteis em APIs públicas, mas não devem ocultar dependências internas que os módulos precisam entender.

Cuidados recomendados:

- Crie interfaces para depender de capacidades, não de objetos completos.
- Centralize composição em módulos de bootstrap.
- Evite módulos que chamam uns aos outros em ambos os sentidos.
- Separe leitura, domínio, aplicação e infraestrutura.
- Use injeção de dependência explícita.
- Registre eventos com contrato e idempotência.
- Execute ferramentas que detectem ciclos.
- Não esconda o ciclo em um barrel ou em callbacks globais.

## 📚 Referências

- Robert C. Martin, **Clean Architecture: A Craftsman’s Guide to Software Structure and Design** — Prentice Hall. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsman-s-guide-to-software-structure-and-design/P200000009528)
- Eric Evans, **Domain-Driven Design: Tackling Complexity in the Heart of Software** — Addison-Wesley. [Página do livro na Addison-Wesley](https://www.informit.com/store/domain-driven-design-tackling-complexity-in-the-heart-9780321125217)
- Microsoft, **TypeScript Handbook: Modules** — documentação oficial sobre resolução e composição de módulos. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/modules.html)
- MDN, **JavaScript modules** — documentação oficial sobre importações, exportações e inicialização de módulos. [Acessar documentação](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules)
- madge, **Dependency analysis** — ferramenta aberta para visualizar dependências e ciclos em JavaScript e TypeScript. [Acessar documentação](https://github.com/pahen/madge)

---
