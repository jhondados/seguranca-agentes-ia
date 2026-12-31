"""Dados próprios de cada projeto e tabela de cruzamentos com teste de repetição. Uso: python temas.py PASTA_BRUTOS PASTA_DO_MAPA_PIX PASTA_SAIDA"""
import html, io, json, re, sys, zipfile
from pathlib import Path
import numpy as np, pandas as pd
from scipy.stats import spearmanr

B, MP, S = map(Path, sys.argv[1:4]); ler = lambda p: json.loads(Path(p).read_text(encoding="utf-8"))
def grava(n, o): t = json.dumps(o, ensure_ascii=False, separators=(",", ":"), allow_nan=False); (S / n).write_text(t, encoding="utf-8"); print(n, len(t) // 1024, "KB")

# falhas exploradas (CISA) com a chance de exploração (EPSS)
k, ep, sv = ler(B / "kev/kev.json"), ler(B / "kev/epss.json"), ler(B / "kev/ssvc.json"); V = k["vulnerabilities"]
grava("falhas.json", dict(versao=k["catalogVersion"], campos=["cve", "marca", "produto", "nome", "entrada", "prazo", "resgate", "epss", "cwe", "pericia", "automatico", "total", "nota"],
    linhas=[[x["cveID"], x["vendorProject"].strip(), x["product"].strip(), x["vulnerabilityName"].strip(), x["dateAdded"], x["dueDate"], int(x["knownRansomwareCampaignUse"] == "Known"), ep.get(x["cveID"]), (x.get("cwes") or [""])[0], int(str(x.get("forensicTriage")) == "Yes"), {"yes": 1, "no": 0}.get(sv.get(x["cveID"], {}).get("Automatable")), {"total": 1, "partial": 0}.get(sv.get(x["cveID"], {}).get("Technical Impact")), (sv.get(x["cveID"], {}).get("cvss") or [None])[0]] for x in V]))
# portas sondadas nos sensores do CERT.br: mediana diária de cada mês, que resiste a picos de um dia só
p = pd.read_pickle(B / "portas.pkl"); p = p[p.index < "2026-12-30"]; pm = p.resample("MS").median()
grava("portas.json", dict(inicio=[2018, 1], ultimo=str(p.index.max().date()), portas={c: [None if np.isnan(v) else int(v) for v in pm[c]] for c in pm}))
# TIC Empresas 2025: proporções e margem de erro
def planilha(n):
    z = zipfile.ZipFile(B / "cetic/emp.zip"); z = zipfile.ZipFile(io.BytesIO(z.read(n))); ss = [html.unescape("".join(re.findall(r"<t[^>]*>(.*?)</t>", s, re.S))) for s in re.findall(r"<si>(.*?)</si>", z.read("xl/sharedStrings.xml").decode("utf8"), re.S)]; T = {}
    for i, a in enumerate(re.findall(r'<sheet [^>]*name="([^"]*)"', z.read("xl/workbook.xml").decode()), 1):
        L = []
        for r in re.findall(r"<row [^>]*>(.*?)</row>", z.read(f"xl/worksheets/sheet{i}.xml").decode(), re.S):
            c = []
            for at, v in re.findall(r"<c ([^>]*?)(?:/>|>(.*?)</c>)", r, re.S):
                q = re.search(r"<v>(.*?)</v>", v or ""); q = q and q[1]; c.append(ss[int(q)] if q and 't="s"' in at else q)
            L.append([x for x in c if x is not None])
        T[a.strip()] = L
    return T
TP, TM = planilha("tic_empresas_2025_tabela_proporcao_v1.0.xlsx"), planilha("tic_empresas_2025_tabela_margem_de_erro_v1.0.xlsx"); T = {}
for t in ("A1A", "B18", "F1", "H9", "H9A", "H10", "H11", "H13", "D11", "D12", "D16"):
    L, M = TP[t], {(l[0], l[1]): l[2:] for l in TM[t] if len(l) > 2 and l[0] != "Percentual (%)"}
    T[t] = dict(titulo=L[0][0], base=L[1][0], opcoes=L[2][1:], linhas=[[l[0], l[1], [round(float(v), 1) for v in l[2:]], [round(float(v), 1) for v in M[(l[0], l[1])]]] for l in L[4:] if len(l) > 2 and l[0] in ("TOTAL", "PORTE", "REGIÃO", "MERCADOS DE ATUAÇÃO")])
    assert len(T[t]["linhas"]) == 17, t
grava("empresas.json", T)

# cruzamentos: a relação só vale se aparece em dois anos do RS e também no RJ
m, rs = pd.read_pickle(B / "base.pkl"), pd.read_pickle(B / "rs.pkl"); j = ler(S / "municipios.json"); q = pd.DataFrame(j["linhas"], columns=j["campos"]).set_index("cod")
g = rs[rs.k.isin(["golpe", "eletr", "ativos"])].groupby(["cod", "ano"]).size().unstack().reindex(m.index[m.uf == 43]).fillna(0)
RS = q[(q.uf == 43) & (q.pop2026 >= 5000)].copy(); RJ = q[q.uf == 33].copy(); RS["a"], RS["b"] = g[2024] / RS.pop2026, g[2026] / RS.pop2026
X = ["pop2026", "pib_pessoa", "idhm", "idhm_e", "idosos", "internet", "alfabet", "emp_mil", "ocup_mil", "ti_mil", "fin_mil", "dens", "dist", "pix_mes", "pix_pessoas", "pix_cresce", "cresce", "exposicao", "estrutura", "folga"]
rg = np.random.default_rng(7)
def par(d, x, y):
    z = d[[x, y]].dropna(); r, pv = spearmanr(z[x], z[y]); b = [spearmanr(*z.iloc[rg.integers(0, len(z), len(z))].values.T)[0] for _ in range(300)]
    return [round(float(r), 3), round(float(np.percentile(b, 2.5)), 3), round(float(np.percentile(b, 97.5)), 3), float(pv), len(z)]
def semtam(d, x, y):
    z = d[[x, y, "pop2026"]].dropna().rank(); A = np.c_[np.ones(len(z)), z.pop2026]; e = lambda v: v - A @ np.linalg.lstsq(A, v, rcond=None)[0]; return round(float(np.corrcoef(e(z[x].values), e(z[y].values))[0, 1]), 3)
R = {x: dict(rs24=par(RS, x, "a"), rs26=par(RS, x, "b"), rj26=par(RJ, x, "golpes"), sem_tamanho=None if x == "pop2026" else [semtam(RS, x, "b"), semtam(RJ, x, "golpes")]) for x in X}
ps = sorted((v[e][3], x, e) for x, v in R.items() for e in ("rs24", "rs26", "rj26")); lim = max((pv for i, (pv, _, _) in enumerate(ps, 1) if pv <= .05 * i / len(ps)), default=0)
for x, v in R.items():
    s = [v[e] for e in ("rs24", "rs26", "rj26")]; v["repete"] = bool(len({np.sign(a[0]) for a in s}) == 1 and all(a[3] <= lim and a[1] * a[2] > 0 for a in s))
grava("cruzamentos.json", dict(testes=len(ps), corte=lim, relacoes=R, estabilidade=round(float(spearmanr(RS.a, RS.b)[0]), 3)))
for x, v in sorted(R.items(), key=lambda t: -abs(t[1]["rj26"][0])): print(f"{x:12} {v['rs24'][0]:6.2f} {v['rs26'][0]:6.2f} {v['rj26'][0]:6.2f}  sem tamanho {v['sem_tamanho']}  repete {v['repete']}")
vi, es = ler(S / "vitimas.json"), ler(S / "estados.json"); idr = next(e for e in es["estados"] if e["sigla"] == "RS")["idades"]
for t in ("todos", "eletr", "invas"): print(t, dict(zip(es["faixas"], [round(1e5 * a / b, 1) for a, b in zip(vi["tipos"][t]["idade"], idr)])), vi["tipos"][t]["n"])
print({r[1][:20]: r[2][0] for r in T["D11"]["linhas"]}); print(T["D16"]["opcoes"], T["D16"]["linhas"][0]); print(T["D12"]["opcoes"]); print(T["H11"]["opcoes"], T["H9A"]["opcoes"])
