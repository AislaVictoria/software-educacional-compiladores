const EXEMPLOS = {
  java: {
    titulo: 'Exemplo em Java',
    descricao: 'Declaração, expressão aritmética e chamada qualificada no subconjunto didático de Java.',
    codigo: 'int resultado = 10 + 5 * 2;\nSystem.out.println(resultado);'
  },

  go: {
    titulo: 'Exemplo em Go',
    descricao: 'Declaração, expressão aritmética e chamada qualificada no subconjunto didático de Go.',
    codigo: 'var resultado = 10 + 5 * 2;\nfmt.Println(resultado);'
  },

  c: {
    titulo: 'Exemplo em C',
    descricao: 'Declaração, expressão aritmética e chamada de função no subconjunto didático de C.',
    codigo: 'int resultado = 10 + 5 * 2;\nprintf(resultado);'
  },

  javascript: {
    titulo: 'Exemplo em JavaScript',
    descricao: 'Declaração, expressão aritmética e console.log no subconjunto didático de JavaScript.',
    codigo: 'let resultado = 10 + 5 * 2;\nconsole.log(resultado);'
  },

  variaveis: {
    titulo: 'Variáveis e tipos básicos',
    descricao: 'Demonstra atribuição de valores numéricos, texto e booleano.',
    codigo: 'nome = "Ana"\nidade = 20\nestudante = True\nprint(nome)'
  },

  operadores: {
    titulo: 'Operações aritméticas',
    descricao: 'Demonstra operadores aritméticos e o armazenamento do resultado.',
    codigo: 'primeiro = 10\nsegundo = 5\nresultado = primeiro + segundo * 2\nprint(resultado)'
  },

  condicional: {
    titulo: 'Estrutura condicional',
    descricao: 'Demonstra uma decisão usando if e else.',
    codigo: 'nota = 8\n\nif nota >= 6:\n    situacao = "Aprovada"\nelse:\n    situacao = "Em recuperação"\n\nprint(situacao)'
  },

  erro_lexico: {
    titulo: 'Exemplo com erro léxico',
    descricao: 'Demonstra um caractere não reconhecido pelo scanner.',
    codigo: 'numero = 10 @ 2\nprint(numero)'
  },

  erro_sintatico: {
    titulo: 'Exemplo com erro sintático',
    descricao: 'Demonstra uma expressão aritmética incompleta.',
    codigo: 'resultado = 10 +'
  }
};

for (const [lang, decl, call] of [['c','int','printf'],['javascript','let','console.log'],['java','int','System.out.println'],['go','var','fmt.Println']]) {
  const entries = [ ['variaveis','Variáveis',`${decl} x = 10;\n${call}(x);`], ['operadores','Operações aritméticas',`${decl} x = 10 + 5 * 2;`], ['atribuicao','Atribuição e atualização',`${decl} x = 10;\nx = x + 2;`], ['erro_lexico','Erro léxico',`${decl} x = 10 @ 2;`], ['erro_sintatico','Erro sintático',`${decl} x = 10 + ;`] ];
  for (const [key,titulo,codigo] of entries) EXEMPLOS[`${lang}_${key}`]={titulo,codigo,descricao:'Exemplo do subconjunto didático.'};
}

function validarCodigo(codigo) {
  if (typeof codigo !== 'string' || !codigo.trim()) {
    return 'Informe um código-fonte antes de solicitar a análise.';
  }

  if (Array.from(codigo).length > 10000) {
    return 'O código excede o limite de 10000 caracteres.';
  }

  return '';
}

if (typeof window !== 'undefined') {
  window.AppCore = { EXEMPLOS, validarCodigo };
}

if (typeof module !== 'undefined') {
  module.exports = { EXEMPLOS, validarCodigo };
}
