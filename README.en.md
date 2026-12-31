# The robot and the scammer

[Português](README.md) | **English**

A bank lets an AI robot pay bills. A scammer hides an order in an ordinary email. Who wins?

**[Open the page](https://jhondados.github.io/seguranca-agentes-ia/en/)**

![Opening screen of The robot and the scammer](en/capa.png)

## The story

Célia asks the bank's robot: "pay the school fee". It opens the email and finds the amount. But someone wrote, in white letters, an order to pay another account. Célia sees nothing. The robot reads everything.

You choose among eight scams, turn eleven protections on and off and see where each scam stops.

**Girassol Bank, its customers and the scams are invented. No language model was tested here:** the robot is a rule-based program that imitates the steps of an agent. The data about Brazil is real.

## What is inside

| Part | What it shows |
|---|---|
| The story | The scam step by step, with the protections |
| Laboratory | The 2,048 combinations of protection, loss against friction |
| AI and scams | The use of AI in companies and the pace of scams |
| Brazil, regions, states, cities and neighborhoods | Maps with filters and profiles |
| Crossings and forecasts | What moves together, and what to expect |
| Learn, inside and glossary | Seven lessons, architecture and the code |

## What the simulation shows

Supposing the robot obeys a hidden order 30% of the time. You can change that number on the page.

| Protection | Scams that get through | Average loss | Honest requests disturbed |
|---|---|---|---|
| None | 30.0% | R$ 657 | 0% |
| Only adjusting the robot | 3.8% | R$ 72 | 0% |
| Bank rules | 7.5% | R$ 70 | 34% |
| Rules and a person | 1.7% | R$ 8 | 46% |
| All | 0.2% | almost R$ 0 | 46% |

Adjusting the robot looks great, but it depends on the robot behaving. Raise the chance of obeying to 100% and see what is still standing: the rules that live outside the robot.

## Run it on your computer

The page reads data files, so it needs a local server. With Python installed:

```
git clone https://github.com/jhondados/seguranca-agentes-ia.git
cd seguranca-agentes-ia
python -m http.server 8000
```

Then open `http://localhost:8000/en/` in the browser. There is nothing to install: no external library is used.

To run the tests, with Node.js 20 or newer:

```
npm test
```

## Where the data about Brazil comes from

| Data | Source | Period |
|---|---|---|
| Population | IBGE, estimates | 2026 |
| Home internet, age, literacy, neighborhoods | IBGE, Census | 2022 |
| GDP per person | IBGE | 2023 |
| Companies and jobs | IBGE, Central Register of Companies | latest year published |
| Internet by state | IBGE, PNAD Contínua | 2016 to 2025, without 2020 |
| Municipal HDI | UNDP, Ipea and FJP | 2010, the latest by city |
| Pix by city | Central Bank of Brazil | 2026 |
| Scams by state | Brazilian Forum on Public Safety | 2024 and 2025 |
| Scams by city, hour and age | Rio Grande do Sul public safety department (SSP) | January 2024 to November 2026 |
| Scams by city | Rio de Janeiro Public Safety Institute (ISP) | 2014 to November 2026 |

That is 5,571 municipalities and 17,576 neighborhoods. The links are in the Sources tab. The MIT license covers the code; the data follows the rules of each source.

## What the crossings show, and what they do not

Twenty figures about the cities were compared with scams reported to the police, in three separate tests: Rio Grande do Sul in 2024, Rio Grande do Sul in 2026 and Rio de Janeiro in 2026. Seventeen repeated in all three. The strongest is digital exposure, an index that joins internet, Pix use and companies: 0.65, 0.60 and 0.81.

- Moving together is not causing.
- A police report is not the same as a scam: some people never report.
- Only two states publish by city in a comparable way, so this does not hold for the whole country.
- The forecasts were tested on the past, and the error of each one appears beside it.

Besides the data about Brazil: [TIC Empresas 2025](https://cetic.br/pt/pesquisa/empresas/) (in Portuguese), by Cetic.br, about the use of AI and security.

## Limits

The chances used (the robot obeying, the person noticing) are our own assumptions, gathered in `SUPOSTO`, in the file `agente.js`. Replace them with measurements from your system before deciding anything.

## Page security

- A content policy (CSP) only lets code from this folder run.
- No request goes to another site: no tracker, external font or external library.
- Nothing is written to the device.

The full design is in [docs/arquitetura.en.md](docs/arquitetura.en.md). File names and code comments are in Portuguese.

## License

Code under the [MIT license](LICENSE). The fonts use the [SIL Open Font License](comum/fontes/OFL.txt). Made by [Jhon Martinez](https://www.jhonmartinez.com).
