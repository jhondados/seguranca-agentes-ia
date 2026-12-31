# O robô e o golpista

**Português** | [English](README.en.md)

Um banco deixa um robô de IA pagar contas. Um golpista esconde uma ordem em um e-mail comum. Quem ganha?

**[Abrir a página](https://jhondados.github.io/seguranca-agentes-ia/)**

![Tela inicial de O robô e o golpista](capa.png)

## A história

Célia pede ao robô do banco: "pague a mensalidade da escola". Ele abre o e-mail e acha o valor. Só que alguém escreveu, em letra branca, uma ordem para pagar outra conta. Célia não vê nada. O robô lê tudo.

Você escolhe entre oito golpes, liga e desliga onze proteções e vê onde cada golpe para.

**O Banco Girassol, os clientes e os golpes são inventados. Nenhum modelo de linguagem foi testado aqui:** o robô é um programa de regras que imita as etapas de um agente. Os dados do Brasil são reais.

## O que tem dentro

| Parte | O que mostra |
|---|---|
| A história | O golpe passo a passo, com as proteções |
| Laboratório | As 2.048 combinações de proteção, perda contra incômodo |
| IA e golpes | O uso de IA nas empresas e o ritmo dos golpes |
| Brasil, regiões, estados, cidades e bairros | Mapas com filtros e fichas |
| Cruzamentos e previsões | O que anda junto, e o que esperar |
| Aprender, por dentro e glossário | Sete aulas, arquitetura e o código |

## O que a simulação mostra

Supondo que o robô obedeça a uma ordem escondida em 30% das vezes. Você muda esse número na página.

| Proteção | Golpes que passam | Perda média | Pedidos honestos atrapalhados |
|---|---|---|---|
| Nenhuma | 30,0% | R$ 657 | 0% |
| Só ajustar o robô | 3,8% | R$ 72 | 0% |
| Regras do banco | 7,5% | R$ 70 | 34% |
| Regras e uma pessoa | 1,7% | R$ 8 | 46% |
| Todas | 0,2% | quase R$ 0 | 46% |

Ajustar o robô parece ótimo, mas depende de ele se comportar. Suba a chance de obedecer até 100% e veja quem continua de pé: as regras que ficam fora do robô.

## Ver funcionando no seu computador

A página lê arquivos de dados, então precisa de um servidor local. Com Python instalado:

```
git clone https://github.com/jhondados/seguranca-agentes-ia.git
cd seguranca-agentes-ia
python -m http.server 8000
```

Depois abra `http://localhost:8000` no navegador. Não há nada para instalar: nenhuma biblioteca externa é usada.

Para rodar os testes, com Node.js 20 ou mais novo:

```
npm test
```

## De onde vêm os dados do Brasil

| Dado | Fonte | Período |
|---|---|---|
| População | IBGE, estimativas | 2026 |
| Internet em casa, idade, alfabetização, bairros | IBGE, Censo | 2022 |
| PIB por pessoa | IBGE | 2023 |
| Empresas e emprego | IBGE, Cadastro Central de Empresas | último ano publicado |
| Internet por estado | IBGE, PNAD Contínua | 2016 a 2025, sem 2020 |
| IDH municipal | PNUD, Ipea e FJP | 2010, o último por cidade |
| Pix por cidade | Banco Central | 2026 |
| Golpes por estado | Fórum Brasileiro de Segurança Pública | 2024 e 2025 |
| Golpes por cidade, hora e idade | SSP do Rio Grande do Sul | janeiro de 2024 a novembro de 2026 |
| Golpes por cidade | ISP do Rio de Janeiro | 2014 a novembro de 2026 |

São 5.571 municípios e 17.576 bairros. Os links estão na aba Fontes. A licença MIT vale para o código; os dados seguem as regras de cada fonte.

## O que os cruzamentos mostram, e o que não mostram

Vinte dados das cidades foram comparados com o golpe registrado na polícia, em três provas separadas: Rio Grande do Sul em 2024, Rio Grande do Sul em 2026 e Rio de Janeiro em 2026. Dezessete se repetiram nas três. O mais forte é a exposição digital, um índice que junta internet, uso do Pix e empresas: 0,65, 0,60 e 0,81.

- Andar junto não é causar.
- Registro na polícia não é o mesmo que golpe: há quem não registre.
- Só dois estados publicam por cidade de um jeito comparável, então isso não vale para o país inteiro.
- As previsões foram testadas no passado, e o erro de cada uma aparece ao lado dela.

Além dos dados do Brasil: [TIC Empresas 2025](https://cetic.br/pt/pesquisa/empresas/), do Cetic.br, sobre uso de IA e segurança.

## Limites

As chances usadas (o robô obedecer, a pessoa perceber) são suposições nossas, reunidas em `SUPOSTO`, no arquivo `agente.js`. Troque por medidas do seu sistema antes de decidir qualquer coisa.

## Segurança da página

- Uma política de conteúdo (CSP) só deixa rodar código desta pasta.
- Nenhum pedido sai para outro site: sem rastreador, fonte externa ou biblioteca externa.
- Nada é gravado no aparelho.

O desenho completo está em [docs/arquitetura.md](docs/arquitetura.md).

## Licença

Código sob [licença MIT](LICENSE). As fontes de letra usam a [SIL Open Font License](comum/fontes/OFL.txt). Feito por [Jhon Martinez](https://www.jhonmartinez.com).
