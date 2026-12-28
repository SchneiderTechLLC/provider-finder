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

// Icon click — run full unified scan
chrome.action.onClicked.addListener((tab) => {
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ['content.js']
  });
});

// Context menu click — same unified scan
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'pf-scan') {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });
  }
});