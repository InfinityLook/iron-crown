export function applyEventChoice(state, choice) {
  if (!choice || !choice.effects) return;
  const e = choice.effects;
  if (e.gold) state.resources.gold = Math.max(0, state.resources.gold + e.gold);
  if (e.food) state.resources.food = Math.max(0, state.resources.food + e.food);
  if (e.materials) state.resources.materials = Math.max(0, state.resources.materials + e.materials);
  if (e.pikemen) {
    const army = state.armies.find((a) => a.owner === state.playerFactionId);
    if (army) army.units.pikemen += e.pikemen;
  }
  state.activeEvent = null;
}
