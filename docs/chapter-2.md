---
sidebar_position: 3
id: capitulo-2
slug: chapter-2
title: "📖 Capítulo 2 – Funções Longas e Multifacetadas"
sidebar_label: "Capítulo 2 – Funções Longas e Multifacetadas"
---

> Vamos nos aprofundar na criação de funções gigantescas e que fazem tudo e mais um pouco, 

# 🎢 Funções Longas e Multifacetadas

Este capítulo é dedicado às funções que poderiam ser descritas com uma linha, mas receberam uma vida inteira: busca dados, valida permissões, formata respostas, chama serviços externos, escreve logs e, se sobrar tempo, tenta entregar o resultado. Quanto mais responsabilidades cabem em uma única função, menos cabem no seu cérebro.

## ℹ️ Introdução

Uma **função longa e multifacetada** concentra várias etapas em uma só unidade de execução. Ela lê entrada, valida dados, toma decisões de negócio, acessa recursos externos, altera o estado da aplicação e monta a resposta.

O comportamento costuma aparecer quando o prazo é curto e o arquivo já está aberto. Ao invés de identificar responsabilidades e criar funções menores, o desenvolvedor continua o fluxo no mesmo lugar. Isso parece eficiente porque evita troca de contexto na ferramenta e elimina alguns arquivos “desnecessários”.

O argumento é sedutor: uma função grande permite ver o processo inteiro de uma vez. É verdade — desde que ver tudo signifique entender por que o depurador parou, por que o teste falhou e por que o banco ficou ocupado em uma sexta-feira.

O problema não é apenas o número de linhas. Uma função pode ter 20 linhas e causar confusão suficiente para 200 pessoas. Outra pode ter 80 linhas bem separadas e expressar claramente uma sequência de operações. O problema central é misturar motivos para mudar e decisões de níveis diferentes.

## 💻 Desenvolvimento

### A função que é um roteiro de viagem

O exemplo abaixo tenta cobrir o cadastro completo de um usuário. O nome promete apenas cadastrar, mas a implementação organiza uma expedição: valida entradas, consulta o banco, aplica regra de negócio, cria dependências e monta a resposta HTTP.

```typescript
async function cadastrarUsuario(req: Request, res: Response) {
  const body = req.body as {
    name?: string;
    email?: string;
    password?: string;
  };

  if (!body.name || body.name.trim().length < 2) {
    res.status(400).json({ error: "Nome inválido" });
    return;
  }

  if (!body.email || !body.email.includes("@")) {
    res.status(400).json({ error: "Email inválido" });
    return;
  }

  if (!body.password || body.password.length < 8) {
    res.status(400).json({ error: "Senha inválida" });
    return;
  }

  const existingUser = await database.user.findUnique({
    where: { email: body.email },
  });

  if (existingUser) {
    res.status(409).json({ error: "Email já cadastrado" });
    return;
  }

  const passwordHash = await bcrypt.hash(body.password, 12);

  const createdUser = await database.user.create({
    data: {
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      passwordHash,
    },
  });

  await emailService.sendWelcomeEmail(createdUser.email);

  console.log(`Usuário criado: ${createdUser.id}`);

  res.status(201).json({
    id: createdUser.id,
    name: createdUser.name,
  });
}
```

A função é longa, mas ainda consegue parecer organizada porque todas as linhas estão alinhadas como livros empurrados dentro da estante. O problema aparece quando a regra muda: a validação HTTP precisa ser ajustada junto da consulta ao banco, da criptografia e do e-mail.

Se o formato da senha mudar, a função muda. Se o provedor de e-mail falhar, a função muda. Se o banco precisar esperar uma transação, a função muda. O código tem um motivo funcional diferente para várias alterações.

### O monólito com um nome inocente

Nomes genéricos ajudam uma função grande a fingir que é menor. `processarPedido`, por exemplo, parece ser uma responsabilidade até alguém descobrir que ela também devolve dinheiro, envia uma notificação e tenta prever o clima da próxima entrega.

```typescript
async function processarPedido(pedidoId: string) {
  const pedido = await buscarPedido(pedidoId);

  if (pedido.status === "CANCELADO") {
    throw new Error("Pedido cancelado");
  }

  const estoque = await buscarEstoque(pedido.itens);

  for (const item of pedido.itens) {
    const disponivel = estoque[item.sku]?.quantidade ?? 0;

    if (disponivel < item.quantidade) {
      await registrarInconsistencia(pedidoId, item.sku);
      await notificarFinanceiro(pedidoId);
      throw new Error(`Estoque insuficiente: ${item.sku}`);
    }
  }

  await reservarEstoque(pedido.itens);
  await cobrarCartao(pedido.id, pedido.total);
  await atualizarPedido(pedidoId, "PAGO");
  await enviarEmailConfirmacao(pedido.cliente.email);

  return pedido;
}
```

Essa função parece uma sequência natural de passos, mas mistura consulta, regra de domínio, reserva de estoque, pagamento e comunicação externa. O resultado é uma unidade difícil de testar sem construir um pequeno universo de mocks.

Além disso, uma falha no meio do fluxo pode deixar o processo em estado intermediário. Não existe uma transação ou compensação visível: o estoque pode estar reservado enquanto o pagamento falha, e o pagamento pode ocorrer antes de a confirmação ser enviada.

### Variáveis temporárias como trilhos de dados

Em vez de extrair operações menores, algumas funções usam uma sequência de variáveis temporárias para dar nomes aos blocos. O efeito pode parecer legível enquanto o desenvolvedor lembra o que acontece em cada linha.

```typescript
async function atualizarCliente(clienteId: string, dados: object) {
  const resultado = await clienteRepository.buscarPorId(clienteId);

  if (!resultado) {
    throw new Error("Cliente não encontrado");
  }

  const info = dados as {
    nome?: string;
    cidade?: string;
  };

  const novoNome = info.nome?.trim();
  const novaCidade = info.cidade?.trim();

  const validado = {
    nome: novoNome && novoNome.length >= 2 ? novoNome : resultado.nome,
    cidade: novaCidade && novaCidade.length >= 2
      ? novaCidade
      : resultado.cidade,
  };

  const atualizado = await clienteRepository.atualizar(
    clienteId,
    validado,
  );

  const auditoria = {
    entidade: "cliente",
    entidadeId: clienteId,
    alteracoes: validado,
  };

  await auditoriaRepository.registrar(auditoria);

  cache.delete(`cliente:${clienteId}`);

  return atualizado;
}
```

Os nomes `resultado`, `info`, `validado`, `atualizado` e `auditoria` parecem organizar a sequência. Na prática, a função continua exigindo conhecimento do fluxo inteiro para entender um detalhe. Alterar apenas a validação pode colocar em risco persistência, cache e auditoria.

Ao declarar `dados: object` e converter para um formato específico, o código também transfere a responsabilidade de validade para uma asserção. Um cliente externo pode enviar propriedades com tipos inesperados e forçar a função a interpretar dados que deveriam ter sido validados na entrada.

### O `if` que virou mapa-múndi

Funções grandes frequentemente acumulam decisões condicionais até formarem uma tabela de regras dentro do próprio corpo.

```typescript
function calcularFrete(
  pesoKg: number,
  distanciaKm: number,
  tipo: string,
) {
  let frete = 0;

  if (tipo === "NORMAL") {
    if (pesoKg <= 5) {
      if (distanciaKm <= 100) {
        frete = 12;
      } else if (distanciaKm <= 500) {
        frete = 25;
      } else {
        frete = 45;
      }
    } else {
      frete = 70;
    }
  } else if (tipo === "EXPRESSO") {
    if (pesoKg <= 5) {
      frete = distanciaKm <= 100 ? 28 : 55;
    } else {
      frete = 95;
    }
  } else if (tipo === "RETIRADA") {
    frete = 0;
  } else {
    throw new Error("Tipo de entrega inválido");
  }

  return frete;
}
```

O cálculo não é longuíssimo, mas os níveis de indentação tornam o comportamento difícil de comparar. Cada novo tipo exige modificar o mesmo bloco, e uma regra intermediária pode ser alterada sem que o desenvolvedor perceba outra combinação implícita.

Testar a função exige cobrir o produto entre tipos de entrega, peso e distância. Uma função com decisão própria deve ser pequena o suficiente para que uma matriz de casos fique evidente.

---

## 🧹 Por que isso é um problema?

Funções longas e multifacetadas dificultam leitura, manutenção e testes porque combinam diferentes abstrações em uma única unidade.

Os problemas mais comuns são:

- **Baixa coesão:** entradas, regras de negócio, persistência, serviços externos e apresentação aparecem juntas.
- **Alterações em cadeia:** mudar uma regra pode exigir compreender ou modificar outros blocos não relacionados.
- **Testes complexos:** cada caminho exige preparar dados, mocks e efeitos colaterais desnecessários.
- **Dificuldade de reutilização:** mesmo que apenas uma etapa seja necessária, o chamador precisa executar ou simular toda a função.
- **Maior acoplamento:** cada detalhe vira uma dependência implícita das demais partes da função.
- **Depuração demorada:** uma exceção genérica pode esconder em qual etapa ocorreu o problema.
- **Estado parcialmente alterado:** operações independentes podem ser executadas sem controle transacional ou compensação.
- **Erros silenciosos:** serviços externos podem falhar depois que os dados locais já foram alterados.

Essa prática prejudica conceitos importantes:

1. **Responsabilidade única:** uma função não precisa executar exatamente uma instrução, mas deveria ter um motivo claro para mudar.
2. **Coesão:** linhas próximas devem trabalhar no mesmo nível de abstração.
3. **Separação de preocupações:** HTTP, domínio, persistência e comunicação externa não são obrigados a viver na mesma função.
4. **Testabilidade:** cada unidade deveria poder ser chamada com entradas claras e efeitos colaterais controlados.
5. **Composição:** operações menores e previsíveis podem ser combinadas sem duplicação.

Uma função longa não é automaticamente ruim. O sinal decisivo é quando ela deixa de expressar uma ação clara e passa a representar um atlas de responsabilidades.

> Quando para entender uma função é necessário primeiro aprender o esquema inteiro do sistema, ela não está sendo concisa — está dando aula sem intervalo.

## ✅ O jeito certo de fazer

A solução é decompor o fluxo por responsabilidade e manter cada função em um nível consistente de abstração. Para o cadastro de usuário, por exemplo, podemos separar validação, regra de aplicação, persistência e retorno HTTP.

Primeiro, modelamos uma entrada específica e a validação:

```typescript
import { z } from "zod";

const CreateUserSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
});

type CreateUserInput = z.infer<typeof CreateUserSchema>;
```

Depois, o caso de uso contém a regra de negócio e delega persistência e e-mail:

```typescript
type UserRepository = {
  findByEmail(email: string): Promise<{ id: string } | null>;
  create(input: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<{ id: string; name: string; email: string }>;
};

async function createUser(
  input: CreateUserInput,
  repository: UserRepository,
  passwordHashGenerator: (password: string) => Promise<string>,
) {
  const existingUser = await repository.findByEmail(input.email);

  if (existingUser) {
    throw new Error("Email já cadastrado");
  }

  const passwordHash = await passwordHashGenerator(input.password);

  return repository.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
  });
}
```

O controlador HTTP fica responsável por interpretar a requisição e traduzir resultados:

```typescript
async function cadastrarUsuario(req: Request, res: Response) {
  const parsedInput = CreateUserSchema.safeParse(req.body);

  if (!parsedInput.success) {
    res.status(400).json({
      errors: parsedInput.error.flatten().fieldErrors,
    });
    return;
  }

  try {
    const user = await createUser(
      parsedInput.data,
      userRepository,
      (password) => bcrypt.hash(password, 12),
    );

    await emailService.sendWelcomeEmail(user.email);

    res.status(201).json({
      id: user.id,
      name: user.name,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Email já cadastrado") {
      res.status(409).json({ error: error.message });
      return;
    }

    throw error;
  }
}
```

Essa divisão não é perfeita: o exemplo ainda usa uma string para representar conflitos de domínio. Em uma implementação maior, seria preferível criar um tipo de erro específico ou um objeto de resultado. O importante é que o controlador não toma decisões da regra de senha e o caso de uso não monta respostas HTTP.

Para o cálculo de frete, extraímos estratégias pequenas em vez de criar um labirinto de `if`:

```typescript
type DeliveryType = "NORMAL" | "EXPRESSO" | "RETIRADA";

function calculateNormalFreight(
  weightKg: number,
  distanceKm: number,
): number {
  if (weightKg > 5) {
    return 70;
  }

  if (distanceKm <= 100) {
    return 12;
  }

  if (distanceKm <= 500) {
    return 25;
  }

  return 45;
}

function calculateFreight(
  weightKg: number,
  distanceKm: number,
  type: DeliveryType,
): number {
  if (type === "RETIRADA") {
    return 0;
  }

  if (type === "EXPRESSO") {
    if (weightKg <= 5) {
      return distanceKm <= 100 ? 28 : 55;
    }

    return 95;
  }

  return calculateNormalFreight(weightKg, distanceKm);
}
```

A função principal agora decide apenas o tipo de entrega. O cálculo normal foi isolado em uma unidade com uma responsabilidade clara. Poderíamos substituir esse ramo por uma tabela de regras ou por classes de estratégia quando existirem muitas taxas variáveis.

Alguns cuidados evitam trocar uma função grande por cinco funções pequenas sem sentido:

- Não extraia funções que não têm um conceito próprio.
- Preserve o mesmo nível de abstração dentro da função.
- Use nomes que descrevam a ação completa.
- Passe dependências explicitamente quando elas precisarem ser testadas ou trocadas.
- Trate erros no limite adequado a cada responsabilidade.
- Use tipos e validações para tornar entradas inválidas difíceis ou impossíveis.
- Prefira poucos blocos claros a dezenas de funções chamadas `helper`.
- Busque coesão antes de medir um limite arbitrário de linhas.

Dividir funções é uma ferramenta, não uma competição de quantos módulos cabem em uma feature. O objetivo não é criar uma função curta e esconder o restante em dez funções misteriosas. É tornar o fluxo legível e permitir que cada responsabilidade evolua separadamente.

---

## 📚 Referências

- Robert C. Martin, **Clean Code: A Handbook of Agile Software Craftsmanship** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship/P200000009529)
- Martin Fowler, **Refactoring: Improving the Design of Existing Code** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/refactoring-improving-the-design-of-existing-code/P200000009521)
- Microsoft, **TypeScript Handbook: Functions** — documentação oficial sobre funções, tipos de parâmetros e tipos de retorno. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/2/functions.html)
- Zod, **Basic Usage** — documentação oficial para validação de dados em TypeScript. [Acessar documentação](https://zod.dev/)
- Jest, **Getting Started** — documentação oficial para escrever testes unitários, mocks e expectativas. [Acessar documentação](https://jestjs.io/docs/getting-started)

---

