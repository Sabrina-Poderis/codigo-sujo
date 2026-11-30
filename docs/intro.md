---
sidebar_position: 1
slug: intro
title: Introdução ao Código Sujo
---

# Bem-vindo ao Código Sujo

Se você sempre quis aprender as **piores** práticas de programação, como:

- Usar `if` dentro de `if` dentro de `if`
- Fazer um único arquivo com 5 mil linhas
- Debugar no ambiente de produção com `console.log`

... então, você chegou ao lugar certo.

## O que é o Código Sujo?

O **Código Sujo** é um guia completo de **más práticas de programação**. Um tutorial reverso. Um anti-manual. A paródia do famoso *Código Limpo* — aqui nós ensinamos tudo o que você **não deveria fazer**.

Mas, no fundo, o objetivo é sério: ao estudar os exemplos mais desastrosos, você aprende a reconhecê-los e evitá-los.

## Como funciona?

Cada capítulo traz:

- Um conceito errado (como complicar uma função simples)
- Exemplos reais de código desastroso
- Uma explicação sarcástica de por que *achamos* que isso é uma boa ideia
- E no final... a revelação: **por que isso está totalmente errado**

## Por que ler isso aqui?

Porque aprender pelo contraste pode ser divertido.

E porque, no fundo, todo dev já escreveu código sujo alguma vez. Aqui, só tornamos isso oficial.

---

> “Se tá funcionando, não mexe.” — Todo desenvolvedor que já existiu.

## Capítulos

Seguem abaixo as príncipais regras para você conseguir realizar um código tão perfeitamente macarronico, que você será o **único** a entender como funciona.

> E provavelmente nem você vai entender o que você fez meses depois de entregar a feature!

### 📖 Capítulo 1: Nomeie Tudo com Ambiguidade

> Ensine a arte do mistério:

- Variáveis como `data`, `aux` e `coiso` são versáteis. Não se limite com nomes descritivos!
- Funções chamadas `handleButton()` passam aquela vibe de software místico, qual ação? de quão botão? o que ele faz? **DESCUBRA**.

### 📖 Capítulo 2: Funções Longas e Multifacetadas

> Abrace a monolítica elegância:

- Uma função só é boa se tiver pelo menos 500 linhas.
- Faça funções que carregam dados, processam requisições, salvam no banco, atualizam a interface e passam café.

### 📖 Capítulo 3: 100 (sem) Comentários

> Compense o caos com longos tratados:

- Escreva comentários explicando o que o código faz, linha por linha.
- Exemplo e comentário essencial
    ```c
    // soma 1 no contador
    contador++;
    ```
- Se o código não fizer sentido, **dobre** a quantidade de comentários.

### 📖 Capítulo 4: Formatação Escoliosa

> Crie a indentação do seu código das piores formas possíveis e arrume briga com seus colegas pra ver quem vai ter a pior ideia de configuração de ´lint´

- Misture espaços e tabs até o arquivo precisar de um RG
- Configure várias regras de lint contraditórias para garantir que todos tenham uma opinião diferente.

### 📖 Capítulo 5: Objetos Com Síndrome de Deus

> Objetos que fazem tudo, sabem de tudo e controlam tudo.

- Centralize banco, regras, interface e café em uma única classe.
- Quanto mais responsabilidades ela tiver, mais indispensável — e menos substituível — ela parecerá.


### 📖 Capítulo 6: Erros genéricos e destratados

> Trate seus erros apenas quando o sistema cair. Afinal é uma ótima experiência de coworking ficar preso por 4 horas numa warrom as 18:47 de uma quinta-feira por conta de um problema que poderia ter sido percebido antes (trauma da autora).

- Lance `Error("algo deu errado")` e deixe cada pessoa descobrir onde o problema começou.
- Ignore o contexto da falha e reenvie a mesma exceção até ela virar parte da cultura da equipe.

### 📖 Capítulo 7: Teste é coisa de beta

> Se tá buildando, tá testado.

- Confie no usuário para encontrar os casos que seus testes não cobriram.
- Deixe a produção verificar se os requisitos estavam realmente corretos.

### 📖 Capítulo 8: Código Morto é Patrimônio Histórico

> Nunca delete nada:

- Se um pedaço de código não for usado, apenas comente.
- O código comentado é um legado para futuras gerações.

### 📖 Capítulo 9: DRY é Superestimado

> Repetição é sinal de força.

- Copie e cole blocos idênticos pelo seu projeto.
- Quando algo mudar, gaste uma semana procurando todas as cópias para alterar.

### 📖 Capítulo 10: Programação Orientada a Gambiarra

> Adote a filosofia POG.

- Soluções temporárias são definitivas.
- > "Se funcionou uma vez, mande para produção, preferencialmente as 17:59 de uma sexta-feira"

### 📖 Capítulo 11: O Maravilhoso Mundo das Dependências Circulares

> Nunca isole responsabilidades.

- Faça com que módulos dependem uns dos outros.
- Com cada alteração quebrando tudo, sua equipe sempre alguma coisa pra fazer.
