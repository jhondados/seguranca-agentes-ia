# Architecture of The robot and the scammer

[Português](arquitetura.md) | **English**

## The path

```mermaid
flowchart LR
  A[Customer request] --> C[Robot proposes an action]
  B[Email, not trusted] --> C
  C --> D{Bank rules}
  D -- refuse --> X[Stopped]
  D -- pass --> E{Does a person confirm?}
  E -- refuses --> X
  E -- accepts --> F[Action done]
  F --> G[Alert and time to dispute]
```

## The files

| File | Role |
|---|---|
| `agente.js` | scams, protections, math and random draw |
| `app.js` | scene, tabs and charts |
| `conteudo.js` | lessons, glossary and sources |
| `comum/calculos.js` | statistics and forecasting |
| `comum/mapa.js` | map of Brazil |
| `comum/graficos.js` | charts |
| `comum/territorio.js` | region, state, city and neighborhood tabs |
| `en/` | the same page in English, generated from the files above |
| `dados/*.py` | data preparation |

## Risks considered

| Risk | What was done |
|---|---|
| Order hidden in an email (OWASP LLM01, 2025) | Separate text from orders, find hidden letters, check against the request |
| Robot with too much power (OWASP LLM06, 2025) | Only the tools the task needs |
| Payment to a new account | Only pay known recipients, cap per payment and per day |
| Statement sent outside | Data exit closed |
| Order planted in the memory | Memory cleared at every conversation |

## Layers

1. **Transport:** HTTPS with TLS, provided by GitHub Pages when published.
2. **Browser:** a content policy that only accepts this folder.
3. **Page:** escaped text, no external library.
4. **Data:** only aggregated public numbers; no victim names.
5. **Quality:** automated tests with `npm test`.

## Rebuilding the data

The programs in `dados/` read the raw files from the sources, which are large and not in the repository. Download them from the links in the Sources tab. The expected folders are listed at the start of each program.
