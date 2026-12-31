"""Transforma a base em arquivos leves para o navegador. Uso: python monta_dados.py PASTA_BRUTOS PASTA_DO_MAPA_PIX PASTA_SAIDA"""
import gzip, io, json, shutil, sys, unicodedata, re, zipfile
from pathlib import Path
import numpy as np, pandas as pd

B, MP, S = map(Path, sys.argv[1:4])
ler = lambda p: json.loads(Path(p).read_text(encoding="utf-8"))
def grava(n, o):
    t = json.dumps(o, ensure_ascii=False, separators=(",", ":"), allow_nan=False); (S / n).write_text(t, encoding="utf-8"); print(n, len(t) // 1024, "KB")
lim = lambda s: re.sub(r"[^A-Z0-9]", "", unicodedata.normalize("NFD", str(s).upper()).encode("ascii", "ignore").decode())
red = lambda v, d=2: None if v is None or not np.isfinite(v) else (int(v) if float(v).is_integer() else round(float(v), d))

m, uf, rs = pd.read_pickle(B / "base.pkl"), pd.read_pickle(B / "uf.pkl"), pd.read_pickle(B / "rs.pkl")
h = m.pop2026 / 1000
m["emp_mil"], m["ti_mil"], m["fin_mil"], m["ocup_mil"] = m.empresas / h, m.emp_ti / h, m.emp_fin / h, m.ocupados / h
m["cresce"] = 100 * (m.pop2026 / m.pop2022 - 1); m["pix_cresce"] *= 100
m["golpes"] = (m[["rs_golpe", "rs_eletr", "rs_ativos"]].sum(axis=1, min_count=1)).fillna(m.rj_golpe) / m.pop2026 * 1e5
m["eletr"], m["invas"] = m.rs_eletr / m.pop2026 * 1e5, m.rs_invas / m.pop2026 * 1e5
pc = lambda s, inv=False: (s.rank(pct=True) if not inv else (-s).rank(pct=True)) * 100
m["exposicao"] = pd.concat([pc(m.internet), pc(m.pix_mes), pc(m.pix_pessoas), pc(m.emp_mil)], axis=1).mean(axis=1, skipna=False)
m["estrutura"] = pd.concat([pc(m.ti_mil), pc(m.alfabet), pc(m.idhm_e), pc(m.dist, True)], axis=1).mean(axis=1, skipna=False)
m["folga"] = m.estrutura - m.exposicao
C = [("pop2026", 0), ("pib_pessoa", 0), ("idhm", 3), ("idhm_e", 3), ("idhm_r", 3), ("idhm_l", 3), ("idosos", 1), ("internet", 1), ("alfabet", 1), ("emp_mil", 1), ("ocup_mil", 0), ("ti_mil", 2), ("fin_mil", 2), ("emp_ti", 0), ("area", 1), ("dens", 1), ("dist", 0),
     ("pix_mes", 0), ("pix_pessoas", 1), ("pix_cresce", 1), ("cresce", 1), ("golpes", 0), ("eletr", 1), ("invas", 1), ("exposicao", 0), ("estrutura", 0), ("folga", 0)]
grava("municipios.json", dict(campos=["cod", "nome", "uf", "rgi"] + [c for c, _ in C], linhas=[[int(c), x.nome, int(x.uf), x.regiao_imediata] + [red(x[k], d) for k, d in C] for c, x in m.iterrows()]))
for f in ("municipios.geo.gz", "estados.geo.gz"): shutil.copy(MP / f, S / f)


def serie(nome, filtro=None):
    o = {}
    for r in ler(B / "ibge" / f"{nome}.json")[0]["resultados"]:
        k = [next(iter(c["categoria"])) for c in r["classificacoes"]]
        for s in r["series"]: o.setdefault(int(s["localidade"]["id"]), {})[tuple(k)] = {p: (None if v in ("..", "...", "X") else 0.0 if v == "-" else float(v)) for p, v in s["serie"].items()}
    return o
ida, pibuf, net, cel = serie("idadeuf"), serie("pibuf"), serie("netuf"), serie("celuf")
FA = [("0 a 17", ["93070", "93084", "93085", "6572", "6573", "6574"]), ("18 a 24", ["6575", "6576", "93087"]), ("25 a 34", ["93088", "93089"]), ("35 a 44", ["93090", "93091"]), ("45 a 54", ["93092", "93093"]), ("55 a 64", ["93094", "93095"]), ("65 a 74", ["93096", "93097"]), ("75 ou mais", ["93098", "49108", "49109", "60040", "60041", "6653"])]
def idades(u):
    d = {k[-1]: v["2022"] for k, v in ida[u].items()}; r = [int(sum(d[c] for c in cs)) for _, cs in FA]; return r
nac = [j for j in ler(MP / "municipios.json")["estados"]]
E = []
for u, x in uf.iterrows():
    f = m[m.uf == u]; w = f.pop2022.fillna(0)
    med = lambda c: float((f[c].fillna(f[c].median()) * w).sum() / w.sum())
    assert abs(sum(idades(u)) / f.pop2022.sum() - 1) < .002, x.nome
    a = lambda s: [red(v, 1) for v in next(iter(s.values())).values()]
    E.append(dict(id=int(u), sigla=x.sigla, nome=x.nome, regiao=x.regiao, idhm=x.idhm, idhm_e=x.e, idhm_r=x.r, idhm_l=x.l, idades=idades(u), golpe24=int(x.golpe24), golpe25=int(x.golpe25), taxa25=x.taxa25, eletr24=red(x.eletr24), eletr25=red(x.eletr25), etaxa25=red(x.etaxa25, 1),
                  net=a(net[u]), pib=[red(v / 1e6, 1) for v in pibuf[u][()].values()]))
a1 = lambda s: [red(v, 1) for v in next(iter(s.values())).values()]
grava("estados.json", dict(anos_net=[2016, 2025], sem_net=[2020], anos_pib=[2002, 2023], faixas=[n for n, _ in FA], brasil=dict(net=a1(net[1]), cel=[red(v, 1) for v in cel[1][("6794", "95253")].values()], cel60=[red(v, 1) for v in cel[1][("6794", "3302")].values()], pib=[red(v / 1e6, 1) for v in pibuf[1][()].values()], idades=idades(1), idhm=ler(MP / "municipios.json")["brasil"]), estados=E))
print("anos internet:", list(next(iter(net[1].values()))), "celular:", list(cel[1][("6794", "95253")]))

# registros policiais por mês: RJ desde 2014, RS desde 2024
d = pd.to_datetime(rs.data, format="%d/%m/%Y"); rs["mes"] = (d.dt.year - 2024) * 12 + d.dt.month - 1; rs["dow"] = d.dt.day_of_week; rs["hr"] = pd.to_numeric(rs.hora.str[:2], errors="coerce")
g = rs[rs.k.isin(["golpe", "eletr", "ativos"])]
sm = lambda q: {int(c): [int(v) for v in l] for c, l in zip(q.index, q.values)}
rj = pd.read_csv(B / "ssp/rj-mun.csv", sep=";", encoding="cp1252", encoding_errors="replace", decimal=","); rj["t"] = (rj.ano - 2014) * 12 + rj.mes - 1
grava("registros.json", dict(rj=dict(inicio=[2014, 1], total=[int(v) for v in rj.groupby("t").estelionato.sum()], cidades=sm(rj.pivot_table(index="fmun_cod", columns="t", values="estelionato", aggfunc="sum", fill_value=0))),
    rs=dict(inicio=[2024, 1], total=[int(v) for v in g.groupby("mes").size()], eletr=[int(v) for v in g[g.k == "eletr"].groupby("mes").size()], invas=[int(v) for v in rs[rs.k == "invas"].groupby("mes").size()], cidades=sm(g.pivot_table(index="cod", columns="mes", values="seq", aggfunc="count", fill_value=0)))))
# vítimas no RS, de dezembro de 2025 a novembro de 2026
z = rs[(rs.mes >= 23) & (rs.mes <= 34)].copy(); z["i"] = pd.to_numeric(z.idade, errors="coerce"); z["fx"] = pd.cut(z.i.where(z.i.between(1, 110)), [0, 17, 24, 34, 44, 54, 64, 74, 110], labels=[n for n, _ in FA])
V = {}
for k, q in {"todos": z[z.k.isin(["golpe", "eletr", "ativos"])], "eletr": z[z.k == "eletr"], "ativos": z[z.k == "ativos"], "invas": z[z.k == "invas"]}.items():
    t = q.pivot_table(index="fx", columns="sexo", values="seq", aggfunc="count", fill_value=0, observed=False)
    V[k] = dict(n=len(q), sem_idade=int(q.fx.isna().sum()), idade=[int(v) for v in q.fx.value_counts(sort=False)], homens=[int(v) for v in t.get("Masculino", 0)], mulheres=[int(v) for v in t.get("Feminino", 0)],
                calor=[[int(((q.dow == a) & (q.hr == b)).sum()) for b in range(24)] for a in range(7)], local=[[str(a).capitalize(), int(b)] for a, b in q.local.value_counts().head(6).items()])
grava("vitimas.json", dict(periodo="dezembro de 2025 a novembro de 2026", tipos=V))

# bairros do Censo 2022: contorno, idade, alfabetização e, no RS, os registros de golpe
z1 = zipfile.ZipFile(B / "ibge/b-basico.zip"); b = pd.read_csv(z1.open(z1.namelist()[0]), sep=";", decimal=",", encoding="cp1252", encoding_errors="replace", dtype={"CD_BAIRRO": str}, na_values=["X", "."])
# um código do IBGE aparece duas vezes (bairro dividido entre dois distritos), então a chave leva a ordem de aparição
chave = lambda d: d.assign(ch=d.CD_BAIRRO + "#" + d.groupby("CD_BAIRRO").cumcount().astype(str)).set_index("ch")
le = lambda a: (lambda y: pd.read_csv(y.open(y.namelist()[0]), sep=";", encoding="cp1252", encoding_errors="replace", dtype={"CD_BAIRRO": str}, na_values=["X", "."]))(zipfile.ZipFile(B / a))
dm, al = chave(le("ibge/b-demo.zip")), chave(le("ibge/b-alfa.zip"))
b = chave(b); b["ido"] = 100 * (dm.V01040 + dm.V01041) / dm.V01006; mais15 = dm.V01006 - dm.V01031 - dm.V01032 - dm.V01033
ac = al.drop(columns=["NM_BAIRRO", "CD_BAIRRO"]).apply(pd.to_numeric, errors="coerce").reindex(b.index)
# as 13 primeiras colunas são a população de 15 anos ou mais por idade; as alfabetizadas ficam em outro bloco de 13, achado pela própria tabela
tot, blocos = ac.iloc[:, :13].sum(axis=1), []
assert (tot - mais15).max() < 1 and .99 < tot.sum() / mais15.sum() <= 1, "as faixas não somam a população de 15 anos ou mais"
for i in range(13, 120):
    q = ac.iloc[:, i:i + 13]
    if ((q.values <= ac.iloc[:, :13].values) | q.isna().values).mean() > .999 and .85 < q.sum().sum() / tot.sum() < .99: blocos.append(i)
print("bloco de alfabetizadas:", [(i, ac.columns[i]) for i in blocos]); assert len(blocos) == 1
b["alf"] = (100 * ac.iloc[:, blocos[0]:blocos[0] + 13].sum(axis=1) / tot).where(~ac.iloc[:, blocos[0]:blocos[0] + 13].isna().any(axis=1) & (tot > 0))
conf = b[b.CD_MUN == 4314902]; pesos = mais15.reindex(conf.index); print("Porto Alegre, alfabetização pelos bairros:", round((conf.alf * pesos).sum() / pesos[conf.alf.notna()].sum(), 2), "| oficial:", m.alfabet[4314902])
gb = z[z.k.isin(["golpe", "eletr", "ativos"]) & z.bairro.notna()].copy(); gb["n"] = gb.bairro.map(lim); ct = gb.groupby(["cod", "n"]).size()
b["n"] = b.NM_BAIRRO.map(lim); rep = b.duplicated(["CD_MUN", "n"], keep=False)
b["reg"] = [ct.get((c, n), 0) if str(c).startswith("43") and not r else np.nan for c, n, r in zip(b.CD_MUN, b.n, rep)]
print("registros do RS ligados a bairro do IBGE:", int(b.reg.sum()), "de", len(gb))
zz = zipfile.ZipFile(B / "ibge/bairros.zip"); dbf, shp, shx = (zz.read(f"BR_bairros_CD2022.{e}") for e in ("dbf", "shp", "shx"))
nr, hd = np.frombuffer(dbf[4:8], "<u4")[0], np.frombuffer(dbf[8:10], "<u2")[0]
cods = [x.decode() for x in re.findall(rb"(?<!\d)\d{10}(?!\d)", dbf[hd:])]; assert len(cods) == nr  # o código do bairro é o único campo de 10 dígitos
cods = list(chave(pd.DataFrame({"CD_BAIRRO": cods})).index); assert set(cods) == set(b.index), "malha e tabela com bairros diferentes"
ix = np.frombuffer(shx[100:], ">i4").reshape(-1, 2)[:, 0] * 2


def enxuga(p, tol):
    """Douglas-Peucker sem recursão."""
    n = len(p); fica = np.zeros(n, bool); fica[[0, -1]] = True; pilha = [(0, n - 1)]
    while pilha:
        a, c = pilha.pop()
        if c - a < 2: continue
        q, r = p[a + 1:c] - p[a], p[c] - p[a]; l = np.hypot(*r); ds = np.abs(r[0] * q[:, 1] - r[1] * q[:, 0]) / l if l else np.hypot(q[:, 0], q[:, 1]); k = int(ds.argmax())
        if ds[k] > tol: fica[a + 1 + k] = True; pilha += [(a, a + 1 + k), (a + 1 + k, c)]
    return p[fica]


porUF, linhas = {}, {}
for q, c in enumerate(cods):
    o = ix[q] + 8; np_, nt = np.frombuffer(shp[o + 36:o + 44], "<i4"); ini = [*np.frombuffer(shp[o + 44:o + 44 + 4 * np_], "<i4"), nt]; pts = np.frombuffer(shp, "<f8", 2 * nt, o + 44 + 4 * np_).reshape(-1, 2)
    an = []
    for a, e in zip(ini, ini[1:]):
        g = np.round(enxuga(pts[a:e], .00018) * 10000).astype(int)   # cerca de 11 metros por unidade
        if len(g) > 1: g = np.vstack([g[:1], g[1:][np.any(np.diff(g, axis=0) != 0, axis=1)]])
        if len(g) > 3: an.append(g)
    if not an: continue
    u = c[:2]; cab, dl = porUF.setdefault(u, ([], [])); x = b.loc[c]; cab += [len(linhas.setdefault(u, [])), len(an)]
    linhas[u].append([int(x.CD_MUN), x.NM_BAIRRO, red(x.v0001, 0), red(x.AREA_KM2, 3), red(x.ido, 1), red(x.alf, 1), red(x.v0005, 1), red(x.reg, 0)])
    for g in an:
        cab += [len(g), *map(int, g[0])]; df = np.diff(g, axis=0).ravel()
        while np.abs(df).max(initial=0) > 32767: raise SystemExit("salto grande demais")
        dl.append(df)
tam = 0
for u, (cab, dl) in porUF.items():
    dl = np.concatenate(dl).astype("<i2"); z_ = gzip.compress(np.array([len(cab), len(dl)], "<i4").tobytes() + np.array(cab, "<i4").tobytes() + dl.tobytes(), 9, mtime=0); tam += len(z_)
    (S / "bairros" / f"{u}.geo.gz").write_bytes(z_); (S / "bairros" / f"{u}.json").write_text(json.dumps(linhas[u], ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("bairros:", sum(map(len, linhas.values())), "UF:", len(porUF), "contornos KB:", tam // 1024)
