import { createInitialState, getArmyTotal } from './state/gameState.js';
import { saveGame, loadGame } from './state/storage.js';
import { stepDay } from './engine/simulation.js';
import { applyEventChoice } from './engine/eventsEngine.js';
import { loadTranslations, t, setLang, getLang } from './ui/i18n.js';
import { renderMap } from './ui/mapView.js';
import { updateTopHud } from './ui/hudTopBottom.js';
import { openSheet, closeSheet } from './ui/bottomSheets.js';
import { openModal, closeModal } from './ui/modals.js';
import { vibrate } from './ui/audioHaptics.js';

let state = null;
let balance, buildings, units, factions, regions, eventsData;
let selectedArmy = null;
let tickTimer = null;

async function init() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }
  await loadTranslations();
  [balance, buildings, units, factions, regions, eventsData] = await Promise.all([
    fetch('./data/core/balance.json').then((r) => r.json()),
    fetch('./data/core/buildings.json').then((r) => r.json()),
    fetch('./data/core/units.json').then((r) => r.json()),
    fetch('./data/core/factions.json').then((r) => r.json()),
    fetch('./data/core/regions.json').then((r) => r.json()),
    fetch('./data/core/events.json').then((r) => r.json())
  ]);

  const saved = await loadGame('autosave');
  state = saved || createInitialState({ factions, regions, playerFactionId: 'bohemia' });

  bindUI();
  renderAll();
  startLoop();
}

function bindUI() {
  document.querySelectorAll('[data-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.speed = Number(btn.dataset.speed);
      vibrate(10);
      updateTopHud(state);
    });
  });

  document.getElementById('btn-settings').addEventListener('click', () => {
    openModal(`
      <h3>${t('ui.settings')}</h3>
      <button class="btn-secondary" id="m-lang">Language: ${getLang().toUpperCase()}</button>
      <button class="btn-secondary" id="m-save">Save Game (Local)</button>
      <button class="btn-secondary" id="m-end">${t('ui.end_campaign')}</button>
      <button class="btn-primary" id="m-close">Close</button>
    `);
    document.getElementById('m-lang').onclick = () => { setLang(getLang() === 'en' ? 'cs' : 'en'); closeModal(); renderAll(); };
    document.getElementById('m-save').onclick = async () => { await saveGame('autosave', state); closeModal(); };
    document.getElementById('m-end').onclick = () => { state.campaignEnded = 'ended'; state.speed = 0; closeModal(); showEndModal(); };
    document.getElementById('m-close').onclick = closeModal;
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      if (tab === 'log') {
        openSheet(`<div class="sheet-header"><h3>${t('tab.log')}</h3><button class="sheet-close" id="sh-close">×</button></div>` +
          state.log.slice(0, 12).map((l) => `<div class="card-row"><span>${l}</span></div>`).join(''));
        document.getElementById('sh-close').onclick = closeSheet;
      } else {
        closeSheet();
      }
    });
  });
}

function onRegionTap(r) {
  vibrate(10);
  if (selectedArmy && selectedArmy.owner === state.playerFactionId && selectedArmy.regionId !== r.id) {
    selectedArmy.march = { to: r.id, daysLeft: 4 };
    state.log.unshift(`Army ordered to march to ${r.name}.`);
    selectedArmy = null;
    closeSheet();
    renderAll();
    return;
  }

  const isOwned = r.owner === state.playerFactionId;
  const rows = Object.keys(buildings).map((bKey) => {
    const lv = r.buildings[bKey];
    const next = buildings[bKey].levels[lv];
    const action = isOwned && next && !r.construction
      ? `<button class="btn-secondary" data-build="${bKey}">Build (${next.gold}g)</button>`
      : `<span>${r.construction?.type === bKey ? r.construction.daysLeft + 'd' : 'Lv ' + lv}</span>`;
    return `<div class="card-row"><span>${t('building.' + bKey)} (Lv ${lv})</span>${action}</div>`;
  }).join('');

  openSheet(`
    <div class="sheet-header">
      <div><h3>${r.name}</h3><small>${r.owner.toUpperCase()} • ${r.terrain}</small></div>
      <button class="sheet-close" id="sh-close">×</button>
    </div>
    ${rows}
  `);
  document.getElementById('sh-close').onclick = closeSheet;
  document.querySelectorAll('[data-build]').forEach((b) => {
    b.onclick = () => {
      const bKey = b.dataset.build;
      const next = buildings[bKey].levels[r.buildings[bKey]];
      if (state.resources.gold >= next.gold && state.resources.materials >= next.materials) {
        state.resources.gold -= next.gold;
        state.resources.materials -= next.materials;
        r.construction = { type: bKey, daysLeft: next.days };
        vibrate(15);
        renderAll();
        onRegionTap(r);
      }
    };
  });
}

function onArmyTap(army) {
  selectedArmy = army;
  openSheet(`
    <div class="sheet-header">
      <h3>Army (${getArmyTotal(army)})</h3>
      <button class="sheet-close" id="sh-close">×</button>
    </div>
    <div class="card-row"><span>Morale: ${Math.round(army.morale)}%</span><span>Tap a region to march</span></div>
  `);
  document.getElementById('sh-close').onclick = () => { selectedArmy = null; closeSheet(); };
}

function renderAll() {
  updateTopHud(state);
  renderMap(document.getElementById('map-svg'), state, onRegionTap, onArmyTap);
  if (state.activeEvent) {
    const ev = state.activeEvent;
    openModal(`
      <h3>${t(ev.titleKey)}</h3>
      <p>${t(ev.descKey)}</p>
      ${ev.choices.map((c, i) => `<button class="btn-secondary" data-ch="${i}">${t(c.labelKey)}</button>`).join('')}
    `);
    document.querySelectorAll('[data-ch]').forEach((btn) => {
      btn.onclick = () => {
        applyEventChoice(state, ev.choices[Number(btn.dataset.ch)]);
        closeModal();
        renderAll();
      };
    });
  }
  if (state.campaignEnded) {
    showEndModal();
  }
}

function showEndModal() {
  const owned = state.regions.filter((r) => r.owner === state.playerFactionId).length;
  openModal(`
    <h3>Campaign ${state.campaignEnded.toUpperCase()}</h3>
    <p>Regions controlled: ${owned} / ${state.regions.length}</p>
    <p>Year reached: ${state.year}</p>
    <button class="btn-primary" id="btn-restart">New Campaign</button>
  `);
  document.getElementById('btn-restart').onclick = () => {
    state = createInitialState({ factions, regions, playerFactionId: 'bohemia' });
    closeModal();
    renderAll();
  };
}

function startLoop() {
  if (tickTimer) clearInterval(tickTimer);
  tickTimer = setInterval(() => {
    if (state && state.speed > 0 && !state.activeEvent && !state.campaignEnded) {
      for (let i = 0; i < state.speed; i++) {
        stepDay(state, balance, buildings, eventsData);
      }
      renderAll();
    }
  }, balance.dayDurationMs);
}

init();
