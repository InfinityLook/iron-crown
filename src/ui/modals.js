export function openModal(html) {
  const backdrop = document.getElementById('modal-backdrop');
  backdrop.innerHTML = `<div class="modal-box">${html}</div>`;
  backdrop.classList.add('open');
}

export function closeModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
}
