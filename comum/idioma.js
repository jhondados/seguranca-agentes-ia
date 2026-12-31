// Botão PT | EN: troca de idioma levando junto a aba e os filtros que estão no endereço da página.
const PAR = [['Norte', 'North'], ['Nordeste', 'Northeast'], ['Centro-Oeste', 'Central-West'], ['Sudeste', 'Southeast'], ['Sul', 'South']], en = document.documentElement.lang === 'en', a = document.querySelector('.idioma a');
const leva = () => { const [aba, q] = location.hash.slice(1).split('?'); if (!aba) return ''; const p = new URLSearchParams(q || ''), r = p.get('regiao'), par = PAR.find((x) => x[+en] === r); if (par) p.set('regiao', par[+!en]); return '#' + aba + (q ? '?' + p : ''); };
if (a) { const base = a.getAttribute('href'); for (const ev of ['pointerenter', 'focus', 'pointerdown', 'click']) a.addEventListener(ev, () => { a.href = base + leva(); }); }
