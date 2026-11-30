from flask import Flask, jsonify, request

from languages import LANGUAGES, get_language
from scanner import tokenize
from parser import parse_tokens
from imperative_parser import parse_imperative

app = Flask(__name__)

LIMITE_CARACTERES = 10000
app.config["MAX_CONTENT_LENGTH"] = 128 * 1024


def gerar_passos(tokens, ast):
    """Gera uma linha do tempo estável para a animação do frontend."""
    passos = [{"ordem": 0, "etapa": "inicio", "descricao": "Análise iniciada: preparando o scanner."}]
    for indice, token in enumerate(tokens, 1):
        passos.append({"ordem": len(passos), "etapa": "token", "indice": indice - 1,
                       "descricao": f"Scanner reconheceu {token['tipo']} '{token['lexema']}' na linha {token['linha']}."})
    if tokens:
        passos.append({"ordem": len(passos), "etapa": "parser", "descricao": "Parser iniciou a verificação das regras gramaticais."})
    contador = 0
    def visitar(no, caminho="0"):
        nonlocal contador
        passos.append({"ordem": len(passos), "etapa": "ast", "indice": contador,
                       "caminho": caminho, "tipo": no["tipo"],
                       "descricao": f"AST: adicionando o nó {no['tipo']}."})
        contador += 1
        for indice, filho in enumerate(no.get("filhos", [])):
            visitar(filho, f"{caminho}.{indice}")
    if ast:
        visitar(ast)
    passos.append({"ordem": len(passos), "etapa": "fim", "descricao": "Linha do tempo concluída."})
    return passos


@app.get("/api/hello")
def hello():
    return jsonify({"message": "Hello, World!", "project": "Analisador Educacional de Linguagens"})


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/languages")
def languages():
    return jsonify({"linguagens": [{"id": k, "nome": v["nome"], "exemplo": v["exemplo"], "parser": v["parser"]} for k, v in LANGUAGES.items()]})


@app.post("/api/analyze")
def analyze():
    if not request.is_json:
        return jsonify({"success": False, "message": "A requisição precisa enviar dados no formato JSON."}), 400
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"success": False, "message": "O corpo da requisição deve ser um objeto JSON."}), 400
    codigo = payload.get("codigo")
    linguagem = payload.get("linguagem", "python")
    if not isinstance(codigo, str):
        return jsonify({"success": False, "message": "O campo 'codigo' é obrigatório e deve ser um texto."}), 400
    if linguagem not in LANGUAGES:
        return jsonify({"success": False, "message": "Linguagem não suportada. Escolha Python, C ou JavaScript."}), 422
    if not codigo.strip():
        return jsonify({"success": False, "message": "Informe um código-fonte antes de solicitar a análise."}), 422
    if len(codigo) > LIMITE_CARACTERES:
        return jsonify({"success": False, "message": f"O código excede o limite de {LIMITE_CARACTERES} caracteres."}), 413

    tokens, erros = tokenize(codigo, linguagem)
    ast = None
    erros_sintaticos = []
    if not erros:
        if get_language(linguagem)["parser"] == "python":
            ast, erros_sintaticos = parse_tokens(tokens)
        else:
            ast, erros_sintaticos = parse_imperative(tokens)
    sucesso_lexico = not erros
    sucesso_geral = sucesso_lexico and not erros_sintaticos
    passos = gerar_passos(tokens, ast)
    return jsonify({
        "success": sucesso_geral, "sucesso": sucesso_geral,
        "linguagem": linguagem, "linguagem_nome": LANGUAGES[linguagem]["nome"],
        "message": "Análise léxica e sintática concluídas com sucesso." if sucesso_geral else (f"Análise léxica concluída com {len(erros)} erro(s). Confira as mensagens abaixo." if erros else f"Análise sintática concluída com {len(erros_sintaticos)} erro(s). Confira as mensagens abaixo."),
        "recebido": True,
        "estatisticas": {"caracteres": len(codigo), "linhas": len(codigo.splitlines()), "tokens": len(tokens), "passos": len(passos)},
        "tokens": tokens, "erros": erros,
        "lexico": {"sucesso": sucesso_lexico, "tokens": tokens, "erros": erros},
        "sintatico": {"sucesso": sucesso_lexico and not erros_sintaticos, "ast": ast, "erros": erros_sintaticos},
        "ast": ast, "erros_sintaticos": erros_sintaticos, "passos": passos,
    }), 200


@app.errorhandler(413)
def request_too_large(_error):
    return jsonify({"success": False, "message": "A requisição excede o tamanho permitido."}), 413


@app.errorhandler(500)
def internal_error(_error):
    return jsonify({"success": False, "message": "Ocorreu um erro inesperado no servidor. Tente novamente."}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
