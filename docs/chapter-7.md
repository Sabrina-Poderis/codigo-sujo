---
sidebar_position: 8
id: capitulo-7
slug: chapter-7
title: "📖 Capítulo 7 – Teste é coisa de beta"
sidebar_label: "Capítulo 7 – Teste é coisa de beta"
---

> Se tá buildando, tá testado.

# 🗿 Teste é coisa de beta

Nada valida um software com tanta autoridade quanto um usuário real quebrando sua feature às seis da tarde de uma sexta-feira.

Este capítulo é dedicado às equipes que tratam compilação como prova, produção como laboratório e bugs como experiências de mercado. O teste é oficialmente reconhecido como um luxo opcional, algo que “não dá tempo” até exatamente o momento em que não testar custa uma noite inteira.

## ℹ️ Introdução

**Ausência de testes** é a prática de confiar apenas em inspeção manual, inicialização da aplicação e casos felizes para declarar que uma alteração está pronta. Pode incluir a ausência de testes automatizados, uma suíte que nunca falha porque não possui asserts relevantes ou uma cobertura que existe apenas para satisfazer uma métrica.

Essa prática costuma aparecer quando a entrega está atrasada. O desenvolvedor já compilou, abriu a tela e confirmou que o fluxo principal parece funcionar. Escrever testes parece demorar, especialmente quando o código ainda não foi isolado em unidades previsíveis.

Também é sedutor justificar a ausência pela confiança no time. “Nosso código é simples” é uma frase interessante até o código simples receber uma segunda integração, um tipo de dados inesperado e um caso que não existe no documento original.

Testar parece uma boa ideia para todo mundo, desde que não seja necessário no prazo atual. O problema é que software sem testes não está implícito como correto: ele apenas não foi pressionado o suficiente para revelar o contrário.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### O usuário como garante de qualidade

O caso feliz pode ser observado manualmente em poucos segundos. Os casos que provavelmente vão acontecer depois são deixados como surpresa para o ambiente real.

```typescript
function calculateDiscount(
  customerType: string,
  purchaseTotal: number,
): number {
  if (customerType === "PREMIUM") {
    return purchaseTotal * 0.2;
  }

  if (customerType === "LOYAL") {
    return purchaseTotal * 0.1;
  }

  return 0;
}

console.log(calculateDiscount("PREMIUM", 100));
```

O console mostra `20` e a equipe declara a regra validada. Porém, não existe garantia para limites, tipos inesperados, descontos negativos ou um nome de tipo escrito incorretamente.

Na prática, um tipo como `"PREM IUM"` retorna zero sem aviso. A mesma função pode receber `NaN`, `Infinity` ou uma entrada negativa e continuar devolvendo um número aparentemente válido.

### O teste que afirma apenas “terminou”

Algumas suítes existem, mas não verificam nenhum comportamento relevante. Elas são o equivalente digital de confirmar que um processo começou e depois pedir que a produção confirme que terminou.

```typescript
test("desconto", () => {
  calculateDiscount("PREMIUM", 100);
});
```

Não existe expectativa sobre o resultado. Se a função mudar para `purchaseTotal * 0.02`, o teste continuará verde. Se lançar uma exceção, o teste falhará — mas nem esse comportamento foi declarado como esperado.

O que deveria ser uma especificação executável virou uma chamada solitária. A suíte dá a impressão de segurança sem criar qualquer proteção contra regressão.

### Testes acoplados ao banco e ao horário

Outros testes observam o ambiente externo e depois fingem que o ambiente foi controlado. O banco pode estar vazio, o horário pode mudar e o pedido pode depender de um registro criado por outro teste.

```typescript
test("deve criar um pedido", async () => {
  const result = await createOrder({
    customerId: "customer-123",
    items: [
      { sku: "MOUSE", quantity: 1, price: 100 },
    ],
  });

  expect(result.status).toBe("PENDING");
});
```

Esse teste só funciona enquanto `customer-123` existe, o banco está disponível e o ambiente não possui dados conflitantes. Ele pode passar isoladamente e falhar na suíte completa.

Quando o teste também usa o relógio real, uma promoção pode aparecer em uma data e desaparecer em outra. O resultado não depende apenas da lógica, mas do estado global e do momento da execução.

### Cobertura sem valor

Cobertura de linhas não prova qualidade. Um código pode ser executado por um teste sem que qualquer comportamento seja verificável.

```typescript
test("createUser deve executar", async () => {
  const fakeRepository = {
    create: jest.fn(),
  };

  await createUser(
    {
      name: "Ana",
      email: "ana@example.com",
      password: "segredo",
    },
    fakeRepository,
  );

  expect(true).toBe(true);
});
```

A função pode criar um usuário incorreto, esquecer o hash da senha ou chamar o repositório com dados errados. Como o teste espera apenas `true`, o mock não tem utilidade além de aumentar o número de linhas executadas.

Cobertura alta pode coexistir com uma suíte incapaz de detectar defeitos. Métrica útil é verificar comportamentos do sistema, não preencher um percentual arbitrário.

### CI que sempre passa

Em alguns projetos, o comando de teste existe, mas nunca acompanha o comportamento real da base. O pipeline continua verde porque não encontra testes ou porque não há falha em uma seleção incompleta.

```json
{
  "scripts": {
    "test": "jest",
    "build": "tsc"
  }
}
```

Na revisão, alguém pode apontar que o CI executa `npm run build`. Como o comando de testes existe no projeto, parece que o teste também faz parte do pipeline.

Somente executar `npm run test` e configurar a condição de falha torna a suíte parte da entrega:

```yaml
- name: Test
  run: npm run test -- --ci --coverage

- name: Build
  run: npm run build
```

Compilar não substitui testar. TypeScript pode detectar formas inválidas em seu próprio código, mas não verifica se a regra de negócio implementada atende ao requisito.

---

## 🧹 Por que isso é um problema?

Ausência de testes ou testes sem validade deixam mudanças sem uma forma executável de ser confirmadas.

Os principais problemas são:

- **Regressões frequentes:** alterações pequenas quebram comportamentos que ninguém verificou.
- **Medo de refatorar:** o desenvolvedor não sabe quais partes podem mudar sem efeito.
- **Diagnóstico lento:** falhas aparecem em produção sem uma reprodução curta.
- **Documentação fraca:** casos relevantes existem apenas na cabeça da equipe.
- **Acoplamento oculto:** testes dependem de bancos, relógios e serviços externos.
- **Falsa segurança:** uma suíte verde pode representar uma cobertura de verificação muito baixa.
- **Entrega tardia:** defeitos encontrados por usuários custam mais para corrigir.
- **Explicações inconsistentes:** requisitos são interpretados por pessoas diferentes.
- **Manutenção cara:** bugs precisam ser corrigidos enquanto o incidente já afeta usuários.

Isso prejudica princípios importantes:

1. **Feedback rápido:** defeitos devem ser detectados perto da alteração que os introduziu.
2. **Repetibilidade:** um teste deve produzir o mesmo resultado em ambientes semelhantes.
3. **Especificação executável:** requisitos podem ser expressos em exemplos verificáveis.
4. **Redução de risco:** mudanças críticas precisam de casos positivos e negativos.
5. **Refatoração segura:** o código pode ser reorganizado sem alterar os resultados observáveis.

> Um teste que nunca pode falhar não está protegendo o comportamento. Está decorando o relatório.

## ✅ O jeito certo de fazer

O jeito correto é testar comportamentos em um ambiente determinístico. Unitários verificam regras menores, integração verifica a interação entre componentes e testes ponta a ponta confirmam fluxos essenciais.

No exemplo de desconto, use tipos e assertivas:

```typescript
type CustomerType = "STANDARD" | "LOYAL" | "PREMIUM";

function calculateDiscount(
  customerType: CustomerType,
  purchaseTotal: number,
): number {
  if (!Number.isFinite(purchaseTotal) || purchaseTotal < 0) {
    throw new RangeError("Valor da compra inválido");
  }

  if (customerType === "PREMIUM") {
    return purchaseTotal * 0.2;
  }

  if (customerType === "LOYAL") {
    return purchaseTotal * 0.1;
  }

  return 0;
}
```

Os casos importantes podem ser especificados em testes:

```typescript
describe("calculateDiscount", () => {
  it("applies 20% to premium customers", () => {
    expect(calculateDiscount("PREMIUM", 100)).toBe(20);
  });

  it("applies 10% to loyal customers", () => {
    expect(calculateDiscount("LOYAL", 100)).toBe(10);
  });

  it("does not discount standard customers", () => {
    expect(calculateDiscount("STANDARD", 100)).toBe(0);
  });

  it("rejects invalid totals", () => {
    expect(() =>
      calculateDiscount("PREMIUM", -1),
    ).toThrow(RangeError);
  });
});
```

Esses testes cobrem casos positivos, negativos e o limite necessário. O tipo também impede valores desconhecidos em tempo de compilação, mas o teste continua verificando o resultado para entradas válidas.

### Testar interações sem depender do ambiente

Quando uma operação usa banco ou infraestrutura, use uma interface ou substituto controlado:

```typescript
type UserRepository = {
  create(input: {
    name: string;
    email: string;
  }): Promise<{ id: string }>;
};

async function createUser(
  input: { name: string; email: string },
  repository: UserRepository,
) {
  return repository.create(input);
}

test("delega os dados validados ao repositório", async () => {
  const create = jest.fn().mockResolvedValue({ id: "user-1" });

  const result = await createUser(
    {
      name: "Ana",
      email: "ana@example.com",
    },
    { create },
  );

  expect(create).toHaveBeenCalledWith({
    name: "Ana",
    email: "ana@example.com",
  });
  expect(result).toEqual({ id: "user-1" });
});
```

O mock não substitui todos os testes: ele controla uma dependência externa no teste da unidade. Integrações entre a aplicação e o banco podem ser testadas separadamente em ambiente isolado.

### Uma pirâmide razoável

- **Testes unitários:** rápidos, determinísticos e próximos das regras.
- **Testes de integração:** verificam banco, mensagens, APIs e adaptadores.
- **Testes de contrato:** garantem compatibilidade entre componentes.
- **Testes ponta a ponta:** cobrem poucos fluxos críticos de valor.
- **Testes de fumaça:** confirmam a inicialização após deploy.
- **Monitoramento:** detecta falhas reais em produção sem substitui testes.

Não é necessário distribuir os testes exatamente em uma pirâmide rígida. O critério é o custo de obter feedback confiável.

Cuidados essenciais:

- Teste o comportamento público, não detalhes de implementação arbitrários.
- Isole relógio, aleatoriedade, banco e serviços externos.
- Use dados explícitos e limpe estados após cada teste.
- Execute testes em ambientes limpos no CI.
- Separe lint, typecheck, testes unitários e testes ponta a ponta.
- Não use cobertura como único indicador de qualidade.
- Inclua casos positivos, negativos e limites.
- Impedimentos reais devem falhar o build.

Testes não eliminam todos os bugs. Eles reduzem o intervalo entre a alteração e o momento em que o comportamento incorreto deixa de ser uma surpresa.

## 📚 Referências

- Kent Beck, **Test-Driven Development: By Example** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/test-driven-development-by-example/P200000009519)
- Martin Fowler, **Test Pyramid** — descrição técnica dos níveis de teste e custos de feedback. [Acessar artigo](https://martinfowler.com/articles/practical-test-pyramid.html)
- Microsoft, **TypeScript Handbook: Everyday Types** — documentação oficial sobre tipagem usada em testes e regras. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
- Jest, **Getting Started** — documentação oficial para configurar e executar testes em JavaScript e TypeScript. [Acessar documentação](https://jestjs.io/docs/getting-started)
- Testing Library, **Guiding Principles** — orientação oficial para testar interfaces pelo comportamento observado pelo usuário. [Acessar documentação](https://testing-library.com/docs/guiding-principles)

---

