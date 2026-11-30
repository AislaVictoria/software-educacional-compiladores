"""Perfis léxicos das linguagens oferecidas pela interface."""

LANGUAGES = {
    "python": {
        "nome": "Python", "palavras": {"and", "else", "False", "if", "in", "is", "None", "not", "or", "print", "return", "True", "while"},
        "comentario_linha": "#", "comentario_bloco": None, "parser": "python",
        "exemplo": 'resultado = 10 + 5 * 2\nprint(resultado)',
    },
    "c": {
        "nome": "C (subconjunto)", "palavras": {"auto", "break", "char", "const", "double", "else", "float", "for", "if", "int", "long", "return", "short", "void", "while", "printf"},
        "comentario_linha": "//", "comentario_bloco": ("/*", "*/"), "parser": "imperativa",
        "exemplo": 'int resultado = 10 + 5 * 2;\nprintf(resultado);',
    },
    "javascript": {
        "nome": "JavaScript (subconjunto)", "palavras": {"break", "const", "else", "false", "function", "if", "let", "null", "return", "true", "var", "while", "console", "log"},
        "comentario_linha": "//", "comentario_bloco": ("/*", "*/"), "parser": "imperativa",
        "exemplo": 'let resultado = 10 + 5 * 2;\nconsole.log(resultado);',
    },
    "java": {
        "nome": "Java (subconjunto)", "palavras": {"boolean", "class", "const", "double", "else", "false", "float", "if", "int", "long", "new", "null", "public", "return", "static", "String", "true", "void", "while", "System", "out", "println"},
        "comentario_linha": "//", "comentario_bloco": ("/*", "*/"), "parser": "imperativa",
        "exemplo": 'int resultado = 10 + 5 * 2;\nSystem.out.println(resultado);',
    },
    "go": {
        "nome": "Go (subconjunto)", "palavras": {"bool", "else", "false", "fmt", "func", "if", "int", "main", "package", "return", "string", "true", "var", "Println"},
        "comentario_linha": "//", "comentario_bloco": ("/*", "*/"), "parser": "imperativa",
        "exemplo": 'var resultado = 10 + 5 * 2;\nfmt.Println(resultado);',
    },
}


def get_language(language: str | None) -> dict:
    return LANGUAGES.get((language or "python").lower(), LANGUAGES["python"])
