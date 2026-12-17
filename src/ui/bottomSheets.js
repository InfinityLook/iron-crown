export function openSheet(html) {
  const el = document.getElementById('bottom-sheet');
  el.innerHTML = html;
  el.classList.add('open');
}

export function closeSheet() {
  document.getElementById('bottom-sheet').classList.remove('open');
}
