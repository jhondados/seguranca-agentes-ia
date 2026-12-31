// Generated from the Portuguese original, one folder up. Edit that one, not this one.
// Dados do Brasil: carga, indicadores, filtros e estado compartilhado entre as abas
import { num, curto, reais, pc, sinal } from './base.js';
import { mediaPesada, postos } from './calculos.js';
export const REG = ['North', 'Northeast', 'Central-West', 'Southeast', 'South'], CORREG = { North: '#0f9d8a', Northeast: '#e0751a', 'Central-West': '#8a4fd6', Southeast: '#1d5ed8', South: '#c8367a' };
const C22 = 'IBGE, 2022 Census', BC = 'Central Bank of Brazil, Pix by municipality, Dec 2025 to Nov 2026', EMP = 'IBGE, Central Register of Companies 2024';
// n: nome; c: nome curto; f: formato; o: o que é; s: fonte; g: como o grupo é calculado (soma ou média pela população)
export const IND = {
  internet: { n: 'Homes with internet', c: 'Home internet', f: (v) => pc(v), o: 'Out of every 100 occupied homes, how many have internet.', s: C22 + ', table 9936' },
  pix_mes: { n: 'Pix paid per resident, per month', c: 'Pix per resident', f: reais, o: 'Value of the Pix payments (Brazil\'s instant payments) made by people in the city, divided by its residents.', s: BC },
  pix_pessoas: { n: 'People who paid with Pix, per 100 residents', c: 'Pix users', f: (v) => num(v, 1), o: 'Accounts of people in the city that paid with Pix in November 2026, per 100 residents. It goes over 100 where there are more active accounts than residents.', s: BC },
  pib_pessoa: { n: 'GDP per person', c: 'GDP per person', f: reais, o: 'Wealth produced in the city in one year, divided by its residents. A city with a power plant or a port ranks high without its residents being rich.', s: 'IBGE, Municipal GDP 2023' },
  idhm: { n: 'Municipal HDI', c: 'Municipal HDI', f: (v) => num(v, 3), o: 'A score from 0 to 1 that combines income, education and long life. The latest HDI by city is from 2010.', s: 'UNDP, Ipea and FJP, Atlas Brasil, 2010' },
  idhm_e: { n: 'Municipal HDI, education component', c: 'Education HDI', f: (v) => num(v, 3), o: 'The education part of the municipal HDI.', s: 'UNDP, Ipea and FJP, Atlas Brasil, 2010' },
  idosos: { n: 'Residents aged 60 or over', c: 'Older people', f: (v) => pc(v), o: 'Out of every 100 residents, how many are 60 or over.', s: C22 },
  alfabet: { n: 'People aged 15 or over who can read and write', c: 'Literacy', f: (v) => pc(v), o: 'Literacy rate of people aged 15 or over.', s: C22 + ', table 9543' },
  emp_mil: { n: 'Companies per thousand residents', c: 'Companies', f: (v) => num(v, 1), o: 'Active companies and other organizations per thousand residents.', s: EMP },
  ti_mil: { n: 'Information and communication companies per thousand residents', c: 'Technology companies', f: (v) => num(v, 2), o: 'Companies in section J of CNAE, Brazil\'s business classification: software, internet, telecom and media. It is the closest sign that "there are tech people around".', s: EMP + ', table 9418' },
  fin_mil: { n: 'Financial companies per thousand residents', c: 'Financial companies', f: (v) => num(v, 2), o: 'Companies in section K of CNAE: banks, insurance and related services.', s: EMP + ', table 9418' },
  ocup_mil: { n: 'People working in companies, per thousand residents', c: 'Jobs', f: (v) => num(v), o: 'People working in companies in the city, per thousand residents.', s: EMP },
  dens: { n: 'Residents per km²', c: 'Density', f: (v) => num(v, 1), o: 'Residents divided by the official area of the city.', s: C22 + ', table 4714', log: true },
  dist: { n: 'Distance to a large city', c: 'Distance', f: (v) => num(v) + ' km', o: 'Straight line to the nearest city with 300 thousand residents or more.', s: 'This project\'s own calculation from IBGE boundaries' },
  pop2026: { n: 'Population', c: 'Population', f: curto, o: 'Estimated residents in 2026.', s: 'IBGE, 2026 estimate', g: 'soma', log: true },
  cresce: { n: 'Population growth since 2022', c: 'Growth', f: (v) => sinal(v), o: 'How much the estimated 2026 population changed compared with the 2022 Census.', s: 'IBGE' },
  pix_cresce: { n: 'Pix growth in one year', c: 'Pix growth', f: (v) => sinal(v), o: 'Value paid in the last 12 months against the 12 before.', s: BC },
  golpes: { n: 'Reported scams per 100 thousand residents', c: 'Reported scams', f: (v) => num(v), o: 'Scam cases (estelionato) reported to the police in 12 months. Only the states of RS and RJ publish them by city in a way that can be compared here. A report is not the same as a scam suffered: many people never report.', s: 'SSP/RS and ISP/RJ, Dec 2025 to Nov 2026' },
  eletr: { n: 'Reported electronic fraud per 100 thousand residents', c: 'Electronic fraud', f: (v) => num(v, 1), o: 'Scams by electronic fraud reported in 12 months, Rio Grande do Sul only.', s: 'SSP/RS, Dec 2025 to Nov 2026' },
  invas: { n: 'Reported device intrusion per 100 thousand residents', c: 'Device intrusion', f: (v) => num(v, 1), o: 'The crime of breaking into a phone or computer, reported in 12 months, Rio Grande do Sul only.', s: 'SSP/RS, Dec 2025 to Nov 2026' },
  exposicao: { n: 'Digital exposure (0 to 100)', c: 'Exposure', f: (v) => num(v), o: 'Average of the city\'s position in four rankings: homes with internet, Pix per resident, people who use Pix and companies per resident. Close to 100: a lot of digital life, a lot to lose.', s: 'This project\'s index, with IBGE and Central Bank data' },
  estrutura: { n: 'Support structure (0 to 100)', c: 'Support', f: (v) => num(v), o: 'Average position in four rankings: technology companies per resident, literacy, education HDI and closeness to a large city.', s: 'This project\'s index, with IBGE and Atlas Brasil data' },
  folga: { n: 'Support minus exposure', c: 'Margin', f: (v) => sinal(v, 0, Math.abs(Math.round(v)) === 1 ? ' point' : ' points'), o: 'Negative: digital life grew more than the support nearby. Positive: there is support to spare for that much digital life.', s: 'This project\'s index', div: true },
};
for (const [k, v] of Object.entries(IND)) v.k = k;
export const PORTES = [['', 'All sizes'], ['p', 'Up to 20 thousand residents'], ['m', '20 to 100 thousand'], ['g', '100 to 500 thousand'], ['e', 'Over 500 thousand']];
export const porteDe = (p) => (p <= 2e4 ? 'p' : p <= 1e5 ? 'm' : p <= 5e5 ? 'g' : 'e');

export const D = {};   // tudo o que foi carregado
export const pasta = new URL('../../comum/dados/', import.meta.url), aqui = new URL('./dados/', import.meta.url), NOSSOS = ['estados.json', 'empresas.json', 'vitimas.json'];
export const json = (n) => fetch(new URL(n, NOSSOS.includes(n) ? aqui : pasta)).then((r) => { if (!r.ok) throw Error('I could not open ' + n); return r.json(); });
export const abreGz = async (n) => { const r = await fetch(new URL(n, pasta)); if (!r.ok) throw Error('I could not open ' + n); const b = await r.arrayBuffer(), u = new Uint8Array(b); return u[0] === 31 && u[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
export async function carrega(extras = []) {
  const [m, e, c, g, gu, ...x] = await Promise.all([json('municipios.json'), json('estados.json'), json('cruzamentos.json'), abreGz('municipios.geo.gz'), abreGz('estados.geo.gz'), ...extras.map((n) => json(n + '.json'))]);
  D.M = m.linhas.map((l, k) => { const o = { k }; m.campos.forEach((n, i) => { o[n] = l[i]; }); o.porte = porteDe(o.pop2026); return o; }); D.porCod = new Map(D.M.map((o) => [o.cod, o]));
  D.E = e.estados; D.base = e; D.UF = new Map(D.E.map((u) => [u.id, u])); for (const o of D.M) { o.sigla = D.UF.get(o.uf).sigla; o.reg = D.UF.get(o.uf).regiao; }
  D.cruza = c; D.gm = g; D.gu = gu; extras.forEach((n, i) => { D[n] = x[i]; }); D.pos = {}; return D;
}
/** Posição de 0 a 100 da cidade entre todas as que têm o dado. */
export function posicao(ind, m) { let p = D.pos[ind]; if (!p) { const L = D.M.filter((o) => o[ind] != null), r = postos(L.map((o) => o[ind])); p = D.pos[ind] = new Map(L.map((o, i) => [o.k, L.length > 1 ? (100 * (r[i] - 1)) / (L.length - 1) : 50])); p.n = L.length; } return p.get(m.k); }
export const ordem = (ind, m) => { const p = posicao(ind, m); return p == null ? null : { pos: Math.round((1 - p / 100) * (D.pos[ind].n - 1)) + 1, n: D.pos[ind].n }; };
/** Valor de um grupo de cidades: soma para população; média pesada pela população para o resto. */
export function grupo(L, ind) { return IND[ind].g === 'soma' ? L.reduce((a, o) => a + (o[ind] || 0), 0) : mediaPesada(L.map((o) => o[ind]), L.map((o) => o.pop2026)); }
export const valorUF = (id, ind) => { const u = D.UF.get(id); return u[ind] != null && ind.startsWith('idhm') ? u[ind] : grupo(D.M.filter((o) => o.uf === id), ind); };

// Estado da tela, igual para todas as abas, guardado no endereço da página
export const E = { reg: '', uf: 0, k: -1, porte: '', ind: 'exposicao', x: 'exposicao', y: 'golpes', aba: '' };
const ouve = new Set(); export const aoMudar = (f) => (ouve.add(f), () => ouve.delete(f));
export function muda(o) { const antes = { ...E }; Object.assign(E, o); if ('reg' in o && o.reg && E.uf && D.UF.get(E.uf).regiao !== o.reg) { E.uf = 0; E.k = -1; } if ('uf' in o && !('k' in o)) E.k = -1; if (E.k >= 0) { E.uf = D.M[E.k].uf; } if (E.uf) E.reg = D.UF.get(E.uf).regiao; grava(); if (Object.keys(E).some((k) => k !== 'aba' && E[k] !== antes[k])) for (const f of ouve) f(antes); }
function grava() { const p = new URLSearchParams(); if (E.uf) p.set('uf', D.UF.get(E.uf).sigla); else if (E.reg) p.set('regiao', E.reg); if (E.k >= 0) p.set('cidade', D.M[E.k].cod); if (E.porte) p.set('porte', E.porte); p.set('dado', E.ind); history.replaceState(null, '', '#' + E.aba + '?' + p); }
export function leEndereco(abas, padrao) { const [a, q] = location.hash.slice(1).split('?'), p = new URLSearchParams(q || ''); E.aba = abas.includes(a) ? a : padrao; const u = D.E.find((x) => x.sigla === p.get('uf')); if (u) { E.uf = u.id; E.reg = u.regiao; } else if (REG.includes(p.get('regiao'))) E.reg = p.get('regiao'); const c = D.porCod.get(+p.get('cidade')); if (c) { E.k = c.k; E.uf = c.uf; E.reg = c.reg; } if (PORTES.some((x) => x[0] === p.get('porte'))) E.porte = p.get('porte'); if (IND[p.get('dado')]) E.ind = p.get('dado'); }
/** Cidades do recorte atual (região, estado e tamanho). */
export const recorte = () => D.M.filter((o) => (!E.uf ? !E.reg || o.reg === E.reg : o.uf === E.uf) && (!E.porte || o.porte === E.porte));
export const nomeRecorte = () => (E.uf ? D.UF.get(E.uf).nome : E.reg ? 'the ' + E.reg : 'Brazil') + (E.porte ? ', ' + PORTES.find((p) => p[0] === E.porte)[1].toLowerCase() : '');
export const limpo = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Bairros do Censo 2022, abertos só quando a pessoa escolhe a cidade
const bairros = new Map();
export function bairrosDe(uf) { if (!bairros.has(uf)) bairros.set(uf, Promise.all([json(`bairros/${uf}.json`), abreGz(`bairros/${uf}.geo.gz`)]).catch((e) => { bairros.delete(uf); throw e; })); return bairros.get(uf); }

