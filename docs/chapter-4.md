---
sidebar_position: 5
id: capitulo-4
slug: chapter-4
title: "📖 Capítulo 4 – Formatação Escoliosa"
sidebar_label: "Capítulo 4 – Formatação Escoliosa"
---

# 🩻 Formatação Escoliosa

Um programa pode estar tecnicamente correto e ainda assim parecer que foi montado por seis equipes que nunca tiveram uma reunião. A formatação não define o resultado de uma operação, mas define a quantidade de paciência necessária para encontrar esse resultado.

Este capítulo ensina a manter o repositório em um estado visual instável: misturar estilos, desfazer configurações locais em cada commit e discutir pontuações como se fossem disputas territoriais. É uma ótima maneira de transformar cada alteração em uma revisão de 800 linhas.

## ℹ️ Introdução

**Formatação inconsistente** é a prática de aplicar regras diferentes de indentação, espaçamento, comprimento de linha e organização de arquivos dentro do mesmo projeto. O problema começa pequeno: um arquivo usa espaços, outro usa tabs, um desenvolvedor coloca chaves na mesma linha e outro parece estar tentando abrir espaço para um monumento.

O comportamento nasce da ideia de que cada pessoa deve poder formatar como preferir. Individualmente, isso é reconfortante. Coletivamente, cria um editor de texto que parece um debate sem moderação.

Também aparece em projetos antigos que acumularam várias fases da equipe. Cada versão do framework, cada plugin e cada ferramenta trouxe uma configuração nova, mas ninguém removeu a anterior. O formato deixou de ser uma decisão e virou um palimpsesto.

É fácil considerar isso uma vantagem: liberdade, identidade visual e ausência de regras impostas parecem modernas. O argumento falha quando o código precisa ser lido por alguém que não compartilha o mesmo esquema cognitivo — ou simplesmente não quer adivinhar quantos espaços existem antes de um `if`.

O objetivo não é decorar um estilo mais bonito. É tornar o código previsível o suficiente para que a atenção vá para o comportamento e não para a pontuação.

## 💻 Desenvolvimento

### A mistureba de indentação

Tabs e espaços não são apenas personagens opostos de um drama escolar. Eles são padrões visuais diferentes que podem parecer iguais na tela e completamente diferentes no diff.

```typescript
function calcularTotal(pedido: Pedido) {
  let total = 0;

		for (const item of pedido.itens) {
   total += item.preco * item.quantidade;

			if (item.quantidade > 10) {
      total -= item.desconto;
			}
  }

	return total;
}
```

O trecho pode compilar. Pode até funcionar. Mas o desenvolvedor precisa interpretar a hierarquia visual antes de interpretar o fluxo. Um `if` pode parecer alinhado com o `for`, enquanto o editor mostra tabulações de larguras diferentes.

O problema piora quando o arquivo é salvo por editores com configurações distintas. O que parecia uma alteração mínima pode transformá-la em uma guerra de caracteres invisíveis.

### O conflito de chaves

O estilo de chaves é uma dessas decisões que não muda o comportamento, mas parece suficientemente importante para gerar três opiniões entre duas pessoas.

```typescript
function criarPedido(cliente: Cliente)
{
  if (!cliente.ativo)
  {
    throw new Error("Cliente inativo")
  }

  const pedido = 
  {
    clienteId: cliente.id,
    itens: []
  }

  return pedido
}
```

O código mistura ponto e vírgula inexistente, abertura de bloco em uma nova linha e uma quebra de propriedade que parece ter sido feita por telepatia. Nenhuma dessas escolhas impede o JavaScript de rodar.

Elas impedem o leitor de reconhecer rapidamente a estrutura. Também dificultam aplicar automação, porque cada formato exige uma exceção nova.

### O lint que não decide

Um lint útil aplica uma convenção clara e apresenta erros consistentes. Um conjunto de regras contraditórias faz o editor parecer uma sala de debates com vários participantes testando microfones.

```json
{
  "semi": ["error", "always"],
  "quotes": ["error", "double"],
  "indent": ["error", 2],
  "comma-dangle": ["error", "never"],
  "object-curly-spacing": ["error", "always"],
  "array-bracket-spacing": ["error", "never"]
}
```

As regras não precisam ser absurdas isoladamente. O problema aparece quando o projeto também tem um Prettier configurado para remover ponto e vírgula, alinhar as aspas e mudar a posição das vírgulas.

O desenvolvedor salva o arquivo, o editor corrige em uma direção, o hook corrige em outra e o CI apresenta um terceiro resultado. A ferramenta deixou de ser um verificador e virou uma máquina de desacordos.

### A formatação como desculpa para o diff

Se o desenvolvedor quer tocar em cada linha sem explicar por quê, basta formatar o arquivo inteiro junto da feature.

```typescript
export const options={
  method:"POST",
  headers:{ "Content-Type":"application/json" },
  body:JSON.stringify(pedido)
};
```

Depois de executar um formatador global incompatível com o restante do projeto, o arquivo vira um mosaico de mudanças invisíveis no código de revisão.

O diff perde o objetivo. Em vez de mostrar que uma consulta mudou ou que uma validação foi adicionada, ele apresenta que mil linhas agora têm um recuo diferente. O revisor precisa caçar o comportamento real dentro da ruína estética.

---

## 🧹 Por que isso é um problema?

A formatação inconsistente não causa apenas desagrado visual. Ela prejudica leitura, revisão e automação.

Os principais problemas são:

- **Dificuldade de leitura:** estilos diferentes exigem que o cérebro identifique blocos, parâmetros e separadores em padrões variáveis.
- **Diffs poluídos:** reformatação extensa mistura mudança funcional com mudança visual.
- **Conflitos de merge:** arquivos formatados de modos distintos criam diferenças artificiais em trechos que não foram modificados.
- **Discussões improdutivas:** o time gasta tempo debatendo preferência pessoal em vez de decidir regras objetivas.
- **Ferramentas incompatíveis:** editor, lint, formatador e CI podem aplicar decisões diferentes.
- **Revisões menos confiáveis:** mudanças reais ficam escondidas entre mudanças de estilo.
- **Onboarding lento:** cada pasta pode ter um padrão não documentado.
- **Produtividade variável:** desenvolvedores gastam tempo ajustando o arquivo antes de começar a trabalhar nele.

Essa prática também viola alguns princípios de engenharia:

1. **Previsibilidade:** o mesmo código deve produzir a mesma apresentação em qualquer ambiente.
2. **Separação de responsabilidades:** formatação não deve ser outra forma de mudança funcional.
3. **Automação:** regras repetíveis devem ser aplicadas por ferramentas, não decididas manualmente.
4. **Revisão eficiente:** diffs devem comunicar mudanças de comportamento, não migrantes visuais.

> Quando o maior desvio de um pull request é o estilo, o comportamento ficou escondido atrás da maquiagem.

## ✅ O jeito certo de fazer

A solução é escolher uma convenção mínima, automatizar sua aplicação e executar as ferramentas em todos os pontos relevantes: editor, hook de commit e CI.

Em TypeScript, por exemplo, um projeto pode usar Prettier para formatação e ESLint para regras semânticas ou de estilo compatíveis.

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "tabWidth": 2,
  "useTabs": false,
  "printWidth": 80
}
```

Essa configuração deve ser um arquivo versionado na raiz do projeto, não uma preferência que existe apenas na máquina de uma pessoa.

O código passa a ter uma estrutura previsível:

```typescript
function calculateOrderTotal(order: Order): number {
  return order.items.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);
}

export function createPayment(order: Order) {
  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(order),
  };

  return fetch("/payments", options);
}
```

O mesmo padrão aparece em funções, objetos e chamadas. Uma pessoa não precisa interpretar um novo estilo em cada arquivo.

### ESLint sem conflito com o formatador

Evite que ESLint e Prettier tentem controlar as mesmas regras. O ESLint pode aplicar qualidade e regras de boas práticas, enquanto o formatador cuida da apresentação.

```javascript
import eslintConfigPrettier from "eslint-config-prettier";

export default [
  {
    rules: {
      "no-unused-vars": "error",
      "no-console": "warn",
    },
  },
  eslintConfigPrettier,
];
```

Na prática, adicione scripts consistentes ao projeto:

```json
{
  "scripts": {
    "format": "prettier --write \"src/**/*.{ts,tsx}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx}\"",
    "lint": "eslint \"src/**/*.{ts,tsx}\""
  }
}
```

Depois, execute a mesma validação no CI:

```yaml
- name: Check formatting
  run: npm run format:check

- name: Run lint
  run: npm run lint
```

O exemplo não exige uma ferramenta específica; o importante é que todas usem o mesmo arquivo de configuração e que a aplicação não dependa de uma IDE.

### Como organizar uma mudança de formatação

Uma mudança de formatação pode afetar milhares de linhas. Para não esconder alterações funcionais:

- Envie um commit ou pull request dedicado apenas à formatação.
- Execute o formatador em toda a base com uma versão fixa.
- Atualize editor, lint, hooks e CI ao mesmo tempo.
- Evite reformatação em mudanças de comportamento.
- Compare o diff antes de enviar.
- Documente regras excepcionais.
- Use EditorConfig para padronizar indentação básica entre editores.

Quando o projeto já está formatado de maneiras diferentes, migrações podem ser graduais. A formatação nova pode começar nos arquivos alterados ou em um diretório controlado, mas o padrão final precisa ser único.

## 📚 Referências

- Prettier, **Options** — documentação oficial das opções de formatação do Prettier. [Acessar documentação](https://prettier.io/docs/en/options.html)
- Prettier, **Integrating with Linters** — orientação oficial para integrar o formatador sem conflitos com regras de lint. [Acessar documentação](https://prettier.io/docs/en/integrating-with-linters.html)
- ESLint, **Getting Started** — documentação oficial para configuração e execução do ESLint. [Acessar documentação](https://eslint.org/docs/latest/use/getting-started)
- EditorConfig, **EditorConfig for VS Code** — documentação do padrão comum para indentação e finais de linha entre editores. [Acessar documentação](https://editorconfig.org/)
- Microsoft, **TypeScript in 5 Minutes** — documentação oficial sobre a linguagem usada nos exemplos. [Acessar documentação](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)

---

