"""Junta as fontes oficiais em uma linha por município. Uso: python base.py PASTA_BRUTOS PASTA_DO_MAPA_PIX"""
import gzip, json, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np, pandas as pd

B, MP = Path(sys.argv[1]), Path(sys.argv[2])
lim = lambda s: re.sub(r"[^A-Z0-9]", "", unicodedata.normalize("NFD", str(s).upper()).encode("ascii", "ignore").decode())
ler = lambda p: json.loads(Path(p).read_text(encoding="utf-8"))


def ibge(nome):
    """{variável: {município: valor}} de uma resposta da API de agregados. Traço, X e ... viram vazio."""
    d = {}
    for v in ler(B / "ibge" / f"{nome}.json"):
        for s in v["resultados"][0]["series"]:
            x = next(iter(s["serie"].values()))
            d.setdefault(int(v["id"]), {})[int(s["localidade"]["id"])] = 0.0 if x == "-" else pd.to_numeric(x, errors="coerce")
    return d


j = ler(MP / "municipios.json")
m = pd.DataFrame(j["linhas"], columns=j["campos"]).set_index("cod")
uf = pd.DataFrame(j["estados"], columns=["id", "sigla", "nome", "regiao", "idhm", "e", "r", "l"]).set_index("id")
m["sigla"], m["regiao"] = m.uf.map(uf.sigla), m.uf.map(uf.regiao)
net, alfa, emp, ej, ek, pib = (ibge(x) for x in ("net", "alfa", "emp", "empJ", "empK", "pib"))
m["internet"] = m.index.map(net[1000381]); m["alfabet"] = m.index.map(alfa[2513])
m["empresas"], m["ocupados"] = m.index.map(emp[367]), m.index.map(emp[707])
m["emp_ti"], m["emp_fin"] = m.index.map(ej[2585]), m.index.map(ek[2585])
m["pib_total"] = m.index.map(pib[37])
b = gzip.decompress((MP / "pix.bin.gz").read_bytes()); n, nm = np.frombuffer(b, "<i4", 2)
pes = np.frombuffer(b, "<i4", n, 8); v = np.frombuffer(b, "<u4", n * nm, 8 + 4 * n).reshape(n, nm)
m["pix_mes"] = v[:, 24:].sum(1) * 1000 / 12 / m["pop2026"]; m["pix_pessoas"] = 100 * pes / m["pop2026"]
m["pix_cresce"] = v[:, 24:].sum(1) / np.where(v[:, 12:24].min(1) > 0, v[:, 12:24].sum(1), np.nan) - 1
# geometria: centro e área aproximada, para distância e densidade
g = gzip.decompress((MP / "municipios.geo.gz").read_bytes()); nc, nd = np.frombuffer(g, "<i4", 2); cab = np.frombuffer(g, "<i4", nc, 8); d = np.frombuffer(g, "<i2", nd, 8 + 4 * nc)
i = k = 0; C = {}
while i < nc:
    cod, q = cab[i], cab[i + 1]; i += 2; A = sx = sy = 0
    for _ in range(q):
        t, x0, y0 = cab[i:i + 3]; i += 3
        p = np.vstack([[0, 0], d[k:k + 2 * (t - 1)].reshape(-1, 2)]).cumsum(0) + [x0, y0]; k += 2 * (t - 1)
        x, y = p[:, 0] / 1000, p[:, 1] / 1000; c = x * np.roll(y, -1) - np.roll(x, -1) * y; a = c.sum() / 2
        if abs(a) > 0: A += a; sx += ((x + np.roll(x, -1)) * c).sum() / 6; sy += ((y + np.roll(y, -1)) * c).sum() / 6
    C[int(cod)] = (sx / A, sy / A, abs(A) * 111.32 ** 2 * np.cos(np.radians(sy / A)))
m["lon"], m["lat"], m["area"] = (m.index.map({c: z[q] for c, z in C.items()}) for q in range(3))
ar = ibge("area")   # área e densidade oficiais; o contorno simplificado só serve para o centro
m["area"], m["dens"] = m.index.map(ar[6318]), m.index.map(ar[614])
assert abs(m.area.sum() / 8510000 - 1) < .01, "a soma das áreas não bate com a do Brasil"
# distância até a cidade de 300 mil habitantes ou mais mais próxima
G = m[m.pop2026 >= 3e5]; rad = np.radians
a = np.sin((rad(m.lat.values)[:, None] - rad(G.lat.values)) / 2) ** 2 + np.cos(rad(m.lat.values))[:, None] * np.cos(rad(G.lat.values)) * np.sin((rad(m.lon.values)[:, None] - rad(G.lon.values)) / 2) ** 2
m["dist"] = (6371 * 2 * np.arcsin(np.sqrt(a))).min(1)
# registros policiais: Rio Grande do Sul, caso a caso; Rio de Janeiro, por mês
rs = pd.concat([pd.read_pickle(B / "ssp" / f"rs{y}.pkl").assign(ano=2000 + int(y)) for y in ("24", "25", "26")])
rs["k"] = rs.tipo.map(lambda t: "eletr" if "ELETRONICA" in t else "ativos" if "ATIVOS" in t else "golpe" if t.startswith("ESTELIONATO") else "outras" if t.startswith("OUTRAS FRAUDES") else "invas" if t.startswith("INVASAO") else "ident" if t.startswith("FALSA IDENT") else None)
rs = rs[rs.k.notna()].copy()
cod = {lim(x.nome): c for c, x in m[m.uf == 43].iterrows()}
cod.update({lim(k): cod[lim(v)] for k, v in {"SANTANA DO LIVRAMENTO": "Sant'Ana do Livramento", "PINTO BANDEIRA (BENTO GONC)": "Pinto Bandeira", "DR MAURICIO CARDOSO": "Doutor Maurício Cardoso"}.items() if lim(v) in cod})
rs["cod"] = rs.mun.map(lim).map(cod); fora = rs[rs.cod.isna()].mun.value_counts()
print("sem código:", len(rs[rs.cod.isna()]), fora.head(8).to_dict())
rs.to_pickle(B / "rs.pkl")
ult = pd.to_datetime(rs.data, format="%d/%m/%Y", errors="coerce"); rs["mes"] = ult.dt.year * 12 + ult.dt.month - 1
doze = rs[(rs.mes >= 2025 * 12 + 11) & (rs.mes <= 2026 * 12 + 10)]   # dezembro de 2025 a novembro de 2026
x = doze.pivot_table(index="cod", columns="k", values="seq", aggfunc="count", fill_value=0)
for k in x: m.loc[m.uf == 43, "rs_" + k] = x[k].reindex(m[m.uf == 43].index).fillna(0)
rj = pd.read_csv(B / "ssp/rj-mun.csv", sep=";", encoding="latin1", decimal=","); q = rj[(rj.ano * 12 + rj.mes - 1).between(2025 * 12 + 11, 2026 * 12 + 10)]
m.loc[m.uf == 33, "rj_golpe"] = q.groupby("fmun_cod").estelionato.sum().reindex(m[m.uf == 33].index)
t = subprocess.run(["pdftotext", "-raw", "-f", "115", "-l", "125", str(B / "fbsp/anuario-2026.pdf"), "-"], capture_output=True).stdout.decode("latin1"); t = t[t.index("Estelionato e Estelionato por meio eletr"):]
nb = lambda s: None if s == "..." else float(s.replace(".", "").replace(",", "."))
U = {}
for l in t.splitlines()[:60]:
    z = re.match(r"(.+?)(?: \(4\))? ((?:[\d.,-]+|\.\.\.)(?: (?:[\d.,-]+|\.\.\.)){9})$", l)
    if z and z[1] in set(uf.nome) | {"Brasil"}: U[z[1]] = [nb(s) for s in z[2].split()]
assert len(U) == 28 and abs(sum(v[1] for k, v in U.items() if k != "Brasil") - U["Brasil"][1]) < 2, "tabela do Anuário não fecha"
uf["golpe25"], uf["eletr25"], uf["golpe24"], uf["eletr24"] = (uf.nome.map({k: v[q] for k, v in U.items()}) for q in (1, 6, 0, 5)); uf["taxa25"], uf["etaxa25"] = uf.nome.map({k: v[3] for k, v in U.items()}), uf.nome.map({k: v[8] for k, v in U.items()})
m.to_pickle(B / "base.pkl"); uf.to_pickle(B / "uf.pkl")
print(m.describe().T[["count", "min", "50%", "max"]].to_string()); print(m[["rs_golpe", "rs_eletr", "rs_invas", "rs_ativos", "rj_golpe"]].sum()); print(m.loc[4314902].to_dict())
