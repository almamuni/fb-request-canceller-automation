const $ = id => document.getElementById(id);
const statusEl = $('status');

function render(s) {
  if (!s) return;
  statusEl.textContent = s.msg + (s.running ? ` (${s.done}/${s.total})` : '');
}

async function tab() {
  const [t] = await chrome.tabs.query({ active: true, currentWindow: true });
  return t;
}

async function send(msg) {
  const t = await tab();
  if (!t || !/facebook\.com/.test(t.url || '')) {
    statusEl.textContent = 'Facebook tab e eta kholo.';
    return null;
  }
  try {
    return await chrome.tabs.sendMessage(t.id, msg);
  } catch (e) {
    statusEl.textContent = 'Facebook page ta ekbar reload (F5) koro, tarpor abar try koro.';
    return null;
  }
}

function waitForLoad(tabId) {
  return new Promise(resolve => {
    const fn = (id, info) => {
      if (id === tabId && info.status === 'complete') {
        chrome.tabs.onUpdated.removeListener(fn);
        setTimeout(resolve, 2500);
      }
    };
    chrome.tabs.onUpdated.addListener(fn);
  });
}

async function ensureRequestsPage() {
  const t = await tab();
  if (!t) return false;
  if (!/facebook\.com\/friends\/requests/.test(t.url || '')) {
    statusEl.textContent = 'Friend requests page e jachchi...';
    await chrome.tabs.update(t.id, { url: 'https://www.facebook.com/friends/requests' });
    await waitForLoad(t.id);
  }
  return true;
}

$('start').onclick = async () => {
  await ensureRequestsPage();
  const count = Math.max(1, parseInt($('count').value) || 1);
  let min = (parseFloat($('min').value) || 1.5) * 1000;
  let max = (parseFloat($('max').value) || 3.5) * 1000;
  if (max < min) max = min;
  const r = await send({ type: 'start', count, minDelay: min, maxDelay: max });
  if (r) statusEl.textContent = 'Shuru hoyeche...';
};

$('stop').onclick = async () => { await send({ type: 'stop' }); };

chrome.runtime.onMessage.addListener(req => {
  if (req.type === 'progress') render(req.state);
});

(async () => {
  const r = await send({ type: 'status' });
  if (r) render(r.state);
})();
