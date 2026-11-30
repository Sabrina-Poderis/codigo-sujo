---
sidebar_position: 10
id: capitulo-9
slug: chapter-9
title: "📖 Capítulo 9 – DRY é Superestimado"
sidebar_label: "Capítulo 9 – DRY é Superestimado"
---

> Repetição é sinal de força.

# 🧹 DRY é Superestimado

Copiar um bloco parece vergonhoso por dez segundos. Abstraí-lo parece necessário por dez encontros de arquitetura.

Este capítulo é dedicado à repetição em larga escala: código idêntico espalhado pelo projeto, correções que precisam passar por seis arquivos e o argumento de que toda duplicação é pecado — mesmo quando a abstração criada para removê-la exige uma enciclopédia.

## ℹ️ Introdução

**Duplicação excessiva** ocorre quando uma mesma lógica é copiada em vários lugares sem uma única fonte de definição. Ela costuma começar como atalhos em controllers, serviços ou componentes que precisam entregar uma feature antes da próxima revisão.

O problema cresce quando cada cópia recebe pequenas variações. O desenvolvedor original esquece os detalhes, a equipe corrige apenas uma das versões e o sistema passa a ter vários comportamentos semelhantes que ainda respondem ao mesmo nome.

Quem mantém duplicação também pode dizer que abstrações são piores: quando requisitos são parecidos hoje, isso não significa que serão iguais amanhã. Essa cautela é válida. O ponto é não transformar cautela em permissão para copiar toda regra crítica dez vezes.

DRY não significa evitar qualquer repetição textual. Significa evitar que uma mudança em uma regra obrigue alterações não relacionadas em vários lugares.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### O mesmo desconto em todos os cantos

Uma regra simples aparece em três módulos com pequenas diferenças. Cada implementação parece correta até uma promoção mudar.

```typescript
function checkoutTotal(items: Item[]) {
  let total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (total >= 500) {
    total = total * 0.9;
  }

  return total;
}

function cartPreview(items: Item[]) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const discount = subtotal >= 500 ? subtotal * 0.1 : 0;

  return subtotal - discount;
}

function invoiceTotal(items: Item[]) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return subtotal >= 500
    ? subtotal - subtotal * 0.1
    : subtotal;
}
```

As três versões representam o mesmo desconto, mas não têm nenhuma referência compartilhada. Alterar o mínimo de compra exige procurar as três funções — e possivelmente uma quarta que não usa o mesmo nome.

Se uma versão arredonda de outra forma ou considera imposto, o sistema pode mostrar totais diferentes para o mesmo carrinho.

### Colar validações como um legado

Validações externas são especialmente propensas a duplicação porque parecem rápidas de implementar em cada endpoint.

```typescript
app.post("/customers", (request, response) => {
  if (!request.body.email?.includes("@")) {
    response.status(400).json({ error: "Email inválido" });
    return;
  }

  createCustomer(request.body);
  response.status(201).send();
});

app.patch("/customers/:id", (request, response) => {
  if (!request.body.email?.includes("@")) {
    response.status(400).json({ error: "Email inválido" });
    return;
  }

  updateCustomer(request.params.id, request.body);
  response.status(204).send();
});
```

Os dois endpoints têm o mesmo formato de validação, mas só o nome do status muda. Quando o sistema passa a aceitar aliases ou exigir domínio corporativo, a regra precisa ser encontrada em cada rota.

Os testes também duplicam o problema: a mesma entrada inválida precisa ser testada em endpoints diferentes sem garantir que ambos usam a mesma regra.

### Duplicação acidental que vira API

Às vezes o mesmo conjunto de campos é copiado e adaptado até virar um ecossistema de tipos semelhantes.

```typescript
type CustomerResponse = {
  id: string;
  name: string;
  email: string;
};

type CustomerForm = {
  customerId: string;
  customerName: string;
  customerEmail: string;
};

type CustomerExport = {
  customer_id: string;
  customer_name: string;
  customer_email: string;
};
```

Os tipos representam dados relacionados, mas usam nomes e convenções incompatíveis. O desenvolvedor cria transformações repetidas em cada fronteira e o sistema passa a carregar três representações do mesmo cliente.

---

## 🧹 Por que isso é um problema?

Duplicação excessiva espalha regras e torna correções dependentes de memória humana.

Os principais problemas são:

- **Alterações incompletas:** uma cópia é corrigida e outra continua desatualizada.
- **Inconsistência:** módulos semelhantes produzem resultados diferentes.
- **Custo de manutenção:** mudar uma regra exige procurar usos indiretos.
- **Testes duplicados:** a mesma decisão é testada em vários lugares.
- **Baixa confiança:** o desenvolvedor não sabe qual implementação é oficial.
- **Complexidade de migração:** a mudança precisa atingir centenas de variantes.
- **Conhecimento implícito:** nomes diferentes escondem que duas lógicas deveriam ser iguais.
- **Dívida acumulada:** pequenas diferenças criam novas regras não documentadas.

A prática pode violar princípios importantes:

1. **Fonte única de verdade:** uma regra crítica não deve ser definida várias vezes.
2. **Coesão:** lógica relacionada deve estar onde possa ser reutilizada com segurança.
3. **Manutenibilidade:** uma mudança deveria ter um ponto principal de alteração.
4. **Previsibilidade:** dados equivalentes devem produzir resultados equivalentes.

Duplicar alguns nomes ou linhas não é automaticamente errado. O dano aparece quando uma alteração precisa manter várias implementações sincronizadas.

> Copiar um bloco pode parecer economia. A economia acaba na segunda correção em que a equipe descobre a quinta versão.

## ✅ O jeito certo de fazer

O jeito certo é centralizar conhecimento que representa uma regra do domínio. Extraia a duplicação quando ela descreve o mesmo conceito e mantenha separadas implementações que podem evoluir independentemente.

```typescript
const ORDER_DISCOUNT_THRESHOLD = 500;
const ORDER_DISCOUNT_RATE = 0.1;

function calculateOrderSubtotal(items: Item[]): number {
  return items.reduce(
    (subtotal, item) =>
      subtotal + item.price * item.quantity,
    0,
  );
}

function calculateOrderDiscount(subtotal: number): number {
  if (subtotal < ORDER_DISCOUNT_THRESHOLD) {
    return 0;
  }

  return subtotal * ORDER_DISCOUNT_RATE;
}

function calculateOrderTotal(items: Item[]): number {
  const subtotal = calculateOrderSubtotal(items);
  return subtotal - calculateOrderDiscount(subtotal);
}
```

Os mesmos helpers podem ser usados por checkout, preview e faturamento. Cada consumidor decide como apresentar o resultado, mas a regra de desconto não é reimplementada.

Para validações externas, use um esquema compartilhado:

```typescript
import { z } from "zod";

const CustomerEmailSchema = z.object({
  email: z.string().trim().email(),
});

app.post("/customers", (request, response) => {
  const input = CustomerEmailSchema.safeParse(request.body);

  if (!input.success) {
    response.status(400).json({
      code: "INVALID_CUSTOMER",
      errors: input.error.flatten().fieldErrors,
    });
    return;
  }

  createCustomer(input.data);
  response.status(201).send();
});
```

A regra fica em um único lugar e pode ser reutilizada pelo método de atualização.

### Quando não abstrair

Nem toda repetição merece uma abstração. Não extraia imediatamente se:

- Os blocos só parecem iguais por coincidência.
- Os conceitos podem mudar de forma independente.
- Uma função compartilhada precisaria de muitos parâmetros.
- A abstração ficaria mais complexa que as implementações.
- Uma regra ainda não foi observada em vários contextos reais.

Prefira esperar por um padrão legítimo do que criar uma classe genérica para duas linhas.

Cuidados recomendados:

- Centralize regras de negócio, não estilos ou formatos que podem evoluir separadamente.
- Use nomes do domínio para abstrações.
- Teste a regra central uma vez e teste integrações em vez de copiar casos.
- Mantenha transformações em módulos próprios.
- Evite `if` e parâmetros excessivos apenas para unir comportamentos diferentes.
- Elimine duplicação com refatoração gradual.
- Diferencie duplicação textual de duplicação de responsabilidade.

## 📚 Referências

- Martin Fowler, **Refactoring: Improving the Design of Existing Code** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/refactoring-improving-the-design-of-existing-code/P200000009521)
- Robert C. Martin, **Clean Code: A Handbook of Agile Software Craftsmanship** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship/P200000009529)
- Zod, **Basic Usage** — documentação oficial para validar dados com esquemas compartilhados. [Acessar documentação](https://zod.dev/)
- Microsoft, **TypeScript Handbook: Modules** — documentação oficial sobre reutilização de código por módulos. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/modules.html)
- Kent Beck, **Extreme Programming Explained** — descrição reconhecida de princípios como simplicidade e feedback. [Acessar livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/extreme-programming-explained-embrace-change/P200000009495)

---
