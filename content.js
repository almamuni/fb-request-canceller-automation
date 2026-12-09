(() => {
  if (window.__fbCancelLoaded) return;
  window.__fbCancelLoaded = true;

  const LABELS = ['cancel request', 'অনুরোধ বাতিল করুন', 'অনুরোধ বাতিল'];
  const state = { running: false, done: 0, total: 0, msg: 'Ready' };

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function push() {
    try { chrome.runtime.sendMessage({ type: 'progress', state }, () => void chrome.runtime.lastError); } catch (e) {}
  }
  function setMsg(m) { state.msg = m; push(); }

  function getButtons() {
    const root = document.querySelector('[role="dialog"]');
    if (!root) return [];
    return [...root.querySelectorAll('[role="button"], button')].filter(b =>
      LABELS.includes(b.textContent.trim().toLowerCase())
    );
  }

  function scrollableParent(el) {
    let p = el.parentElement;
    while (p && p.scrollHeight <= p.clientHeight + 2) p = p.parentElement;
    return p;
  }

  function scrollDown() {
    const root = document.querySelector('[role="dialog"]');
    if (!root) return;
    const any = root.querySelector('[role="button"], button');
    if (!any) return;
    const sc = scrollableParent(any);
    if (sc) sc.scrollTop = sc.scrollHeight;
  }

  async function openSentRequests() {
    if (document.querySelector('[role="dialog"]')) return true;
    const names = ['view sent requests', 'সেন্ট করা অনুরোধ দেখুন', 'পাঠানো অনুরোধ দেখুন'];
    for (let i = 0; i < 15; i++) {
      const el = [...document.querySelectorAll('a, [role="button"], [role="link"], span')]
        .find(e => names.includes(e.textContent.trim().toLowerCase()));
      if (el) { el.click(); break; }
      await sleep(1000);
    }
    for (let i = 0; i < 10; i++) {
      if (document.querySelector('[role="dialog"]')) { await sleep(1500); return true; }
      await sleep(500);
    }
    return false;
  }

  async function run(count, minD, maxD) {
    if (state.running) return;
    state.running = true;
    state.done = 0;
    state.total = count;
    setMsg('Sent requests popup khulchi...');
    if (!(await openSentRequests())) {
      state.running = false;
      setMsg('"View sent requests" paoa jayni. Page reload diye abar try koro.');
      return;
    }
    setMsg('Cholche...');

    let empty = 0;
    while (state.running && state.done < count) {
      if (!document.querySelector('[role="dialog"]')) {
        setMsg('Popup paoa jachche na. "View sent requests" e click kore popup kholo.');
        break;
      }
      const btns = getButtons();
      if (btns.length === 0) {
        if (++empty > 6) { setMsg('Aar request nai, ba load hocche na.'); break; }
        scrollDown();
        await sleep(2000);
        continue;
      }
      empty = 0;
      btns[0].click();
      state.done++;
      setMsg(`Cancelled ${state.done}/${count}`);
      const wait = minD + Math.random() * (maxD - minD);
      await sleep(wait);
      if (state.done % 8 === 0) scrollDown();
    }

    const stoppedByUser = !state.running;
    state.running = false;
    if (state.done >= count) setMsg(`Shesh! Total cancelled: ${state.done}`);
    else if (stoppedByUser) setMsg(`Thamano hoyeche. Cancelled: ${state.done}`);
    else push();
  }

  chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
    if (req.type === 'start') {
      run(req.count, req.minDelay, req.maxDelay);
      sendResponse({ ok: true });
    } else if (req.type === 'stop') {
      state.running = false;
      sendResponse({ ok: true });
    } else if (req.type === 'status') {
      sendResponse({ state });
    }
    return true;
  });
})();
