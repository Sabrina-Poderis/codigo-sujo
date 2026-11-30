---
sidebar_position: 6
id: capitulo-5
slug: chapter-5
title: "📖 Capítulo 5 – Objetos Com Síndrome de Deus"
sidebar_label: "Capítulo 5 – Objetos Com Síndrome de Deus"
---

> Objetos que fazem tudo, sabem de tudo e controlam tudo.

# 🛐 Objetos Com Síndrome de Deus

Há objetos que representam uma ideia do domínio. Outros representam o domínio, a infraestrutura, a interface, o faturamento e, por precaução, o manual de instruções da cafeteira.

Este capítulo é dedicado ao **objeto com síndrome de deus**: uma classe tão necessária que ninguém sabe por onde começar a removê-la e tão poderosa que ninguém sabe por onde começar a testá-la.

## ℹ️ Introdução

Um objeto com síndrome de deus é uma unidade de código que concentra muitas responsabilidades diferentes. Ele conhece detalhes de persistência, valida regras de negócio, monta respostas, envia notificações e decide o que a interface deve mostrar.

A prática costuma nascer com boa intenção. Quando o projeto é pequeno, colocar tudo em uma classe parece rápido: um único lugar guarda dados, uma única instância executa a operação e a equipe não precisa navegar por vários arquivos. Afinal, centralizar deveria simplificar.

Com o crescimento da aplicação, essa centralização deixa de ser um atalho e vira um memorial. Novas regras precisam ser adicionadas à mesma classe, novos serviços passam a ser chamados por ela e novas pessoas aprendem a evitar o arquivo sem saber exatamente por quê.

Quem defende esse modelo argumenta que a classe tem uma visão completa do sistema e que separar responsabilidades criaria complexidade excessiva. Às vezes isso é verdade em um projeto muito pequeno. Na maioria das vezes, “tudo em um lugar” significa “ninguém sabe o que pode quebrar”.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### `UserService`, a instituição de ensino

Considere uma classe chamada `UserService` que deveria executar casos de uso relacionados ao usuário. Em pouco tempo, ela também vira validadora de endereço, exportadora de relatórios e atendente de suporte.

```typescript
class UserService {
  constructor(
    private database: Database,
    private mailer: Mailer,
    private storage: Storage,
  ) {}

  async createUser(data: unknown) {
    const user = data as {
      name: string;
      email: string;
      password: string;
    };

    if (!user.email.includes("@")) {
      throw new Error("Email inválido");
    }

    const passwordHash = await bcrypt.hash(user.password, 10);

    await this.database.query(
      "INSERT INTO users(name, email, password_hash) VALUES (?, ?, ?)",
      [user.name, user.email, passwordHash],
    );

    await this.mailer.send(user.email, "Bem-vindo");

    return {
      id: crypto.randomUUID(),
      name: user.name,
      email: user.email,
    };
  }

  async updateAddress(userId: string, address: unknown) {
    await this.database.query(
      "UPDATE users SET address = ? WHERE id = ?",
      [address, userId],
    );
  }

  async exportUserReport(format: "csv" | "pdf") {
    const users = await this.database.query("SELECT * FROM users");

    if (format === "csv") {
      return users.map((user: object) => Object.values(user).join(","));
    }

    return this.storage.upload("report.pdf", users);
  }

  async deactivateUser(userId: string) {
    await this.database.query(
      "UPDATE users SET active = false WHERE id = ?",
      [userId],
    );

    await this.mailer.sendToAdmin(
      `Usuário ${userId} foi desativado`,
    );
  }
}
```

Criar usuário, atualizar endereço, exportar relatório e desativar conta são responsabilidades de níveis diferentes. Elas usam recursos semelhantes, mas não pertencem necessariamente ao mesmo objeto.

Se o formato de relatório mudar, a equipe precisa alterar `UserService`. Se o endereço começar a incluir geolocalização, outra alteração acontece na mesma classe. Se o envio de e-mail falhar no cadastro, o módulo inteiro já está envolvido no problema.

### O pedido que coordena o universo

Outra forma comum é colocar todo o fluxo de uma operação em uma classe chamada `PedidoManager`.

```typescript
class PedidoManager {
  constructor(
    private pedidoRepository: PedidoRepository,
    private estoqueRepository: EstoqueRepository,
    private paymentGateway: PaymentGateway,
    private mailer: Mailer,
  ) {}

  async finalizar(pedidoId: string) {
    const pedido = await this.pedidoRepository.findById(pedidoId);

    if (pedido.status !== "PENDENTE") {
      throw new Error("Pedido não pode ser finalizado");
    }

    for (const item of pedido.itens) {
      const estoque = await this.estoqueRepository.findBySku(item.sku);

      if (estoque.quantidade < item.quantidade) {
        throw new Error(`Sem estoque para ${item.sku}`);
      }
    }

    await this.estoqueRepository.reserve(pedido.itens);

    const pagamento = await this.paymentGateway.charge(
      pedido.cliente.id,
      pedido.total,
    );

    await this.pedidoRepository.updateStatus(
      pedidoId,
      "PAGO",
    );

    await this.mailer.send(
      pedido.cliente.email,
      `Pedido ${pedidoId} confirmado`,
    );

    return pagamento;
  }
}
```

A classe tem conhecimento de estoque, pagamento, persistência, estado do pedido e comunicação. Testar o método exige preparar um ambiente que combine todos esses componentes.

Uma falha no pagamento pode deixar estoque reservado. A falha no e-mail pode fazer o cadastro parecer incompleto. A regra de transição pode ser alterada pelo mesmo desenvolvedor que atualiza a cobrança, mesmo que esses sejam assuntos de equipes diferentes.

### Dependências que apenas apontam para casa

Objetos grandes também podem ficar obscenos sem parecer grandes visualmente. Isso acontece quando uma classe pequena usa outras classes grandes e o gráfico inteiro aponta para um único núcleo.

```typescript
class CheckoutController {
  constructor(private userService: UserService) {}

  async checkout(request: Request, response: Response) {
    try {
      const result = await this.userService.checkout(
        request.body,
      );

      response.status(200).json(result);
    } catch (error) {
      response.status(500).json({
        error: "Falha no checkout",
      });
    }
  }
}
```

No papel, o controlador delegou o trabalho. Na prática, ele delegou o trabalho para um objeto que faz parte do negócio, da infraestrutura e da interface.

Trocar `UserService` por uma classe menor não resolverá o problema enquanto a nova classe continuar conhecendo todas as outras regras. A abstração deve separar responsabilidades, não apenas mudar o nome do monstro.

---

## 🧹 Por que isso é um problema?

Objetos com síndrome de deus concentram responsabilidades e criam pontos únicos de alteração.

Os principais problemas são:

- **Baixa coesão:** métodos distintos operam sobre conceitos não relacionados.
- **Alto acoplamento:** consumidores dependem de uma classe que conhece muitos detalhes.
- **Testes difíceis:** cada teste precisa configurar dependências que não participam do cenário.
- **Maior risco de regressão:** mudar uma regra pode afetar comportamentos distantes.
- **Reutilização limitada:** uma parte útil da classe só pode ser usada junto com o restante.
- **Concorrência e conflitos:** várias equipes alteram o mesmo arquivo para motivações diferentes.
- **Estado oculto:** métodos compartilhados podem depender de dados ou configuração não evidentes.
- **Onboarding lento:** novos desenvolvedores precisam entender o objeto inteiro antes de alterar uma parte.
- **Extensibilidade frágil:** novas regras são adicionadas por `if` porque não existe um limite claro.

Essa prática prejudica princípios importantes:

1. **Responsabilidade única:** uma unidade não deve ter vários motivos independentes para mudar.
2. **Coesão:** métodos próximos devem trabalhar com conceitos relacionados.
3. **Princípio de menor conhecimento:** objetos não devem precisar conhecer detalhes desnecessários.
4. **Inversão de dependência:** módulos de alto nível não devem depender diretamente de detalhes de infraestrutura.
5. **Extensibilidade:** mudanças locais devem ser possíveis sem modificar o núcleo inteiro.

Uma classe grande não é necessariamente um objeto com síndrome de deus. O problema começa quando ela sabe mais do que precisa e faz mais do que deveria sob uma única responsabilidade.

> A classe continua sendo chamada de “centralizada”, mas agora ela só é centralizada no sentido de concentrar todos os problemas no mesmo lugar.

## ✅ O jeito certo de fazer

A solução é dividir por responsabilidades e manter cada unidade com um motivo claro para existir. A divisão não precisa gerar uma classe para cada linha, mas precisa evitar que o mesmo objeto represente o sistema inteiro.

Podemos separar cadastro de usuário, endereços e relatórios:

```typescript
type UserRepository = {
  create(input: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<{ id: string }>;
};

class CreateUser {
  constructor(private readonly repository: UserRepository) {}

  async execute(input: {
    name: string;
    email: string;
    password: string;
  }) {
    if (!input.email.includes("@")) {
      throw new Error("Email inválido");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    return this.repository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });
  }
}

class UpdateUserAddress {
  constructor(private readonly repository: AddressRepository) {}

  async execute(userId: string, address: Address) {
    await this.repository.updateAddress(userId, address);
  }
}

class ExportUserReport {
  constructor(private readonly repository: UserReportRepository) {}

  async execute() {
    return this.repository.findAllForReport();
  }
}
```

Cada classe tem uma responsabilidade própria e uma interface mínima. `CreateUser` não precisa conhecer exportação de relatórios, e `ExportUserReport` não precisa conhecer hash de senha.

Para o fluxo de pedido, usamos unidades menores para regras e efeitos externos:

```typescript
class ValidatePendingOrder {
  execute(order: Order) {
    if (order.status !== "PENDENTE") {
      throw new Error("Pedido não pode ser finalizado");
    }
  }
}

class ReserveOrderStock {
  constructor(private readonly stock: StockRepository) {}

  async execute(order: Order) {
    for (const item of order.items) {
      const available = await this.stock.findBySku(item.sku);

      if (available.quantity < item.quantity) {
        throw new Error(`Sem estoque para ${item.sku}`);
      }
    }

    await this.stock.reserve(order.items);
  }
}

class FinalizeOrder {
  constructor(
    private readonly validate: ValidatePendingOrder,
    private readonly reserveStock: ReserveOrderStock,
  ) {}

  async execute(order: Order) {
    this.validate.execute(order);
    await this.reserveStock.execute(order);
  }
}
```

Essa divisão separa decisão de domínio e coordenação de efeitos. O pagamento e o envio ainda deveriam ser coordenados por uma aplicação ou serviço de caso de uso, mas sem forçar uma única classe a implementar todas as operações diretamente.

Em sistemas mais complexos, uma transação ou fluxo compensatório pode ser necessário:

```typescript
async function finalizeOrder(order: Order) {
  await reserveStock(order);

  try {
    await chargePayment(order);
  } catch (error) {
    await releaseStock(order);
    throw error;
  }

  await markOrderAsPaid(order);
  await sendConfirmation(order);
}
```

A função continua curta, mas delega operações claras. Também deixa visível que falhar no pagamento exige compensação do estoque.

### Como decidir os limites

Procure indicadores como os seguintes:

- A classe usa grupos de métodos que nunca são chamados juntos.
- Alterações de infraestrutura exigem modificar o mesmo objeto várias vezes.
- Testes precisam de mocks inexistentes na operação.
- O construtor possui muitos parâmetros não relacionados.
- Métodos públicos representam fluxos completamente diferentes.
- A unidade é importada por quase todo o projeto.
- O nome termina em `Manager`, `Service`, `Handler` ou `Data` sem uma responsabilidade específica.

Não transforme isso em uma regra automática. Uma classe pequena pode coordenar um caso de uso completo. O objetivo é manter coesão e limites compreensíveis, não criar milhares de classes vazias.

Boas práticas incluem:

- Use nomes que expressem um caso de uso ou um conceito do domínio.
- Separe entidade, repositório, caso de uso e apresentação.
- Passe dependências explícitas por interfaces ou funções.
- Teste unidades menores com entradas e efeitos claros.
- Preserve transações e compensações visíveis.
- Evite compartilhar estado mutável entre responsabilidades.
- Extraia código apenas quando existe uma razão real de mudança ou reutilização.

> Parabéns: você criou um objeto que conhece tudo, porque ninguém teve coragem de definir quem deveria conhecer o quê.

## 📚 Referências

- Robert C. Martin, **Clean Architecture: A Craftsman’s Guide to Software Structure and Design** — Prentice Hall. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsman-s-guide-to-software-structure-and-design/P200000009528)
- Erich Gamma, Richard Helm, Ralph Johnson e John Vlissides, **Design Patterns: Elements of Reusable Object-Oriented Software** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/design-patterns-elements-of-reusable-object-oriented-software/P200000009540)
- Martin Fowler, **Refactoring: Improving the Design of Existing Code** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/refactoring-improving-the-design-of-existing-code/P200000009521)
- Microsoft, **SOLID principles for object-oriented design** — documentação sobre coesão, abstração e separação de responsabilidades. [Acessar documentação](https://learn.microsoft.com/dotnet/architecture/modern-web-apps-azure/architectural-principles)
- Microsoft, **TypeScript Handbook: Classes** — documentação oficial sobre classes, construtores e tipos em TypeScript. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/classes.html)

---

