chrome.runtime.onInstalled.addListener(() => {
  // Set defaults only where nothing is stored yet. Dealer alerts start on, the rest off.
  chrome.storage.sync.get(['copycheck', 'dealeralerts', 'oemidcheck', 'oemguess'], (result) => {
    const defaults = {};
    if (result.copycheck === undefined) defaults.copycheck = false;
    if (result.dealeralerts === undefined) defaults.dealeralerts = true;
    if (result.oemidcheck === undefined) defaults.oemidcheck = false;
    if (result.oemguess === undefined) defaults.oemguess = false;
    if (Object.keys(defaults).length > 0) {
      chrome.storage.sync.set(defaults);
    }
  });

  // Single context menu item — runs the full unified scan
  chrome.contextMenus.create({
    id: 'pf-scan',
    title: 'ProviderFinder Scan',
    type: 'normal'
  });
});

// ─── TOOLBAR ICON ────────────────────────────────────────────────────────────
// Shows that a scan is waiting. A page can stay blank while it loads, which hides the panel too,
// but Chrome always draws the toolbar.

const ICON_PATHS = { 16: '16x16.png', 32: '32x32.png', 48: '48x48.png', 128: '128x128.png' };
const TIMER_STEPS = 16;
const TIMER_STEP_MS = 100;

const timers = new Map();  // tab ID → the interval that moves its timer
let timerFrames = null;    // drawn once, then reused

// The normal icon with a blue timer in the corner, one picture per step of the hand
async function getTimerFrames() {
  if (timerFrames) return timerFrames;
  const icons = {};
  for (const size of [16, 32]) {
    const file = await fetch(chrome.runtime.getURL(ICON_PATHS[size]));
    icons[size] = await createImageBitmap(await file.blob());
  }
  timerFrames = Array.from({ length: TIMER_STEPS }, (_, step) => ({
    16: drawTimer(icons[16], 16, step),
    32: drawTimer(icons[32], 32, step)
  }));
  return timerFrames;
}

function drawTimer(icon, size, step) {
  const ctx = new OffscreenCanvas(size, size).getContext('2d');
  ctx.drawImage(icon, 0, 0, size, size);

  const radius = size * 0.36;
  const center = size - radius;
  const top = -Math.PI / 2;
  const disc = (r, color, from = 0, to = 2 * Math.PI) => {
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, r, from, to);
    ctx.fillStyle = color;
    ctx.fill();
  };
  disc(radius, '#ffffff');
  disc(radius * 0.88, '#0073d1');
  disc(radius * 0.62, '#ffffff', top, top + 2 * Math.PI * (step + 1) / TIMER_STEPS);
  return ctx.getImageData(0, 0, size, size);
}

function stopTimer(tabId) {
  clearInterval(timers.get(tabId));
  timers.delete(tabId);
}

async function showWaiting(tabId) {
  const frames = await getTimerFrames();
  stopTimer(tabId);
  let step = 0;
  const draw = () => chrome.action.setIcon({ tabId, imageData: frames[step++ % TIMER_STEPS] })
    .catch(() => stopTimer(tabId));  // the tab was closed
  timers.set(tabId, setInterval(draw, TIMER_STEP_MS));
  draw();
  chrome.action.setBadgeText({ tabId, text: '' });
  chrome.action.setTitle({ tabId, title: 'Waiting for page to load...' });
}

async function showNormal(tabId) {
  stopTimer(tabId);
  try {
    await chrome.action.setIcon({ tabId, path: ICON_PATHS });
    await chrome.action.setTitle({ tabId, title: await chrome.action.getTitle({}) });
  } catch {
    // The tab was closed
  }
}

async function showNoPage(tabId) {
  await showNormal(tabId);
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#c77700' });
  chrome.action.setBadgeText({ tabId, text: '!' });
  chrome.action.setTitle({ tabId, title: 'There is no page to scan yet. Click again once the site appears.' });
}

// content.js holds this connection open until its results are on the screen.
// It also closes when the tab leaves the page, so the timer can't be left running.
chrome.runtime.onConnect.addListener((port) => {
  port.onDisconnect.addListener(() => showNormal(port.sender.tab.id));
});

// ─── SCAN ────────────────────────────────────────────────────────────────────

async function startScan(tab) {
  await showWaiting(tab.id);
  try {
    // injectImmediately: Chrome otherwise holds the script back until the page has loaded.
    // content.js adds the panel right away and waits for the page itself.
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js'],
      injectImmediately: true
    });
  } catch {
    // The site hasn't answered yet (the tab is still on its old, empty page), or Chrome doesn't allow scanning here
    showNoPage(tab.id);
  }
}

// Icon click
chrome.action.onClicked.addListener(startScan);

// Context menu click — same scan
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'pf-scan') startScan(tab);
});
