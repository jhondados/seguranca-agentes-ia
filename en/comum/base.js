// Generated from the Portuguese original, one folder up. Edit that one, not this one.
// Peças da tela: formatos, dica flutuante, cartões e acordeões. Sem biblioteca externa.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (v, d = 0) => (v == null || Number.isNaN(v) ? 'no data' : v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
const um = (v) => num(v, 1).replace(/\.0$/, '');
export const curto = (v) => { if (v == null || Number.isNaN(v)) return 'no data'; const a = Math.abs(v); return a >= 1e12 ? num(v / 1e12, 2) + 'T' : a >= 1e9 ? um(v / 1e9) + 'B' : a >= 1e6 ? um(v / 1e6) + 'M' : a >= 1e4 ? num(v / 1e3) + 'K' : num(v, a < 10 && v % 1 ? 1 : 0); };
export const reais = (v) => (v == null ? 'no data' : 'R$ ' + curto(v));
export const pc = (v, d = 1) => (v == null || !Number.isFinite(v) ? 'no data' : num(v, d) + '%');
export const sinal = (v, d = 1, u = '%') => (v == null || !Number.isFinite(v) ? 'no data' : (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v), d) + u);
export const MES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const mesDe = ([a, m], i) => { const t = a * 12 + m - 1 + i; return `${MES[t % 12]} '${String(Math.floor(t / 12)).slice(2)}`; };
export const mesLongo = ([a, m], i) => { const t = a * 12 + m - 1 + i; return `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][t % 12]} ${Math.floor(t / 12)}`; };
export const dataBR = (s) => { const [a, m, d] = s.split('-'); return `${MES[m - 1]} ${+d}, ${a}`; };
export const CORES = ['#1d5ed8', '#0f9d8a', '#e0751a', '#8a4fd6', '#c8367a'], CINZA = '#8b98ad';
export const SEQ = ['#e3ecfd', '#bfd4fb', '#92b5f6', '#5f90ee', '#2f6be0', '#174db4', '#0d3480'];
export const DIV = ['#b4530a', '#e08a45', '#f3c79f', '#e6eaf0', '#a9c5f7', '#5b8dec', '#1a4fb8'];
export const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export function el(tag, at = {}, ...f) { const e = document.createElement(tag); for (const [k, v] of Object.entries(at)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k === 'html' ? (e.innerHTML = v) : v != null && v !== false && e.setAttribute(k, v === true ? '' : v); e.append(...f.flat(9).filter((x) => x != null && x !== false)); return e; }
export const svg = (tag, at = {}, ...f) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(at)) if (v != null) e.setAttribute(k, v); e.append(...f.flat(9).filter((x) => x != null && x !== false)); return e; };

// Uma dica só para a página inteira, com mouse, toque e teclado
let caixa, dono = null;
const lugar = (x, y) => { const w = caixa.offsetWidth, h = caixa.offsetHeight; let l = x + 18, t = y + 18; if (l + w > innerWidth - 10) l = Math.max(10, x - w - 16); if (t + h > innerHeight - 10) t = Math.max(10, y - h - 16); caixa.style.transform = `translate(${l}px,${t}px)`; };
export function dica(html, x, y) { caixa ||= document.body.appendChild(el('div', { class: 'dica', role: 'tooltip', id: 'dica' })); if (!html) { caixa.classList.remove('vai'); return; } if (caixa.dataset.h !== html) { caixa.innerHTML = html; caixa.dataset.h = html; } caixa.classList.add('vai'); lugar(x, y); }
export function comDica(e, f) {
  const h = typeof f === 'function' ? f : () => f, foca = () => { const r = e.getBoundingClientRect(); dica(h(), r.left + r.width / 2, r.top + r.height / 2); };
  e.dataset.dica = '1'; e.addEventListener('pointermove', (ev) => { dono = e; dica(h(ev), ev.clientX, ev.clientY); ev.stopPropagation(); }); e.addEventListener('pointerleave', () => { if (dono === e) dica(); });
  e.addEventListener('click', (ev) => { if (ev.pointerType !== 'mouse') dica(h(ev), ev.clientX, ev.clientY); }); e.addEventListener('focus', () => { if (e.matches(':focus-visible')) foca(); }); e.addEventListener('blur', () => dica()); return e;
}
addEventListener('scroll', () => dica(), { passive: true }); addEventListener('keydown', (e) => { if (e.key === 'Escape') dica(); });
/** Conteúdo da dica: título, valor grande, linhas de detalhe, leitura e origem. */
export const ficha = ({ t, s, v, u = '', l = [], p, o, cor }) => `<b class="d-t">${cor ? `<i style="background:${cor}"></i>` : ''}${esc(t)}</b>${s ? `<span class="d-s">${esc(s)}</span>` : ''}${v != null ? `<strong class="d-v">${esc(v)}<small>${esc(u)}</small></strong>` : ''}${l.length ? `<dl>${l.filter(Boolean).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}${p ? `<p>${esc(p)}</p>` : ''}${o ? `<em>${esc(o)}</em>` : ''}`;

export const acordeon = (nome, corpo, aberto) => el('details', { class: 'ac', open: aberto || null }, el('summary', {}, nome), el('div', { class: 'ac-c' }, typeof corpo === 'string' ? el('p', { html: corpo }) : corpo));
const PARTES = [['leia', 'What this panel shows'], ['conta', 'How it was calculated'], ['serve', 'What it is for in practice'], ['cuidado', 'How far you can trust it'], ['fonte', 'Where the data came from']];
/** Cartão padrão: título, subtítulo, corpo, leitura visível e acordeões com o resto. */
export function cartao({ titulo, sub, corpo, leitura, classe = '', selo, id, ...r }) {
  const c = el('article', { class: 'cartao ' + classe, id }, titulo && el('header', {}, el('div', {}, el('h3', {}, titulo), sub && el('p', { class: 'sub' }, sub)), selo && el('span', { class: 'selo ' + (selo === 'simulado' ? 'sim' : selo === 'da pessoa' ? 'seu' : 'real') }, selo === 'simulado' ? 'simulated' : selo === 'da pessoa' ? 'measured now' : 'real data')), corpo, leitura && el('p', { class: 'leitura', html: leitura }));
  const f = PARTES.filter(([k]) => r[k]); if (f.length) c.append(el('div', { class: 'acs' }, f.map(([k, n]) => acordeon(n, r[k])))); return c;
}
/** Desenha de novo quando a largura muda; f recebe a largura em pixels. */
export function vivo(f, classe = '') { const c = el('div', { class: 'graf ' + classe }); let w = 0; const faz = () => { const n = Math.round(c.clientWidth); if (n > 40 && Math.abs(n - w) > 2) { w = n; c.replaceChildren(f(n)); } }; new ResizeObserver(faz).observe(c); c.refaz = (g) => { if (g) f = g; w = 0; faz(); }; return c; }
/** Número grande com rótulo, comparação e dica. */
export function kpi({ rot, val, un, ant, cor, dica: d, mini }) { const k = el('div', { class: 'kpi', tabindex: 0, style: cor ? `--k:${cor}` : null }, el('span', { class: 'k-r' }, rot), el('strong', {}, val, un && el('small', {}, un)), ant && el('span', { class: 'k-a' }, ant), mini); return d ? comDica(k, d) : k; }
export const seletor = (rot, ops, val, f, at = {}) => el('label', { class: 'campo' }, el('span', {}, rot), el('select', { ...at, onchange: (e) => f(e.target.value) }, ops.map(([v, n, g]) => el('option', { value: v, selected: String(v) === String(val) || null }, n))));
export const chaves = (rot, ops, val, f) => { const g = el('div', { class: 'chaves', role: 'group', 'aria-label': rot }, ops.map(([v, n]) => el('button', { type: 'button', 'aria-pressed': String(v === val), onclick: (e) => { $$('button', g).forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); f(v); } }, n))); return g; };
