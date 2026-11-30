---
sidebar_position: 9
id: capitulo-8
slug: chapter-8
title: "📖 Capítulo 8 – Código Morto é Patrimônio Histórico"
sidebar_label: "Capítulo 8 – Código Morto é Patrimônio Histórico"
---

> Mantenha blocos de código inutilizados a 7 anos comentados, e tenha sua vida completamente f@&!$# com areia e cerol quando você tiver que fazer qualquer coisa que envolve a manutenção desta budega.

# 🦖 Código Morto é Patrimônio Histórico

Todo repositório tem uma múmia em algum lugar: uma função que ninguém chama, uma configuração que ninguém lê e uma página que não é acessada desde o verão em que o CSS era uma ideia promissora.

Este capítulo é dedicado à proteção de código morto como patrimônio histórico. Nada será apagado. Tudo será comentado, mantido ou renomeado para “legacy”, porque remover algo poderia mudar a vida de uma pessoa — provavelmente o desenvolvedor que ainda espera que o recurso volte.

## ℹ️ Introdução

**Código morto** é uma parte do sistema que não produz efeito observável ou não pode ser alcançada pelo fluxo atual. Pode ser uma função nunca chamada, uma condição impossível, uma configuração inutilizada, uma dependência sem consumidores ou uma interface mantida por um caminho que deixou de existir.

Ele nasce de mudanças incompletas. Uma feature é substituída, um endpoint é descontinuado, uma tela é removida e os arquivos associados ficam para depois. Depois raramente aparece, exceto em retrospectivas nas quais alguém promete limpar o repositório “quando houver tempo”.

Manter código morto parece seguro porque evita a remoção definitiva. Também parece econômico: apagar exige investigação, enquanto deixar exige apenas mais uma linha no diff.

O risco é que o código antigo continua sendo lido, compilado, analisado, instalado e às vezes executado por um caminho que ninguém percebeu. Ele não morreu apenas porque ficou sem uso visível.

Uma solução elegante seria possível, mas estamos aqui para falar de código sujo.

## 💻 Desenvolvimento

### A função que virou monumento

No início, `formatLegacyPhone` era usada em vários lugares. Quando o sistema passou a receber telefones formatados pela interface, ela permaneceu no arquivo como um vestígio solene.

```typescript
export function formatPhone(phone: string) {
  return phone.replace(/\D/g, "");
}

// Mantido para o caso de precisar
export function formatLegacyPhone(phone: string) {
  return `(${phone.slice(0, 2)}) ${phone.slice(2, 7)}-${phone.slice(7)}`;
}

function submitPhone(phone: string) {
  return {
    phone: formatPhone(phone),
  };
}
```

`formatLegacyPhone` não é chamada por nenhum código ativo. Mesmo assim, ela continua compilada, pode ser importada por um módulo futuro e aparece em buscas como se tivesse importância real.

O comentário “mantido para o caso de precisar” não registra uma necessidade conhecida. Ele registra um medo indefinido e transfere a investigação ao próximo desenvolvedor.

### Código comentado como arquivo de versões

Às vezes o código não é removido: apenas ganha barras de comentário e uma nova profissão como explicação incompleta.

```typescript
async function findCustomer(id: string) {
  // const legacyCustomer = await legacyDatabase.customer.find(id);
  // if (legacyCustomer) {
  //   return normalizeLegacyCustomer(legacyCustomer);
  // }

  return customerRepository.findById(id);
}
```

Os comentários mostram que existia outra fonte de dados, mas não informam por que ela saiu, quando deixou de ser suportada ou se ainda contém registros válidos.

O bloco comentado pode parecer uma rota alternativa segura. Na prática, ele não é testado e pode depender de APIs removidas. O repositório passou a guardar duas versões concorrentes sem explicar qual é oficial.

### Flags de feature eternamente antigas

Um recurso temporário pode sobreviver a todas as equipes que já foram responsáveis por ele.

```typescript
const FEATURES = {
  enableNewCheckout: false,
  enableLegacyCheckout: true,
  enableExperimentalInvoice: false,
  enableInvoiceV2: true,
};

function renderCheckout() {
  if (FEATURES.enableNewCheckout) {
    return renderNewCheckout();
  }

  return renderLegacyCheckout();
}
```

O novo checkout nunca é habilitado, mas toda a implementação continua existindo. O checkout legado é a única rota real, enquanto o objeto de configuração sugere que existem dois universos possíveis.

A equipe pode adicionar novas regras a cada branch sem remover o caminho antigo. Testes cobrem `enableNewCheckout`, `enableLegacyCheckout` e combinações que ninguém pretende habilitar.

### Dependências usadas por nada

Código morto também pode existir em `package.json`, configurações e assets. A biblioteca continua instalada porque remover pode causar uma falha misteriosa.

```json
{
  "dependencies": {
    "lodash": "^4.17.21",
    "moment": "^2.30.1",
    "legacy-pdf-generator": "^1.8.0"
  }
}
```

Mesmo sem imports no código atual, essas dependências aumentam o tempo de instalação, o tamanho da aplicação e a área sujeita a vulnerabilidades.

O pacote antigo precisa ser investigado antes da remoção. Sem uma busca no repositório e sem validação em configuração, a dependência pode ser necessária apenas por um script que não faz parte do fluxo principal.

### `if` que nunca acontece

Conexões impossíveis continuam ocupando espaço e criando a impressão de uma regra relevante.

```typescript
type Plan = "FREE" | "PRO";

function calculateLimit(plan: Plan) {
  if (plan === "ENTERPRISE") {
    return 100_000;
  }

  if (plan === "PRO") {
    return 10_000;
  }

  return 1_000;
}
```

Em runtime, o branch `ENTERPRISE` nunca é alcançado porque `Plan` não permite esse valor. O código cria uma promessa visual sem existência no contrato real.

Alterações no tipo não atualizam automaticamente comentários ou branches antigos. O repositório começa a parecer um mapa de regiões que não existem.

---

## 🧹 Por que isso é um problema?

Código morto aumenta custo sem entregar comportamento útil.

Os principais problemas são:

- **Complexidade visual:** o leitor precisa distinguir o que é ativo do que é apenas lembrança.
- **Custo de compilação e bundle:** arquivos e dependências continuam consumindo recursos.
- **Dependências desnecessárias:** pacotes antigos precisam ser atualizados e podem conter vulnerabilidades.
- **Testes artificiais:** caminhos impossíveis exigem casos que não representam produto real.
- **Confusão de responsabilidade:** novos desenvolvedores podem implementar regras duplicadas.
- **Risco de reativação:** uma chamada antiga pode voltar sem adaptação às interfaces atuais.
- **Superfície de ataque:** código não usado ainda pode ser alcançado por alguma importação ou endpoint.
- **Manutenção permanente:** alterações globais precisam atravessar arquivos sem efeito.
- **Observabilidade enganosa:** logs e métricas podem apontar caminhos que ninguém planejou testar.

Essa prática prejudica princípios importantes:

1. **YAGNI:** não manter implementações que não possuem requisito ou consumidor atual.
2. **Menor superfície:** menos código significa menos caminhos para erros e vulnerabilidades.
3. **Intenção explícita:** recursos descontinuados precisam ser removidos ou isolados claramente.
4. **Manutenção simples:** as mudanças devem seguir apenas os caminhos que realmente existem.
5. **Documentação confiável:** código comentado não substitui histórico de alterações ou documentação versionada.

> Código morto não é seguro por ser antigo. Ele é antigo por não ser usado — e continua perigoso por nunca ter sido deletado.

## ✅ O jeito certo de fazer

A solução é remover o que não é usado com base em evidências e manter uma rota clara para recursos que ainda podem existir. Antes de apagar, confirme os consumidores internos, endpoints públicos, scripts, configurações e integrações.

### Remover funções e comentários

Quando uma função não tem referências, ela pode ser removida:

```typescript
export function formatPhone(phone: string) {
  return phone.replace(/\D/g, "");
}

function submitPhone(phone: string) {
  return {
    phone: formatPhone(phone),
  };
}
```

Não mantenha `formatLegacyPhone` no arquivo como reserva. Se uma compatibilidade precisar continuar, documente o formato antigo e implemente um contrato explicitamente versionado.

Ao remover código legado, use o histórico do controle de versão como memória:

```text
git log -- path/to/legacy-module
git blame path/to/legacy-module
```

O histórico explica por que o recurso existiu sem transformar o arquivo atual em um museu.

### Remover condições impossíveis

Quando o tipo já representa os estados válidos, não inclua alternativas impossíveis:

```typescript
type Plan = "FREE" | "PRO";

function calculateLimit(plan: Plan) {
  if (plan === "PRO") {
    return 10_000;
  }

  return 1_000;
}
```

A função agora contém apenas regras que podem acontecer. Se `ENTERPRISE` voltar a ser uma categoria válida, ele será adicionado ao tipo e à implementação juntos.

### Encerrar uma feature flag

Depois de decidir que o fluxo antigo não será usado, remova o branch morto e a configuração:

```typescript
function renderCheckout() {
  return renderNewCheckout();
}
```

Em seguida:

- Remova o caminho antigo da navegação.
- Remova componentes e utilitários exclusivos.
- Exclua a flag de configuração.
- Atualize testes e documentação.
- Observe métricas para confirmar que o fluxo antigo não é chamado.

Se existe uma janela de transição, mantenha o caminho com uma data de remoção e um responsável. Não deixe a palavra “temporário” funcionar indefinidamente.

### Verificar dependências

Use ferramentas do ecossistema para encontrar dependências não utilizadas e vulnerabilidades:

```bash
npm uninstall lodash moment legacy-pdf-generator
```

Antes de executar a remoção, procure imports, scripts e configurações:

```bash
rg "lodash|moment|legacy-pdf-generator" -n .
```

A remoção deve ser acompanhada por testes ou build. Uma dependência pode parecer ausente em TypeScript e ainda ser carregada por configuração, tooling ou um processo externo.

### Estratégia segura de remoção

Uma alteração pode ser menor no código e grande no risco. Use etapas proporcionais:

1. Confirme que não existe referência no repositório.
2. Procure endpoints públicos e consumidores externos.
3. Verifique logs e métricas do comportamento antigo.
4. Remova o código em um commit ou pull request específico.
5. Execute build, testes e validações de bundle.
6. Observe o ambiente após o deploy.
7. Documente a remoção no changelog quando houver impacto externo.

Não remova código porque ele é antigo. Remova porque não existe motivo conhecido para ele continuar ativo.

Cuidados finais:

- Não considere uma função privada exposta apenas por estar exportada.
- Não confunda cobertura com uso real em produção.
- Não mantenha código comentado como alternativa.
- Use feature flags com prazo e responsável.
- Preserve compatibilidade apenas quando ela atende um contrato conhecido.
- Revise dependências e assets periodicamente.
- Remova branches temporários após o rollout.
- Prefira deleção explícita a pequenos comentários de desativação.

> A melhor forma de preservar legado é no histórico do projeto, não dentro de cada função que a equipe usa hoje.

## 📚 Referências

- Martin Fowler, **Refactoring: Improving the Design of Existing Code** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/refactoring-improving-the-design-of-existing-code/P200000009521)
- Robert C. Martin, **Clean Code: A Handbook of Agile Software Craftsmanship** — Addison-Wesley. [Página do livro na Pearson](https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship/P200000009529)
- Microsoft, **TypeScript compiler CLI and configuration** — documentação oficial sobre compilação e diagnóstico de código. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/compiler-options.html)
- Git, **git log and git blame** — documentação oficial para investigar histórico e autoria antes da remoção. [Acessar documentação](https://git-scm.com/docs)
- npm, **npm uninstall** — documentação oficial para remover dependências de forma consistente. [Acessar documentação](https://docs.npmjs.com/cli/commands/npm-uninstall)

---
