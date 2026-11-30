"""Parser didático para declarações e expressões de C/JavaScript."""

from typing import Any
from syntax_ast import ASTNode, node


class ImperativeParser:
    TYPES = {"int", "float", "double", "char", "long", "short", "void", "var", "let", "const", "boolean", "string", "String"}
    PRECEDENCIA = {"||": 1, "&&": 2, "==": 3, "!=": 3, "<": 3, ">": 3, "<=": 3, ">=": 3, "+": 4, "-": 4, "*": 5, "/": 5, "%": 5}

    def __init__(self, tokens):
        self.tokens = tokens
        self.index = 0
        self.erros = []

    @property
    def atual(self):
        return self.tokens[self.index] if self.index < len(self.tokens) else None

    def parse(self):
        filhos = []
        while self.atual:
            inicio = self.index
            try:
                filhos.append(self.comando())
            except ValueError as erro:
                token = self.atual or self.tokens[-1]
                self.erros.append({"tipo": "ERRO_SINTATICO", "linha": token["linha"], "coluna": token["coluna"], "encontrado": token["lexema"], "esperado": [str(erro)], "mensagem": f"Erro sintático na linha {token['linha']}, coluna {token['coluna']}: era esperado {erro}, mas foi encontrado '{token['lexema']}'."})
                while self.atual and self.atual["lexema"] != ";" and self.index > inicio:
                    self.index += 1
                if self.atual and self.atual["lexema"] == ";": self.index += 1
                if self.index == inicio: self.index += 1
        if self.erros: return None, self.erros
        if not filhos: return ASTNode("PROGRAMA", 1, 1, filhos=[]), []
        return node("PROGRAMA", self.tokens[0], filhos=filhos, ultimo=self.tokens[-1]), []

    def comando(self):
        if self.atual["lexema"] in self.TYPES:
            tipo = self.avancar()
            nome = self.consumir_tipo("IDENTIFICADOR")
            valor = None
            if self.eh("="):
                self.avancar(); valor = self.expressao()
            self.opcional_ponto_virgula()
            return node("DECLARACAO_VARIAVEL", tipo, {"tipoDado": tipo["lexema"], "nome": nome["lexema"]}, [] if valor is None else [valor], self.tokens[self.index - 1])
        if self.atual["tipo"] in ("IDENTIFICADOR", "PALAVRA_RESERVADA") and self.peek("="):
            nome = self.avancar(); self.avancar(); valor = self.expressao(); self.opcional_ponto_virgula()
            return node("ATRIBUICAO", nome, {"nome": nome["lexema"]}, [valor], self.tokens[self.index - 1])
        if self.atual["lexema"] in ("printf", "print") or self.eh("console") or self.peek(".") or self.peek("("):
            return self.chamada()
        expr = self.expressao(); self.opcional_ponto_virgula(); return node("EXPRESSAO", self.tokens[self.index - 1], filhos=[expr])

    def chamada(self):
        inicio = self.avancar(); nome = inicio["lexema"]
        while self.eh("."):
            self.avancar(); nome += "." + self.consumir_any()["lexema"]
        self.consumir("("); args=[]
        if not self.eh(")"):
            args.append(self.expressao())
            while self.eh(","):
                self.avancar(); args.append(self.expressao())
        fim=self.consumir(")"); self.opcional_ponto_virgula()
        return node("CHAMADA_FUNCAO", inicio, {"nome": nome}, args, fim)

    def expressao(self, minimo=0):
        esquerda=self.primaria()
        while self.atual and self.atual["lexema"] in self.PRECEDENCIA and self.PRECEDENCIA[self.atual["lexema"]] >= minimo:
            op=self.avancar(); p=self.PRECEDENCIA[op["lexema"]]; direita=self.expressao(p+1)
            inicio = {"linha": esquerda.linha, "coluna": esquerda.coluna, "lexema": ""}
            esquerda=node("OPERACAO_BINARIA", inicio, {"operador": op["lexema"], "regra": "expressao → expressao operador expressao"}, [esquerda,direita], self.tokens[self.index-1])
        return esquerda

    def primaria(self):
        token=self.atual
        if not token: raise ValueError("expressão")
        if token["tipo"] in ("LITERAL_INTEIRO","LITERAL_REAL","LITERAL_TEXTO"):
            self.avancar(); return node(token["tipo"], token, {"valor": token["lexema"]})
        if token["lexema"] in ("true","false","True","False","null","None"):
            self.avancar(); return node("LITERAL_BOOLEANO", token, {"valor": token["lexema"]})
        if token["tipo"] in ("IDENTIFICADOR","PALAVRA_RESERVADA"):
            self.avancar(); return node("IDENTIFICADOR", token, {"nome": token["lexema"]})
        if token["lexema"] == "(":
            self.avancar(); expr=self.expressao(); fim=self.consumir(")"); return node("AGRUPAMENTO", token, filhos=[expr], ultimo=fim)
        raise ValueError("expressão")

    def opcional_ponto_virgula(self):
        if self.eh(";"): self.avancar()

    def consumir(self, lexema):
        if self.eh(lexema): return self.avancar()
        raise ValueError(repr(lexema))

    def consumir_tipo(self, tipo):
        if self.atual and self.atual["tipo"] == tipo: return self.avancar()
        raise ValueError(repr(tipo))

    def consumir_any(self):
        if not self.atual: raise ValueError("identificador")
        return self.avancar()

    def eh(self, lexema): return bool(self.atual and self.atual["lexema"] == lexema)
    def peek(self, lexema): return self.index + 1 < len(self.tokens) and self.tokens[self.index+1]["lexema"] == lexema
    def avancar(self): token=self.atual; self.index += 1; return token


def parse_imperative(tokens):
    ast, erros = ImperativeParser(tokens).parse()
    return (ast.to_dict() if ast is not None else None), erros
