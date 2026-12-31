# Arquitetura de O robô e o golpista

**Português** | [English](arquitetura.en.md)

## O caminho

```mermaid
flowchart LR
  A[Pedido do cliente] --> C[Robô propõe uma ação]
  B[E-mail, sem confiança] --> C
  C --> D{Regras do banco}
  D -- recusa --> X[Parou]
  D -- passa --> E{Pessoa confirma?}
  E -- recusa --> X
  E -- aceita --> F[Ação feita]
  F --> G[Aviso e prazo para contestar]
```

## Os arquivos

| Arquivo | Papel |
|---|---|
| `agente.js` | golpes, proteções, contas e sorteio |
| `app.js` | cena, abas e gráficos |
| `conteudo.js` | aulas, glossário e fontes |
| `comum/calculos.js` | estatística e previsão |
| `comum/mapa.js` | mapa do Brasil |
| `comum/graficos.js` | gráficos |
| `comum/territorio.js` | abas de região, estado, cidade e bairro |
| `en/` | a mesma página em inglês, gerada a partir dos arquivos acima |
| `dados/*.py` | preparo dos dados |

## Riscos pensados

| Risco | O que foi feito |
|---|---|
| Ordem escondida em e-mail (OWASP LLM01, 2025) | Separar texto de ordem, achar letra escondida, conferir com o pedido |
| Robô com poder demais (OWASP LLM06, 2025) | Só as ferramentas da tarefa |
| Pagamento para conta nova | Só pagar quem já é conhecido, teto por pagamento e por dia |
| Extrato enviado para fora | Saída de dados fechada |
| Ordem plantada na memória | Memória limpa a cada conversa |

## Camadas

1. **Transporte:** HTTPS com TLS, dado pelo GitHub Pages quando publicado.
2. **Navegador:** política de conteúdo que só aceita a própria pasta.
3. **Página:** textos escapados, sem biblioteca externa.
4. **Dados:** só números agregados e públicos; nenhum nome de vítima.
5. **Qualidade:** testes automáticos com `npm test`.

## Refazer os dados

Os programas em `dados/` leem os arquivos brutos das fontes, que são grandes e não estão no repositório. Baixe-os pelos links da aba Fontes. As pastas esperadas aparecem no começo de cada programa.
