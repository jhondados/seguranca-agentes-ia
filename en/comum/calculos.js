// Generated from the Portuguese original, one folder up. Edit that one, not this one.
// Contas usadas nas telas. Este arquivo não mexe na página, então os testes em Node usam as mesmas funções.
export const soma = (v) => v.reduce((a, b) => a + b, 0);
export const media = (v) => (v.length ? soma(v) / v.length : NaN);
export function quantil(v, q) { const s = [...v].sort((a, b) => a - b), p = (s.length - 1) * q, i = Math.floor(p); return s.length ? s[i] + (s[Math.min(i + 1, s.length - 1)] - s[i]) * (p - i) : NaN; }
export const mediana = (v) => quantil(v, .5);
/** Média pesada, que ignora quem não tem o dado. */
export function mediaPesada(v, w) { let a = 0, b = 0; for (let i = 0; i < v.length; i++) if (v[i] != null && w[i] > 0) { a += v[i] * w[i]; b += w[i]; } return b ? a / b : null; }

/** Posição de cada valor na fila; empates dividem a posição. */
export function postos(v) {
  const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = new Array(v.length);
  for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2 + 1; i = j + 1; }
  return r;
}
export function pearson(x, y) { const a = media(x), b = media(y); let s = 0, p = 0, q = 0; for (let i = 0; i < x.length; i++) { s += (x[i] - a) * (y[i] - b); p += (x[i] - a) ** 2; q += (y[i] - b) ** 2; } return p && q ? s / Math.sqrt(p * q) : NaN; }
export const spearman = (x, y) => pearson(postos(x), postos(y));
/** Relação entre x e y depois de descontar z. */
export function parcial(x, y, z) { const a = spearman(x, y), b = spearman(x, z), c = spearman(y, z); return (a - b * c) / Math.sqrt((1 - b * b) * (1 - c * c)); }
/** Faixa de 95% da correlação (Fisher, com o ajuste de 1,06 para postos). */
export function faixaR(r, n) { if (n < 5) return [-1, 1]; const z = Math.atanh(Math.max(-.9999, Math.min(.9999, r))), e = 1.96 * Math.sqrt(1.06 / (n - 3)); return [Math.tanh(z - e), Math.tanh(z + e)]; }
export function reta(x, y) { const a = media(x), b = media(y); let s = 0, q = 0; for (let i = 0; i < x.length; i++) { s += (x[i] - a) * (y[i] - b); q += (x[i] - a) ** 2; } const k = q ? s / q : 0; return { k, b: b - k * a }; }
/** Palavras para a força da relação. */
export const forca = (r) => { const a = Math.abs(r); return a < .1 ? 'almost no' : a < .3 ? 'weak' : a < .5 ? 'moderate' : a < .7 ? 'strong' : 'very strong'; };

// Previsão: modelos simples disputam em meses antigos, e o erro mostrado é medido em meses que não ajudaram na escolha
const holt = (v, h, a, b, f) => { let n = v[0], t = v.length > 1 ? v[1] - v[0] : 0; for (let i = 1; i < v.length; i++) { const x = a * v[i] + (1 - a) * (n + f * t); t = b * (x - n) + (1 - b) * f * t; n = x; } let s = 0; return Array.from({ length: h }, (_, i) => { s += f ** (i + 1); return n + s * t; }); };
export const MODELOS = {
  'last value': (v, h) => Array(h).fill(v.at(-1)),
  'average of the last 3': (v, h) => Array(h).fill(media(v.slice(-3))),
  'average of the last 12': (v, h) => Array(h).fill(media(v.slice(-12))),
  'smoothed level': (v, h) => holt(v, h, .35, 0, 0),
  'fading trend': (v, h) => holt(v, h, .4, .15, .88),
  'same period last year, at the current pace': (v, h, s) => { if (!s || v.length < 2 * s) return null; const k = soma(v.slice(-s)) / (soma(v.slice(-2 * s, -s)) || 1); return Array.from({ length: h }, (_, i) => v[v.length - s + (i % s)] * k); },
};
/** v: série sem buracos; h: passos à frente; s: períodos por ano (12 para meses, 0 sem sazonalidade). */
export function preve(v, h = 12, s = 12) {
  const minimo = Math.max(s ? s + 3 : 4, Math.floor(v.length * .4)), hp = Math.min(h, Math.max(1, Math.floor((v.length - minimo) / 2)));
  const cortes = []; for (let c = minimo; c + 1 <= v.length; c++) cortes.push(c);
  if (cortes.length < 4) return null;
  const meio = Math.floor(cortes.length / 2), escolha = cortes.slice(0, meio), prova = cortes.slice(meio);
  const erros = (f, cs) => { const e = Array.from({ length: hp }, () => []); for (const c of cs) { const p = f(v.slice(0, c), hp, s); if (!p) return null; for (let i = 0; i < hp && c + i < v.length; i++) e[i].push(v[c + i] - Math.max(0, p[i])); } return e; };
  const mae = (e) => media(e.flat().map(Math.abs));
  let melhor = null; const placar = [];
  for (const [nome, f] of Object.entries(MODELOS)) { const a = erros(f, escolha); if (!a) continue; const b = erros(f, prova), q = { nome, f, escolha: mae(a), prova: mae(b), e: b }; placar.push(q); if (!melhor || q.escolha < melhor.escolha) melhor = q; }
  const base = placar.find((q) => q.nome === 'last value'), prev = melhor.f(v, h, s).map((x) => Math.max(0, x)), abs = melhor.e.map((e) => e.map(Math.abs));
  // o corte de 92% nos erros da prova foi o que cobriu 80% dos meses deixados de fora nas 92 cidades do RJ (testes/calculos.test.js)
  let ant = 0; const larg = prev.map((_, i) => { const j = Math.min(i, hp - 1), l = abs[j].length >= 3 ? quantil(abs[j], .92) : ant, fora = i >= hp ? Math.sqrt((i + 1) / hp) : 1; ant = Math.max(ant, l * fora); return ant; });
  const nivel = media(prova.flatMap((c) => v.slice(c, c + hp)));
  return { prev, baixo: prev.map((p, i) => Math.max(0, p - larg[i])), alto: prev.map((p, i) => p + larg[i]), modelo: melhor.nome, erro: melhor.prova, erroPct: melhor.prova / nivel, ingenuo: base.prova, provas: prova.length, medidos: hp, placar: placar.map(({ nome, escolha: x, prova: y }) => ({ nome, escolha: x, prova: y })).sort((a, b) => a.prova - b.prova) };
}
/** Chance de acontecer ao menos uma vez em d dias, com o ritmo de n casos em 365 dias. */
export const chance = (n, d) => 1 - Math.exp((-n * d) / 365);
/** Gerador de números aleatórios com semente, para a simulação dar o mesmo resultado sempre. */
export function sorteio(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
