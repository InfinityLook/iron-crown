import { getArmyTotal } from '../state/gameState.js';

export function renderMap(svgEl, state, onRegionTap, onArmyTap) {
  const ns = 'http://www.w3.org/2000/svg';
  svgEl.innerHTML = '';

  const edgesG = document.createElementNS(ns, 'g');
  const nodesG = document.createElementNS(ns, 'g');
  const drawn = new Set();

  for (const r of state.regions) {
    for (const nid of r.neighbors) {
      const key = [r.id, nid].sort().join('--');
      if (drawn.has(key)) continue;
      drawn.add(key);
      const nb = state.regions.find((x) => x.id === nid);
      if (!nb) continue;
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', r.x);
      line.setAttribute('y1', r.y);
      line.setAttribute('x2', nb.x);
      line.setAttribute('y2', nb.y);
      line.setAttribute('stroke', 'rgba(255,255,255,0.22)');
      line.setAttribute('stroke-width', '1.8');
      edgesG.appendChild(line);
    }
  }
  svgEl.appendChild(edgesG);

  for (const r of state.regions) {
    const color = r.owner === 'neutral' ? '#64748b' : (state.factions[r.owner]?.color || '#64748b');
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'region-node');
    g.addEventListener('click', () => onRegionTap(r));

    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', r.x);
    c.setAttribute('cy', r.y);
    c.setAttribute('r', r.capital ? 14 : 11);
    c.setAttribute('fill', color);
    c.setAttribute('stroke', '#fff');
    c.setAttribute('stroke-width', r.capital ? '2.2' : '1.2');
    g.appendChild(c);

    const lbl = document.createElementNS(ns, 'text');
    lbl.setAttribute('x', r.x);
    lbl.setAttribute('y', r.y + 22);
    lbl.setAttribute('class', 'region-label');
    lbl.textContent = r.name;
    g.appendChild(lbl);

    nodesG.appendChild(g);
  }

  for (const army of state.armies) {
    const r = state.regions.find((x) => x.id === army.regionId);
    if (!r) continue;
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'army-token');
    g.addEventListener('click', (e) => { e.stopPropagation(); onArmyTap(army); });

    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', r.x - 16);
    rect.setAttribute('y', r.y - 28);
    rect.setAttribute('width', 32);
    rect.setAttribute('height', 14);
    rect.setAttribute('rx', 4);
    rect.setAttribute('fill', '#111827');
    rect.setAttribute('stroke', '#e0a82e');
    rect.setAttribute('stroke-width', '1.2');
    g.appendChild(rect);

    const txt = document.createElementNS(ns, 'text');
    txt.setAttribute('x', r.x);
    txt.setAttribute('y', r.y - 18);
    txt.setAttribute('fill', '#fff');
    txt.setAttribute('font-size', '8.5');
    txt.setAttribute('font-weight', '700');
    txt.setAttribute('text-anchor', 'middle');
    txt.textContent = getArmyTotal(army);
    g.appendChild(txt);

    nodesG.appendChild(g);
  }

  svgEl.appendChild(nodesG);
}
