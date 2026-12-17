export function createInitialState({ factions, regions, playerFactionId = 'bohemia' }) {
  const factionMap = {};
  factions.forEach((f) => { factionMap[f.id] = { ...f }; });

  const clonedRegions = regions.map((r) => ({
    ...r,
    buildings: { farm: 0, market: 0, barracks: r.capital ? 1 : 0, fort: r.capital ? 1 : 0 },
    construction: null
  }));

  const armies = factions.map((f) => {
    const cap = clonedRegions.find((r) => r.owner === f.id && r.capital) || clonedRegions.find((r) => r.owner === f.id);
    if (!cap) return null;
    return {
      id: `army_${f.id}_1`,
      owner: f.id,
      regionId: cap.id,
      units: { levies: 300, pikemen: 200, archers: 100, cavalry: 0, siege: 0 },
      morale: 80,
      supplyRatio: 1.0,
      march: null
    };
  }).filter(Boolean);

  return {
    day: 1,
    month: 1,
    year: 1150,
    speed: 0,
    playerFactionId,
    resources: { gold: 180, food: 160, materials: 120, manpower: 350 },
    factions: factionMap,
    regions: clonedRegions,
    armies,
    log: ['Campaign started in 1150 AD.'],
    mapMode: 'political',
    tutorialCompleted: false,
    activeEvent: null,
    campaignEnded: false
  };
}

export function getArmyTotal(army) {
  return Object.values(army.units).reduce((a, b) => a + b, 0);
}
