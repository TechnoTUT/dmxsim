import { showTab } from './tabs.js';

// 3Dビューの初期化に失敗しても、パネルは開けるようにする。
const $ = (selector) => document.querySelector(selector);

$('.tabs').addEventListener('click', (e) => {
  const tab = e.target.closest('button[data-tab]');
  if (tab) showTab(tab.dataset.tab);
});
$('#panel-toggle').addEventListener('click', () => $('#panel').classList.toggle('open'));

import('./main.js').catch((error) => {
  console.error('Could not start the simulator', error);
  $('#st-dot').className = 'dot bad';
  $('#st-text').textContent = `Could not start the simulator: ${error.message || error}`;
});
