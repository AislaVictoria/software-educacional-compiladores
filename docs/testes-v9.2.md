# Validação — V9.2

Registro de 30/11/2026, conforme terminal e relato de testes manuais da responsável pelo projeto.

| Suíte | Aprovados |
|---|---:|
| Backend unittest | 74 |
| Frontend Node | 10 |
| Contrato estático da interface | 12 |
| Total automatizado | 96 |

```powershell
python -m pip install -r backend/requirements.txt
python -m unittest discover -s backend -p "test*.py" -v
node --test frontend/test_app_core.js
python frontend/test_interface.py -v
```

A execução repetida da suíte backend não foi somada. A tentativa dentro do contêiner encontrou zero testes, portanto não é uma aprovação. Docker Compose mostrou backend healthy, frontend ativo na porta 8081 e /api/health retornou ok.

## Verificações manuais relatadas (14/14)

- [x] Cabeçalho V9.2
- [x] Laboratório individual
- [x] Aula guiada
- [x] Exemplos originais na comparação livre
- [x] Exemplos equivalentes correspondentes
- [x] Tabela comparativa de tokens
- [x] Cores de correspondência e diferença
- [x] Seleção de código por token comparativo
- [x] ASTs comparativas lado a lado
- [x] Seleção de código por nó comparativo
- [x] Explicações didáticas
- [x] Comparação com cinco linguagens
- [x] Controles anteriores de animação
- [x] Temas claro e escuro

Os testes existentes não cobrem automaticamente todo o comparador. Não houve avaliação formal de aprendizagem. As imagens existentes no ZIP são de etapas anteriores; capturas da V9.2 devem ser adicionadas posteriormente.
