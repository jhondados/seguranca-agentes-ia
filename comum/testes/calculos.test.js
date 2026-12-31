import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as C from '../calculos.js';
const perto = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t, `${a} diferente de ${b}`);
const ler = (f) => JSON.parse(fs.readFileSync(new URL('../dados/' + f, import.meta.url)));
test('postos dividem empates', () => assert.deepEqual(C.postos([10, 20, 20, 5]), [2, 3.5, 3.5, 1]));
test('correlação da tela é igual à do Python', () => {
  const m = ler('municipios.json'), r = ler('cruzamentos.json').relacoes, i = (c) => m.campos.indexOf(c);
  for (const x of ['internet', 'pix_mes', 'idosos', 'exposicao']) { const l = m.linhas.filter((q) => q[i('uf')] === 33 && q[i(x)] != null && q[i('golpes')] != null); perto(C.spearman(l.map((q) => q[i(x)]), l.map((q) => q[i('golpes')])), r[x].rj26[0], .002); }
});
test('descontar o tamanho da cidade dá o mesmo que o Python', () => {
  const m = ler('municipios.json'), r = ler('cruzamentos.json').relacoes, i = (c) => m.campos.indexOf(c), l = m.linhas.filter((q) => q[i('uf')] === 33);
  perto(C.parcial(l.map((q) => q[i('internet')]), l.map((q) => q[i('golpes')]), l.map((q) => q[i('pop2026')])), r.internet.sem_tamanho[1], .002);
});
test('a previsão não usa o futuro na escolha nem no erro', () => {
  const v = Array.from({ length: 60 }, (_, i) => 100 + i), p = C.preve(v, 6, 12); assert.ok(p.erro < p.ingenuo); assert.ok(p.prev[5] > 160 && p.prev[5] < 170); p.alto.forEach((x, i) => assert.ok(x >= p.prev[i] && p.baixo[i] <= p.prev[i]));
});
test('faixa de 80% cobre perto de 80% em séries reais que ficaram de fora', () => {
  let d = 0, n = 0, g = 0, t = 0; for (const s of Object.values(ler('registros.json').rj.cidades)) for (const fim of [120, 132, 144]) { const p = C.preve(s.slice(0, fim), 6, 12); if (!p || C.media(s.slice(0, fim)) < 5) continue; p.prev.forEach((x, i) => { if (fim + i < s.length) { n++; d += s[fim + i] >= p.baixo[i] && s[fim + i] <= p.alto[i]; } }); t++; g += p.erro < p.ingenuo; }
  console.log(`cobertura ${(100 * d / n).toFixed(1)}% em ${n} previsões; melhor que repetir o último valor em ${(100 * g / t).toFixed(0)}% das séries`); assert.ok(d / n > .6 && d / n < .95);
});
test('chance por ritmo', () => { perto(C.chance(12, 30), 1 - Math.exp(-12 * 30 / 365)); assert.equal(C.chance(0, 30), 0); });
test('sorteio repete com a mesma semente', () => { const a = C.sorteio(5), b = C.sorteio(5); for (let i = 0; i < 9; i++) assert.equal(a(), b()); });
