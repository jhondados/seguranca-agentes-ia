// Dados do Brasil: carga, indicadores, filtros e estado compartilhado entre as abas
import { num, curto, reais, pc, sinal } from './base.js';
import { mediaPesada, postos } from './calculos.js';
export const REG = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'], CORREG = { Norte: '#0f9d8a', Nordeste: '#e0751a', 'Centro-Oeste': '#8a4fd6', Sudeste: '#1d5ed8', Sul: '#c8367a' };
const C22 = 'IBGE, Censo 2022', BC = 'Banco Central, Pix por município, dez/2025 a nov/2026', EMP = 'IBGE, Cadastro Central de Empresas 2024';
// n: nome; c: nome curto; f: formato; o: o que é; s: fonte; g: como o grupo é calculado (soma ou média pela população)
export const IND = {
  internet: { n: 'Casas com internet', c: 'Internet em casa', f: (v) => pc(v), o: 'De cada 100 casas ocupadas, quantas têm internet.', s: C22 + ', tabela 9936' },
  pix_mes: { n: 'Pix pago por morador, por mês', c: 'Pix por morador', f: reais, o: 'Valor dos Pix pagos por pessoas físicas da cidade, dividido pelos moradores.', s: BC },
  pix_pessoas: { n: 'Pessoas que pagaram com Pix, por 100 moradores', c: 'Quem usa Pix', f: (v) => num(v, 1), o: 'Contas de pessoas da cidade que pagaram com Pix em novembro de 2026, para cada 100 moradores. Passa de 100 onde há mais contas ativas do que moradores.', s: BC },
  pib_pessoa: { n: 'PIB por pessoa', c: 'PIB por pessoa', f: reais, o: 'Riqueza produzida na cidade em um ano, dividida pelos moradores. Cidade com usina ou porto fica alta sem que o morador seja rico.', s: 'IBGE, PIB dos Municípios 2023' },
  idhm: { n: 'IDH municipal', c: 'IDH municipal', f: (v) => num(v, 3), o: 'Nota de 0 a 1 que junta renda, estudo e vida longa. O último IDH por cidade é de 2010.', s: 'PNUD, Ipea e FJP, Atlas Brasil, 2010' },
  idhm_e: { n: 'IDH municipal, parte de educação', c: 'IDH educação', f: (v) => num(v, 3), o: 'A parte de estudo do IDH municipal.', s: 'PNUD, Ipea e FJP, Atlas Brasil, 2010' },
  idosos: { n: 'Moradores com 60 anos ou mais', c: 'Idosos', f: (v) => pc(v), o: 'De cada 100 moradores, quantos têm 60 anos ou mais.', s: C22 },
  alfabet: { n: 'Pessoas de 15 anos ou mais que leem e escrevem', c: 'Alfabetização', f: (v) => pc(v), o: 'Taxa de alfabetização de quem tem 15 anos ou mais.', s: C22 + ', tabela 9543' },
  emp_mil: { n: 'Empresas por mil moradores', c: 'Empresas', f: (v) => num(v, 1), o: 'Empresas e outras organizações ativas para cada mil moradores.', s: EMP },
  ti_mil: { n: 'Empresas de informação e comunicação por mil moradores', c: 'Empresas de tecnologia', f: (v) => num(v, 2), o: 'Empresas da seção J da CNAE: programas, internet, telefonia e mídia. É o sinal mais próximo de "tem gente de tecnologia por perto".', s: EMP + ', tabela 9418' },
  fin_mil: { n: 'Empresas financeiras por mil moradores', c: 'Empresas financeiras', f: (v) => num(v, 2), o: 'Empresas da seção K da CNAE: bancos, seguros e serviços ligados a eles.', s: EMP + ', tabela 9418' },
  ocup_mil: { n: 'Pessoas ocupadas em empresas, por mil moradores', c: 'Emprego', f: (v) => num(v), o: 'Pessoas trabalhando em empresas da cidade, para cada mil moradores.', s: EMP },
  dens: { n: 'Moradores por km²', c: 'Densidade', f: (v) => num(v, 1), o: 'Moradores divididos pela área oficial da cidade.', s: C22 + ', tabela 4714', log: true },
  dist: { n: 'Distância até uma cidade grande', c: 'Distância', f: (v) => num(v) + ' km', o: 'Linha reta até a cidade de 300 mil moradores ou mais mais próxima.', s: 'Conta deste projeto sobre os contornos do IBGE' },
  pop2026: { n: 'População', c: 'População', f: curto, o: 'Moradores estimados em 2026.', s: 'IBGE, estimativa 2026', g: 'soma', log: true },
  cresce: { n: 'Crescimento da população desde 2022', c: 'Crescimento', f: (v) => sinal(v), o: 'Quanto a população estimada de 2026 mudou em relação ao Censo 2022.', s: 'IBGE' },
  pix_cresce: { n: 'Crescimento do Pix em um ano', c: 'Alta do Pix', f: (v) => sinal(v), o: 'Valor pago nos últimos 12 meses contra os 12 anteriores.', s: BC },
  golpes: { n: 'Golpes registrados por 100 mil moradores', c: 'Golpes registrados', f: (v) => num(v), o: 'Estelionatos registrados na polícia em 12 meses. Só RS e RJ publicam por cidade de um jeito que dá para comparar aqui. Registro não é o mesmo que golpe sofrido: muita gente não registra.', s: 'SSP/RS e ISP/RJ, dez/2025 a nov/2026' },
  eletr: { n: 'Fraude eletrônica registrada por 100 mil moradores', c: 'Fraude eletrônica', f: (v) => num(v, 1), o: 'Estelionato por fraude eletrônica registrado em 12 meses, só no Rio Grande do Sul.', s: 'SSP/RS, dez/2025 a nov/2026' },
  invas: { n: 'Invasão de aparelho registrada por 100 mil moradores', c: 'Invasão de aparelho', f: (v) => num(v, 1), o: 'Crime de invadir celular ou computador, registrado em 12 meses, só no Rio Grande do Sul.', s: 'SSP/RS, dez/2025 a nov/2026' },
  exposicao: { n: 'Exposição digital (0 a 100)', c: 'Exposição', f: (v) => num(v), o: 'Média da posição da cidade em quatro filas: casas com internet, Pix por morador, pessoas que usam Pix e empresas por morador. Perto de 100: muita vida digital, muito a perder.', s: 'Índice deste projeto, com dados do IBGE e do Banco Central' },
  estrutura: { n: 'Estrutura de apoio (0 a 100)', c: 'Estrutura', f: (v) => num(v), o: 'Média da posição em quatro filas: empresas de tecnologia por morador, alfabetização, IDH de educação e proximidade de cidade grande.', s: 'Índice deste projeto, com dados do IBGE e do Atlas Brasil' },
  folga: { n: 'Estrutura menos exposição', c: 'Folga', f: (v) => sinal(v, 0, Math.abs(Math.round(v)) === 1 ? ' ponto' : ' pontos'), o: 'Negativo: a vida digital cresceu mais do que o apoio por perto. Positivo: há apoio de sobra para o tanto de vida digital.', s: 'Índice deste projeto', div: true },
};
for (const [k, v] of Object.entries(IND)) v.k = k;
export const PORTES = [['', 'Todos os tamanhos'], ['p', 'Até 20 mil moradores'], ['m', 'De 20 a 100 mil'], ['g', 'De 100 a 500 mil'], ['e', 'Mais de 500 mil']];
export const porteDe = (p) => (p <= 2e4 ? 'p' : p <= 1e5 ? 'm' : p <= 5e5 ? 'g' : 'e');

export const D = {};   // tudo o que foi carregado
export const pasta = new URL('./dados/', import.meta.url);
export const json = (n) => fetch(new URL(n, pasta)).then((r) => { if (!r.ok) throw Error('Não consegui abrir ' + n); return r.json(); });
export const abreGz = async (n) => { const r = await fetch(new URL(n, pasta)); if (!r.ok) throw Error('Não consegui abrir ' + n); const b = await r.arrayBuffer(), u = new Uint8Array(b); return u[0] === 31 && u[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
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
export const nomeRecorte = () => (E.uf ? D.UF.get(E.uf).nome : E.reg ? 'Região ' + E.reg : 'Brasil') + (E.porte ? ', ' + PORTES.find((p) => p[0] === E.porte)[1].toLowerCase() : '');
export const limpo = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Bairros do Censo 2022, abertos só quando a pessoa escolhe a cidade
const bairros = new Map();
export function bairrosDe(uf) { if (!bairros.has(uf)) bairros.set(uf, Promise.all([json(`bairros/${uf}.json`), abreGz(`bairros/${uf}.geo.gz`)]).catch((e) => { bairros.delete(uf); throw e; })); return bairros.get(uf); }

