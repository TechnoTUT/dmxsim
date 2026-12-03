export function showTab(name) {
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  document.querySelectorAll('#panel section').forEach((s) => s.classList.toggle('on', s.dataset.pane === name));
}
