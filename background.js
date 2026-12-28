chrome.runtime.onInstalled.addListener(() => {
  // Initialize storage keys with false defaults only if not already set
  chrome.storage.sync.get(['copycheck', 'dealercheck', 'oemidcheck'], (result) => {
    const defaults = {};
    if (result.copycheck === undefined) defaults.copycheck = false;
    if (result.dealercheck === undefined) defaults.dealercheck = false;
    if (result.oemidcheck === undefined) defaults.oemidcheck = false;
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

// ─── TOOLBAR BADGE ───────────────────────────────────────────────────────────
// Shown on the icon because a page can stay blank while it loads, which hides the panel too.
// Chrome clears a tab's badge and hover text by itself when the tab moves to another page.

function showBadge(tabId, text, color, title) {
  chrome.action.setBadgeBackgroundColor({ tabId, color });
  chrome.action.setBadgeText({ tabId, text });
  chrome.action.setTitle({ tabId, title });
}

async function clearBadge(tabId) {
  chrome.action.setBadgeText({ tabId, text: '' });
  chrome.action.setTitle({ tabId, title: await chrome.action.getTitle({}) });
}

// content.js reports when its results are on the screen
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message.type === 'pf-results-shown' && sender.tab) clearBadge(sender.tab.id);
});

// ─── SCAN ────────────────────────────────────────────────────────────────────

async function startScan(tab) {
  showBadge(tab.id, '…', '#005ba8', 'Waiting for page to load...');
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
    showBadge(tab.id, '!', '#c77700', 'There is no page to scan yet. Click again once the site appears.');
  }
}

// Icon click
chrome.action.onClicked.addListener(startScan);

// Context menu click — same scan
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'pf-scan') startScan(tab);
});
