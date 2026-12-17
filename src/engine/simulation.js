import { getArmyTotal } from '../state/gameState.js';

export function stepDay(state, balance, buildingsData, eventsData) {
  if (state.campaignEnded) return;
  state.day += 1;

  // Construction progress
  for (const r of state.regions) {
    if (r.construction) {
      r.construction.daysLeft -= 1;
      if (r.construction.daysLeft <= 0) {
        r.buildings[r.construction.type] += 1;
        state.log.unshift(`${r.name}: ${r.construction.type} Lv ${r.buildings[r.construction.type]} completed.`);
        r.construction = null;
      }
    }
  }

  // Army marches
  for (const army of state.armies) {
    if (army.march) {
      army.march.daysLeft -= 1;
      if (army.march.daysLeft <= 0) {
        const target = state.regions.find((r) => r.id === army.march.to);
        army.regionId = army.march.to;
        army.march = null;
        if (target && target.owner !== army.owner) {
          const defender = state.armies.find((a) => a.regionId === target.id && a.owner !== army.owner);
          if (!defender) {
            target.owner = army.owner;
            state.log.unshift(`${army.owner.toUpperCase()} captured ${target.name}!`);
          } else {
            resolveSkirmish(army, defender, target, state);
          }
        }
      }
    }
  }

  // Monthly tick
  if (state.day > balance.daysPerMonth) {
    state.day = 1;
    state.month += 1;
    if (state.month > 12) {
      state.month = 1;
      state.year += 1;
    }
    const owned = state.regions.filter((r) => r.owner === state.playerFactionId);
    let g = 0, f = 0, m = 0, mp = 0;
    for (const r of owned) {
      g += balance.baseRegionProduction.gold + (r.buildings.market * 15);
      f += balance.baseRegionProduction.food + (r.buildings.farm * 12);
      m += balance.baseRegionProduction.materials;
      mp += balance.baseRegionProduction.manpower + (r.buildings.barracks * 20);
    }
    state.resources.gold += g;
    state.resources.food += f;
    state.resources.materials += m;
    state.resources.manpower += mp;

    // Random event chance
    if (!state.activeEvent && Math.random() < 0.25 && eventsData.length > 0) {
      state.activeEvent = eventsData[Math.floor(Math.random() * eventsData.length)];
      state.speed = 0;
    }
  }

  // Victory / Defeat check
  const playerRegions = state.regions.filter((r) => r.owner === state.playerFactionId).length;
  if (playerRegions === state.regions.length) {
    state.campaignEnded = 'victory';
    state.speed = 0;
  } else if (playerRegions === 0) {
    state.campaignEnded = 'defeat';
    state.speed = 0;
  }
}

function resolveSkirmish(attacker, defender, region, state) {
  const atkPow = getArmyTotal(attacker) * (0.6 + attacker.morale / 200);
  const defBonus = 1 + (region.buildings.fort * 0.2);
  const defPow = getArmyTotal(defender) * defBonus * (0.6 + defender.morale / 200);
  if (atkPow >= defPow) {
    region.owner = attacker.owner;
    defender.morale = Math.max(10, defender.morale - 30);
    state.log.unshift(`Battle at ${region.name}: ${attacker.owner} victorious!`);
  } else {
    attacker.morale = Math.max(10, attacker.morale - 25);
    state.log.unshift(`Battle at ${region.name}: ${defender.owner} held the line!`);
  }
}
