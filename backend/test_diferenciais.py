import unittest

from app import app


class DiferenciaisApiTestCase(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def analisar(self, codigo, linguagem):
        resposta = self.client.post("/api/analyze", json={"codigo": codigo, "linguagem": linguagem})
        self.assertEqual(resposta.status_code, 200)
        return resposta.get_json()

    def test_linguagens_basicas_produzem_tokens_ast_e_passos(self):
        casos = {
            "python": "x = 2 + 3\nprint(x)",
            "c": "int x = 2 + 3;\nprintf(x);",
            "javascript": "let x = 2 + 3;\nconsole.log(x);",
            "java": "int x = 2 + 3;\nSystem.out.println(x);",
            "go": "var x = 2 + 3;\nfmt.Println(x);",
        }
        for linguagem, codigo in casos.items():
            with self.subTest(linguagem=linguagem):
                dados = self.analisar(codigo, linguagem)
                self.assertTrue(dados["success"])
                self.assertTrue(dados["tokens"])
                self.assertIsNotNone(dados["ast"])
                etapas = [passo["etapa"] for passo in dados["passos"]]
                self.assertEqual(etapas[0], "inicio")
                self.assertIn("token", etapas)
                self.assertIn("ast", etapas)
                self.assertEqual(etapas[-1], "fim")

    def test_campo_linguagem_e_opcional_para_compatibilidade(self):
        dados = self.analisar("valor = 1", "python")
        self.assertEqual(dados["linguagem"], "python")
        resposta = self.client.post("/api/analyze", json={"codigo": "valor = 1"})
        self.assertEqual(resposta.status_code, 200)
        self.assertEqual(resposta.get_json()["linguagem"], "python")

    def test_linguagem_desconhecida_e_rejeitada(self):
        resposta = self.client.post("/api/analyze", json={"codigo": "x = 1", "linguagem": "ruby"})
        self.assertEqual(resposta.status_code, 422)


if __name__ == "__main__":
    unittest.main()
