export function updateTopHud(state) {
  document.getElementById('res-gold').textContent = `🪙 ${state.resources.gold}`;
  document.getElementById('res-food').textContent = `🌾 ${state.resources.food}`;
  document.getElementById('res-mat').textContent = `⚒️ ${state.resources.materials}`;
  document.getElementById('res-mp').textContent = `🛡️ ${state.resources.manpower}`;
  document.getElementById('date-label').textContent = `${state.day}/${state.month}/${state.year}`;
  document.querySelectorAll('[data-speed]').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.speed) === state.speed);
  });
}
