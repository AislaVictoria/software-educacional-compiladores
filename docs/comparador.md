# Comparador de linguagens — V9.2

## Objetivo

Apoiar a observação de semelhanças e diferenças entre representações léxicas e sintáticas de subconjuntos de Python, C, JavaScript, Java e Go.

## Uso

1. Abrir Comparador e selecionar duas a cinco linguagens.
2. Escolher estrutura equivalente (exemplos fixos de variáveis, aritmética, atualização, erro léxico ou sintático) ou comparação livre (exemplos do laboratório e edição independente).
3. Solicitar a comparação. Cada código é enviado separadamente à API existente.
4. Explorar resultados individuais, animações, velocidade, zoom e visualizações: grafo vertical, horizontal, radial, hierárquica, níveis e JSON. Os controles coletivos iniciam ou pausam as animações. Tokens e nós interativos localizam o trecho no editor.
5. Examinar resumo quantitativo, correspondências léxicas e ASTs comparativas.

## Método

`frontend/compare.js` coordena requisições paralelas, descarta respostas obsoletas por revisão e renderiza os resultados. O alinhamento lexical usa subsequência comum mais longa (LCS), por igualdade de tipo e lexema, entre a primeira linguagem disponível e cada outra. O custo de cada alinhamento é O(nm) em tempo e memória. Linhas comuns, parciais e não alinhadas representam o alinhamento escolhido; não são prova de exclusividade de tokens.

A comparação estrutural indexa cada AST pelo caminho ordinal dos filhos. Para cada caminho da união, verifica presença e igualdade do rótulo (tipo e primeiro atributo disponível entre nome, valor e operador). Verde indica correspondência em todas as ASTs válidas; amarelo indica diferença ou ausência em outra árvore. O tipo declarado (`tipoDado`) não integra esse rótulo. A comparação requer pelo menos duas ASTs válidas. Não há fusão das árvores nem cálculo de distância de edição.

## Limitações

O resumo contabiliza tokens por categoria, nós e erros; não mede qualidade da linguagem. As animações são visualizações progressivas, não rastreamento interno do parser. Os perfis são didáticos, e os exemplos comparáveis não garantem equivalência semântica. O alinhamento depende da referência e da ordem; a comparação estrutural pode marcar diferenças após inserções de nós. A análise semântica não está disponível.
