// void: Chrome would otherwise wait for this function to finish before letting the page's load event fire,
// and this function waits for that event
void (async () => {

// ─── PANEL UI ───────────────────────────────────────────────────────────────

const PANEL_ID = 'pf-panel';
const TAB_ID   = 'pf-tab';

// Remove any existing panel from a previous run
const existing = document.getElementById(PANEL_ID);
if (existing) existing.remove();
const existingTab = document.getElementById(TAB_ID);
if (existingTab) existingTab.remove();

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;600;700&family=Barlow+Condensed:wght@600;700&display=swap');

  #pf-panel, #pf-tab {
    all: initial;
    font-family: 'Barlow', sans-serif;
    box-sizing: border-box;
  }

  /* Keeps the page's own styles out. The rules below start with an ID as well, or this would cancel them too */
  #pf-panel *, #pf-tab * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    text-shadow: none;
    float: none;
  }

  #pf-panel {
    position: fixed;
    top: 0;
    right: 0;
    width: 320px;
    height: 100vh;
    color: #ffffff;
    background: #0a0f1a;
    border-left: 1px solid rgba(0, 122, 204, 0.3);
    box-shadow: -8px 0 40px rgba(0, 0, 0, 0.6);
    z-index: 2147483647;
    display: flex;
    flex-direction: column;
    transform: translateX(0);
    transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
    overflow: hidden;
  }

  #pf-panel.collapsed {
    transform: translateX(310px);
  }

  #pf-panel.closed {
    transform: translateX(320px);
    pointer-events: none;
  }

  /* Header */
  #pf-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px 12px;
    background: linear-gradient(135deg, #003d7a 0%, #005ba8 100%);
    border-bottom: 1px solid rgba(0, 122, 204, 0.4);
    flex-shrink: 0;
  }

  #pf-header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  #pf-logo {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 18px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: 0.04em;
    line-height: 1;
  }

  #pf-logo span {
    color: #7ec8f7;
  }

  #pf-subtitle {
    font-size: 10px;
    font-weight: 600;
    color: rgba(255,255,255,0.75);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    line-height: 1;
    margin-top: 3px;
  }

  #pf-close {
    background: none;
    border: none;
    color: rgba(255,255,255,0.75);
    font-size: 20px;
    cursor: pointer;
    line-height: 1;
    padding: 4px;
    transition: color 0.15s;
    font-family: inherit;
  }

  #pf-close:hover {
    color: #ffffff;
  }

  /* Scanning state */
  #pf-scanning {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex: 1;
    gap: 16px;
    color: rgba(255,255,255,0.75);
    font-size: 13px;
    letter-spacing: 0.05em;
  }

  #pf-spinner {
    width: 32px;
    height: 32px;
    border: 2px solid rgba(0, 122, 204, 0.2);
    border-top-color: #007acc;
    border-radius: 50%;
    animation: pf-spin 0.8s linear infinite;
  }

  @keyframes pf-spin {
    to { transform: rotate(360deg); }
  }

  /* Results */
  #pf-results {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  #pf-results::-webkit-scrollbar {
    width: 4px;
  }

  #pf-results::-webkit-scrollbar-track {
    background: transparent;
  }

  #pf-results::-webkit-scrollbar-thumb {
    background: rgba(0,122,204,0.3);
    border-radius: 2px;
  }

  /* Section */
  #pf-panel .pf-section {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 6px;
    overflow: hidden;
    flex-shrink: 0;
  }

  #pf-panel .pf-section-header {
    font-family: 'Barlow', sans-serif;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #7ec8f7;
    padding: 8px 12px 6px;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    background: rgba(0, 91, 168, 0.1);
  }

  /* Row */
  #pf-panel .pf-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: 9px 12px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    gap: 8px;
  }

  #pf-panel .pf-row:last-child {
    border-bottom: none;
  }

  #pf-panel .pf-row-content {
    flex: 1;
    min-width: 0;
  }

  #pf-panel .pf-row-label {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(255,255,255,0.75);
    margin-bottom: 3px;
  }

  #pf-panel .pf-row-value {
    font-size: 13px;
    font-weight: 600;
    color: #ffffff;
    word-break: break-all;
    line-height: 1.3;
  }

  #pf-panel .pf-row-value.warning {
    color: #f5a623;
  }

  #pf-panel .pf-row-value.muted {
    color: rgba(255,255,255,0.65);
    font-weight: 400;
    font-style: italic;
  }

  #pf-panel .pf-row-label.confirmed {
    color: #4cd97b;
  }

  #pf-panel .pf-row-label.unsure {
    color: #f5a623;
  }

  #pf-panel .pf-section-link {
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  #pf-panel .pf-section-link:hover {
    color: #ffffff;
  }

  #pf-panel .pf-banner-line {
    line-height: 1.5;
  }

  #pf-panel .pf-banner-line.muted {
    color: rgba(255,255,255,0.6);
    font-weight: 400;
  }

  #pf-panel .pf-guess-source {
    font-size: 11px;
    line-height: 1.4;
    color: rgba(255,255,255,0.7);
    overflow-wrap: anywhere;
    margin-top: 4px;
  }

  /* Copy button */
  #pf-panel .pf-copy-btn {
    background: rgba(0, 122, 204, 0.15);
    border: 1px solid rgba(0, 122, 204, 0.3);
    color: #7ec8f7;
    font-family: 'Barlow', sans-serif;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 5px 8px;
    border-radius: 4px;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.15s, border-color 0.15s, color 0.15s;
    white-space: nowrap;
    margin-top: 1px;
  }

  #pf-panel .pf-copy-btn:hover {
    background: rgba(0, 122, 204, 0.3);
    border-color: rgba(0, 122, 204, 0.6);
    color: #ffffff;
  }

  #pf-panel .pf-copy-btn.copied {
    background: rgba(0, 180, 100, 0.2);
    border-color: rgba(0, 180, 100, 0.4);
    color: #4cd97b;
  }

  /* Warnings / alerts */
  #pf-panel .pf-alert {
    margin: 8px 12px 10px;
    padding: 8px 10px;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 600;
    line-height: 1.4;
    overflow-wrap: anywhere;
    display: flex;
    gap: 7px;
    align-items: flex-start;
  }

  #pf-panel .pf-alert.warn {
    background: rgba(245, 166, 35, 0.1);
    border: 1px solid rgba(245, 166, 35, 0.3);
    color: #f5a623;
  }

  #pf-panel .pf-alert.error {
    background: rgba(220, 60, 60, 0.1);
    border: 1px solid rgba(220, 60, 60, 0.3);
    color: #f07070;
  }

  #pf-panel .pf-alert.info {
    background: rgba(0, 122, 204, 0.1);
    border: 1px solid rgba(0, 122, 204, 0.3);
    color: #7ec8f7;
  }

  /* Special dealer alert: its switch-off button, and the note that takes its place */
  #pf-panel .pf-alert-off {
    display: block;
    margin-top: 5px;
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.7);
    font-size: 11px;
    font-weight: 400;
    text-decoration: underline;
    cursor: pointer;
  }

  #pf-panel .pf-alert-off:hover {
    color: #ffffff;
  }

  #pf-panel.pf-dealer-off .pf-dealer-alert,
  #pf-panel:not(.pf-dealer-off) .pf-dealer-note {
    display: none;
  }

  /* Possible providers list */
  #pf-panel .pf-providers-list {
    padding: 6px 12px 10px;
  }

  #pf-panel .pf-provider-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 0;
    border-bottom: 1px solid rgba(255,255,255,0.04);
    font-size: 11px;
  }

  #pf-panel .pf-provider-item:last-child {
    border-bottom: none;
  }

  #pf-panel .pf-provider-item-name {
    color: rgba(255,255,255,0.75);
    font-weight: 600;
  }

  #pf-panel .pf-provider-item-name.top {
    color: #ffffff;
  }

  #pf-panel .pf-provider-item-count {
    font-size: 10px;
    color: rgba(255,255,255,0.75);
    font-weight: 600;
    background: rgba(255,255,255,0.06);
    padding: 1px 6px;
    border-radius: 10px;
  }

  /* Footer */
  #pf-footer {
    padding: 10px 12px;
    border-top: 1px solid rgba(255,255,255,0.06);
    flex-shrink: 0;
  }

  #pf-rescan-btn {
    width: 100%;
    background: linear-gradient(135deg, #003d7a, #005ba8);
    border: 1px solid rgba(0,122,204,0.4);
    color: #ffffff;
    font-family: 'Barlow', sans-serif;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 9px;
    border-radius: 5px;
    cursor: pointer;
    transition: opacity 0.15s;
  }

  #pf-rescan-btn:hover {
    opacity: 0.85;
  }

  /* Collapsed tab handle */
  #pf-tab {
    position: fixed;
    top: 50%;
    right: 0;
    transform: translateY(-50%) translateX(0);
    width: 28px;
    background: linear-gradient(180deg, #003d7a, #005ba8);
    border: 1px solid rgba(0,122,204,0.4);
    border-right: none;
    border-radius: 6px 0 0 6px;
    padding: 14px 6px;
    cursor: pointer;
    z-index: 2147483646;
    display: none;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    box-shadow: -4px 0 16px rgba(0,0,0,0.4);
    transition: width 0.15s;
  }

  #pf-tab:hover {
    width: 32px;
  }

  #pf-tab-label {
    font-family: 'Barlow Condensed', sans-serif;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #7ec8f7;
    writing-mode: vertical-rl;
    text-orientation: mixed;
    transform: rotate(180deg);
  }

  /* Settings view */
  #pf-settings {
    position: absolute;
    inset: 0;
    background: #0a0f1a;
    display: flex;
    flex-direction: column;
    transform: translateY(100%);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 10;
  }

  #pf-settings.visible {
    transform: translateY(0);
  }

  #pf-settings-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 16px 12px;
    background: linear-gradient(135deg, #003d7a 0%, #005ba8 100%);
    border-bottom: 1px solid rgba(0, 122, 204, 0.4);
    flex-shrink: 0;
  }

  #pf-settings-title {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #7ec8f7;
  }

  #pf-settings-back {
    background: none;
    border: none;
    color: rgba(255,255,255,0.75);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    padding: 4px;
    font-family: inherit;
    letter-spacing: 0.04em;
    transition: color 0.15s;
    display: flex;
    align-items: center;
    gap: 5px;
  }

  #pf-settings-back:hover {
    color: #ffffff;
  }

  #pf-settings-content {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  #pf-panel .pf-settings-label {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #7ec8f7;
    padding: 4px 0 2px;
  }

  #pf-panel .pf-setting-row {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 6px;
    padding: 10px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    cursor: pointer;
    transition: background 0.15s, border-color 0.15s;
  }

  /* The best guess setting does nothing while OEM ID detection is off */
  #pf-panel .pf-setting-row:has(input:disabled) {
    opacity: 0.45;
    cursor: default;
  }

  #pf-panel .pf-setting-row:hover {
    background: rgba(255,255,255,0.05);
    border-color: rgba(0,122,204,0.3);
  }

  #pf-panel .pf-setting-text {
    flex: 1;
  }

  #pf-panel .pf-setting-title {
    font-size: 13px;
    font-weight: 600;
    color: #ffffff;
    line-height: 1.3;
  }

  #pf-panel .pf-setting-desc {
    font-size: 11px;
    color: rgba(255,255,255,0.7);
    margin-top: 3px;
    line-height: 1.4;
  }

  #pf-panel .pf-settings-version {
    font-size: 11px;
    color: rgba(255,255,255,0.7);
    text-align: center;
    padding: 4px 0;
  }

  /* Toggle switch */
  #pf-panel .pf-toggle {
    position: relative;
    width: 36px;
    height: 20px;
    flex-shrink: 0;
  }

  #pf-panel .pf-toggle input {
    opacity: 0;
    width: 0;
    height: 0;
    position: absolute;
  }

  #pf-panel .pf-toggle-track {
    position: absolute;
    inset: 0;
    background: rgba(255,255,255,0.1);
    border-radius: 20px;
    border: 1px solid rgba(255,255,255,0.15);
    transition: background 0.2s, border-color 0.2s;
    cursor: pointer;
  }

  #pf-panel .pf-toggle-track::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    background: rgba(255,255,255,0.4);
    border-radius: 50%;
    transition: transform 0.2s, background 0.2s;
  }

  #pf-panel .pf-toggle input:checked + .pf-toggle-track {
    background: rgba(0, 122, 204, 0.5);
    border-color: rgba(0, 122, 204, 0.7);
  }

  #pf-panel .pf-toggle input:checked + .pf-toggle-track::after {
    transform: translateX(16px);
    background: #7ec8f7;
  }

  /* Gear button */
  #pf-gear {
    background: none;
    border: none;
    color: rgba(255,255,255,0.75);
    font-size: 16px;
    cursor: pointer;
    line-height: 1;
    padding: 4px;
    transition: color 0.15s;
    font-family: inherit;
  }

  #pf-gear:hover {
    color: #ffffff;
  }
`;

// Inject styles
const styleEl = document.createElement('style');
styleEl.textContent = styles;
(document.head || document.documentElement).appendChild(styleEl);

// Build panel DOM
const panel = document.createElement('div');
panel.id = PANEL_ID;
panel.innerHTML = `
  <div id="pf-header">
    <div id="pf-header-left">
      <div>
        <div id="pf-logo">Provider <span>Finder</span></div>
        <div id="pf-subtitle">KBB Digital Services</div>
      </div>
    </div>
    <div style="display:flex;gap:4px;align-items:center;">
      <button id="pf-gear" title="Settings">⚙</button>
      <button id="pf-close" title="Close">✕</button>
    </div>
  </div>
  <div id="pf-settings">
    <div id="pf-settings-header">
      <div id="pf-settings-title">Settings</div>
      <button id="pf-settings-back">← Back</button>
    </div>
    <div id="pf-settings-content">
      <div class="pf-settings-label">Scan Options</div>
      <label class="pf-setting-row" for="pf-toggle-copy">
        <div class="pf-setting-text">
          <div class="pf-setting-title">Copy to clipboard</div>
          <div class="pf-setting-desc">Automatically copies detected values in order: OEM ID, provider, KBB product keys.</div>
        </div>
        <div class="pf-toggle"><input type="checkbox" id="pf-toggle-copy"><div class="pf-toggle-track"></div></div>
      </label>
      <label class="pf-setting-row" for="pf-toggle-dealer">
        <div class="pf-setting-text">
          <div class="pf-setting-title">Special dealer alerts</div>
          <div class="pf-setting-desc">Warns when a site appears to belong to a dealer group with special handling instructions.</div>
        </div>
        <div class="pf-toggle"><input type="checkbox" id="pf-toggle-dealer"><div class="pf-toggle-track"></div></div>
      </label>
      <label class="pf-setting-row" for="pf-toggle-oem">
        <div class="pf-setting-text">
          <div class="pf-setting-title">OEM ID detection</div>
          <div class="pf-setting-desc">Extracts the OEM-assigned dealer ID for supported OEM and provider combinations.</div>
        </div>
        <div class="pf-toggle"><input type="checkbox" id="pf-toggle-oem"><div class="pf-toggle-track"></div></div>
      </label>
      <label class="pf-setting-row" for="pf-toggle-guess">
        <div class="pf-setting-text">
          <div class="pf-setting-title">OEM ID best guess (experimental)</div>
          <div class="pf-setting-desc">Looks for a likely OEM ID when there is no confirmed rule. Needs OEM ID detection. Always check the result.</div>
        </div>
        <div class="pf-toggle"><input type="checkbox" id="pf-toggle-guess"><div class="pf-toggle-track"></div></div>
      </label>
      <div class="pf-settings-version" id="pf-version"></div>
    </div>
  </div>
  <div id="pf-scanning">
    <div id="pf-spinner"></div>
    <span id="pf-scanning-text">Scanning page...</span>
  </div>
  <div id="pf-results" style="display:none"></div>
  <div id="pf-footer" style="display:none">
    <button id="pf-rescan-btn">↺ Rescan</button>
  </div>
`;
(document.body || document.documentElement).appendChild(panel);

// Build collapsed tab handle
const tab = document.createElement('div');
tab.id = TAB_ID;
tab.innerHTML = `<div id="pf-tab-label">PF</div>`;
(document.body || document.documentElement).appendChild(tab);

// ─── PANEL BEHAVIOR ─────────────────────────────────────────────────────────

function collapsePanel() {
  panel.classList.add('collapsed');
  tab.style.display = 'flex';
}

function expandPanel() {
  panel.classList.remove('collapsed');
  panel.classList.remove('closed');
  tab.style.display = 'none';
}

function closePanel() {
  panel.classList.add('closed');
  tab.style.display = 'none';
}

// Close button — fully dismiss
document.getElementById('pf-close').addEventListener('click', (e) => {
  e.stopPropagation();
  closePanel();
});

// Click on tab — re-expand
tab.addEventListener('click', expandPanel);

// version_name is the dev label, set only between uploads (see CONTEXT.md)
const { version, version_name: devLabel } = chrome.runtime.getManifest();
document.getElementById('pf-version').textContent = 'Version ' + (devLabel || version);

// Settings gear — slide settings view up
const settingsView = document.getElementById('pf-settings');

document.getElementById('pf-gear').addEventListener('click', (e) => {
  e.stopPropagation();
  settingsView.classList.add('visible');
});

document.getElementById('pf-settings-back').addEventListener('click', (e) => {
  e.stopPropagation();
  settingsView.classList.remove('visible');
});

// Special dealer alerts are hidden by a class on the panel, so switching them takes effect without a rescan
function showDealerAlerts(on) {
  document.getElementById('pf-toggle-dealer').checked = on;
  panel.classList.toggle('pf-dealer-off', !on);
}

function saveDealerAlerts(on) {
  showDealerAlerts(on);
  chrome.storage.sync.set({ dealeralerts: on });
}

// Load settings state into toggles and wire up change listeners
chrome.storage.sync.get(['copycheck', 'dealeralerts', 'oemidcheck', 'oemguess'], ({ copycheck, dealeralerts, oemidcheck, oemguess }) => {
  const toggleCopy   = document.getElementById('pf-toggle-copy');
  const toggleDealer = document.getElementById('pf-toggle-dealer');
  const toggleOem    = document.getElementById('pf-toggle-oem');
  const toggleGuess  = document.getElementById('pf-toggle-guess');

  toggleCopy.checked   = !!copycheck;
  showDealerAlerts(dealeralerts !== false);
  toggleOem.checked    = !!oemidcheck;
  toggleGuess.checked  = !!oemguess;
  toggleGuess.disabled = !oemidcheck;

  toggleCopy.addEventListener('change', () => {
    chrome.storage.sync.set({ copycheck: toggleCopy.checked });
  });
  toggleDealer.addEventListener('change', () => {
    saveDealerAlerts(toggleDealer.checked);
  });
  toggleOem.addEventListener('change', () => {
    chrome.storage.sync.set({ oemidcheck: toggleOem.checked });
    toggleGuess.disabled = !toggleOem.checked;
  });
  toggleGuess.addEventListener('change', () => {
    chrome.storage.sync.set({ oemguess: toggleGuess.checked });
  });
});

// Click outside panel — collapse to tab
document.addEventListener('click', (e) => {
  if (!panel.contains(e.target) && !tab.contains(e.target)) {
    if (!panel.classList.contains('closed') && !panel.classList.contains('collapsed')) {
      collapsePanel();
    }
  }
});

// Copy button helper
function makeCopyBtn(value) {
  const btn = document.createElement('button');
  btn.className = 'pf-copy-btn';
  btn.textContent = 'Copy';
  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(value);
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = 'Copy';
      btn.classList.remove('copied');
    }, 1500);
  });
  return btn;
}

// Build a result row
function makeRow(label, value, copyValue, isWarning = false) {
  const row = document.createElement('div');
  row.className = 'pf-row';
  const content = document.createElement('div');
  content.className = 'pf-row-content';
  const labelEl = document.createElement('div');
  labelEl.className = 'pf-row-label';
  labelEl.textContent = label;
  const valueEl = document.createElement('div');
  valueEl.className = 'pf-row-value' + (isWarning ? ' warning' : '');
  valueEl.textContent = value;
  content.appendChild(labelEl);
  content.appendChild(valueEl);
  row.appendChild(content);
  if (copyValue) row.appendChild(makeCopyBtn(copyValue));
  return row;
}

// Build an alert banner
function makeAlert(message, type = 'warn') {
  const el = document.createElement('div');
  el.className = 'pf-alert ' + type;
  const icon = type === 'warn' ? '⚠' : type === 'error' ? '✕' : 'ℹ';
  el.innerHTML = `<span>${icon}</span><span>${message}</span>`;
  return el;
}

// Build a section with a header
function makeSection(title) {
  const section = document.createElement('div');
  section.className = 'pf-section';
  const header = document.createElement('div');
  header.className = 'pf-section-header';
  header.textContent = title;
  section.appendChild(header);
  return section;
}

// A quiet line of text inside a section
function makeNote(text) {
  const row = document.createElement('div');
  row.className = 'pf-row';
  const value = document.createElement('div');
  value.className = 'pf-row-value muted';
  value.textContent = text;
  row.appendChild(value);
  return row;
}

// One row listing what is on each page type
function makeBannerRow(label, banners) {
  const row = makeRow(label, '', '');
  const value = row.querySelector('.pf-row-value');
  for (const { page, value: where } of banners) {
    const line = document.createElement('div');
    line.className = 'pf-banner-line' + (where ? '' : ' muted');
    line.textContent = page + ': ' + (where || 'none');
    value.appendChild(line);
  }
  return row;
}

// A section whose title opens the install's page on this site
function makeLinkedSection(title, path) {
  const section = makeSection('');
  const link = document.createElement('a');
  link.className = 'pf-section-link';
  link.href = path;
  link.target = '_blank';
  link.title = 'Open ' + path;
  link.textContent = title + ' ↗';
  section.querySelector('.pf-section-header').append(link, ' whole site');
  return section;
}

// An alert whose text comes from the site, so it is added as text and not as HTML
function makeTextAlert(text) {
  const alert = makeAlert('', 'warn');
  alert.lastElementChild.textContent = text;
  return alert;
}

// The KBB installs turned on for a Dealer.com site: a list of sections
function makeSiteReport({ status, superComponent, legacy, others }) {
  const message = status === 'unknown' ? 'Could not read this site\'s add-on list'
    : !superComponent && !legacy && others.length === 0 ? 'No KBB add-ons turned on for this site' : '';
  if (message) {
    const section = makeSection('KBB on the whole site');
    section.appendChild(makeNote(message));
    return [section];
  }
  const sections = [];
  if (superComponent) {
    const section = makeSuperComponentSection(superComponent);
    if (legacy) section.appendChild(makeTextAlert('Legacy ICO is also turned on for this site. SuperComponent should be the only install.'));
    sections.push(section);
  }
  if (legacy) sections.push(makeLegacySection(legacy));
  if (others.length > 0) {
    const section = makeSection('Other KBB add-ons (whole site)');
    for (const { name, keys } of others) {
      const title = name === 'kbb-trade-in-advisor' ? 'TIA' : name.replace(/^kbb-/, '').replace(/-/g, ' ');
      if (keys.length === 0) section.appendChild(makeRow(title, 'Turned on', ''));
      for (const key of keys) section.appendChild(makeRow(title + ' — ' + (/key$/i.test(key.name) ? 'API key' : key.name), key.value, key.value));
    }
    sections.push(section);
  }
  return sections;
}

function makeSuperComponentSection({ files, pageProblem }) {
  const section = makeLinkedSection('SuperComponent', SUPER_COMPONENT_PAGE);
  if (files.length === 0) section.appendChild(makeTextAlert('Turned on for this site, but it doesn\'t name a settings file.'));
  for (const file of files) {
    if (file.unreadable) {
      section.appendChild(makeTextAlert('Turned on for this site, but its settings file could not be read: ' + file.name));
      continue;
    }
    section.appendChild(file.key
      ? makeRow('ICO — ' + file.label, file.key, file.key)
      : makeTextAlert('The settings file has no dealer or group ID.'));
    section.appendChild(makeRow('Theme', file.theme || 'KBB (default)', ''));
    section.appendChild(file.bannerOn ? makeBannerRow('ICO banners', file.banners) : makeNote('ICO banners are turned off'));
    if (!file.componentOn) section.appendChild(makeNote('Landing page SuperComponent is turned off'));
    if (file.tia) {
      section.appendChild(makeRow('TIA — API key', file.tia.key, file.tia.key));
      section.appendChild(makeBannerRow('TIA banners', file.tia.banners));
    }
    section.appendChild(makeRow('Settings file', file.name, ''));
  }
  if (pageProblem) section.appendChild(makeTextAlert(pageProblem));
  return section;
}

function makeLegacySection({ installs, pageProblem }) {
  const section = makeLinkedSection('Legacy ICO', LEGACY_ICO_PAGE);
  // Both older add-ons are usually on together with the same ID, which is shown once
  const shown = new Set();
  for (const { key, label } of installs) {
    if (key && !shown.has(key)) section.appendChild(makeRow('ICO — ' + label, key, key));
    shown.add(key);
  }
  shown.delete('');
  if (shown.size === 0) section.appendChild(makeTextAlert('Turned on for this site, but it has no dealer or group ID.'));
  if (shown.size > 1) section.appendChild(makeTextAlert('This site has more than one legacy ICO ID.'));
  for (const install of installs) {
    if (install.unreadable) section.appendChild(makeTextAlert('The banner settings file could not be read: ' + install.name));
    if (install.theme) section.appendChild(makeRow('Theme', install.theme, ''));
    if (install.tiaKey) section.appendChild(makeRow('TIA — API key', install.tiaKey, install.tiaKey));
    for (const { label, banners } of install.bannerSets) section.appendChild(makeBannerRow(label, banners));
    if (install.name && !install.unreadable) section.appendChild(makeRow('Settings file', install.name, ''));
  }
  if (pageProblem) section.appendChild(makeTextAlert(pageProblem));
  return section;
}

// Render results into panel
function renderResults(data) {
  const resultsEl = document.getElementById('pf-results');
  const scanningEl = document.getElementById('pf-scanning');
  const footerEl = document.getElementById('pf-footer');
  resultsEl.innerHTML = '';

  if (document.readyState !== 'complete') {
    resultsEl.appendChild(makeAlert('This page is still loading. Results will update when it finishes.', 'info'));
  }

  if (data.copyFailed) {
    resultsEl.appendChild(makeAlert('Chrome blocked the automatic copy on this page.', 'info'));
  } else if (data.guessNotCopied) {
    resultsEl.appendChild(makeAlert('Unsure provider not automatically copied.', 'info'));
  }

  // ── Website Provider section
  const providerSection = makeSection('Website Provider');

  if (data.provider) {
    const row = makeRow(
      data.proven ? '✓ Confirmed Provider' : 'Best Guess — Not Sure', data.provider, data.provider, !data.proven
    );
    row.querySelector('.pf-row-label').classList.add(data.proven ? 'confirmed' : 'unsure');
    providerSection.appendChild(row);
    if (data.conflict) {
      providerSection.appendChild(makeAlert('More than one provider\'s files are on this page. Check before using.', 'warn'));
    } else if (!data.proven) {
      providerSection.appendChild(makeAlert('Based only on how often the name appears on the page. Check before using.', 'warn'));
    }

    // Special dealer warning
    if (data.specialDealers.length > 0) {
      const article = /^[AE]/.test(data.specialDealers[0]) ? 'an ' : 'a ';
      const alert = makeAlert('This may be ' + article + data.specialDealers.join(' or ') + ' dealer. Check the Dealer Exception list for special instructions.', 'warn');
      alert.classList.add('pf-dealer-alert');
      const offButton = document.createElement('button');
      offButton.className = 'pf-alert-off';
      offButton.textContent = 'Turn off dealer alerts';
      alert.lastElementChild.appendChild(offButton);
      providerSection.appendChild(alert);

      // Only shown when alerts are switched off from here, not on every site while they are off
      offButton.addEventListener('click', () => {
        const note = makeAlert('Dealer alerts are off. Turn them back on in settings (gear icon).', 'info');
        note.classList.add('pf-dealer-note');
        alert.after(note);
        saveDealerAlerts(false);
      });
    }

    // Possible providers breakdown
    if (data.possibleProviders && data.possibleProviders.length > 1) {
      const listWrap = document.createElement('div');
      listWrap.className = 'pf-providers-list';
      const listHeader = document.createElement('div');
      listHeader.className = 'pf-row-label';
      listHeader.style.cssText = 'padding-bottom:6px; letter-spacing:0.08em; font-size:10px; font-weight:600; text-transform:uppercase; color:rgba(255,255,255,0.6);';
      listHeader.textContent = data.conflict ? 'Files Found' : 'Match Counts';
      listWrap.appendChild(listHeader);
      data.possibleProviders.forEach((p, idx) => {
        const item = document.createElement('div');
        item.className = 'pf-provider-item';
        const nameEl = document.createElement('span');
        nameEl.className = 'pf-provider-item-name' + (idx === 0 ? ' top' : '');
        nameEl.textContent = p.name;
        const countEl = document.createElement('span');
        countEl.className = 'pf-provider-item-count';
        countEl.textContent = p.count;
        item.appendChild(nameEl);
        item.appendChild(countEl);
        listWrap.appendChild(item);
      });
      providerSection.appendChild(listWrap);
    }

  } else if (data.webPlatform) {
    providerSection.appendChild(
      makeAlert('Provider not found. Site appears to be on ' + data.webPlatform + '.', 'info')
    );
  } else {
    const noResult = document.createElement('div');
    noResult.className = 'pf-row';
    const val = document.createElement('div');
    val.className = 'pf-row-value muted';
    val.textContent = 'No provider detected';
    noResult.appendChild(val);
    providerSection.appendChild(noResult);
  }

  resultsEl.appendChild(providerSection);

  // ── OEM ID section
  const oemSection = makeSection('OEM ID');

  if (!data.oemEnabled) {
    const offRow = document.createElement('div');
    offRow.className = 'pf-row';
    const val = document.createElement('div');
    val.className = 'pf-row-value muted';
    val.textContent = 'OEM ID check disabled in options';
    offRow.appendChild(val);
    oemSection.appendChild(offRow);
  } else if (data.oems.length === 0) {
    const offRow = document.createElement('div');
    offRow.className = 'pf-row';
    const val = document.createElement('div');
    val.className = 'pf-row-value muted';
    val.textContent = 'No car brand found in the address or page title';
    offRow.appendChild(val);
    oemSection.appendChild(offRow);
  }

  // IDs first, then guesses, then the brands without either
  const rank = ({ status, guesses }) => status === 'found' ? 0 : guesses && guesses.length > 0 ? 1 : 2;
  const byFound = (a, b) => rank(a) - rank(b);
  for (const { status, id, guesses, brands } of [...data.oems].sort(byFound)) {
    const names = brands.join(', ');
    const provider = data.provider || 'this provider';
    if (status === 'found') {
      oemSection.appendChild(makeRow(names + ' OEM ID', id, id));
    } else if (guesses && guesses.length > 0) {
      for (const guess of guesses) {
        const row = makeRow(names + ' OEM ID: Best Guess — Experimental', guess.id, guess.id, true);
        row.querySelector('.pf-row-label').classList.add('unsure');
        const source = document.createElement('div');
        source.className = 'pf-guess-source';
        source.textContent = 'Found in: ' + guess.fields.join(', ');
        row.querySelector('.pf-row-content').appendChild(source);
        oemSection.appendChild(row);
      }
      oemSection.appendChild(makeAlert('Not a confirmed rule. Check the dealer\'s account page before using.', 'warn'));
    } else if (status === 'noRules' || guesses) {
      const row = document.createElement('div');
      row.className = 'pf-row';
      const val = document.createElement('div');
      val.className = 'pf-row-value muted';
      val.textContent = names + (guesses ? ': no OEM ID found' : ': no OEM ID lookup yet');
      row.appendChild(val);
      oemSection.appendChild(row);
    } else {
      const message = {
        noProvider: names + ' OEM ID detection not set up for ' + provider + '. Please contact the Extension Administrator.',
        missing: names + ' OEM ID not detected on the page.',
        blank: 'ALERT (8675-309): ' + names + ' OEM ID not detected. ' + provider + ' may not use OEM IDs, or this may be a group site or used car dealership.'
      }[status];
      oemSection.appendChild(makeAlert(message, 'error'));
    }
  }

  resultsEl.appendChild(oemSection);

  // ── KBB Products section
  const kbbSection = makeSection('KBB Products');

  if (data.kbbProducts.length === 0) {
    const noKbb = document.createElement('div');
    noKbb.className = 'pf-row';
    const val = document.createElement('div');
    val.className = 'pf-row-value muted';
    val.id = 'pf-no-kbb';
    val.textContent = watchingKbb ? 'None found yet. Still checking...' : 'No KBB products found';
    noKbb.appendChild(val);
    kbbSection.appendChild(noKbb);
  } else {
    data.kbbProducts.forEach(product => {
      const hasWarning = product.warning != null;
      kbbSection.appendChild(makeRow(product.type, product.key, product.key, hasWarning));
      if (hasWarning) {
        kbbSection.appendChild(makeAlert(product.warning, 'warn'));
      }
    });
  }

  resultsEl.appendChild(kbbSection);

  if (data.siteReport) resultsEl.append(...makeSiteReport(data.siteReport));

  // Show results, hide spinner
  scanningEl.style.display = 'none';
  resultsEl.style.display = 'flex';
  footerEl.style.display = 'block';
}

// True while KBB products may still be added to the page (see RUN)
let watchingKbb = false;

// ─── RESCAN ──────────────────────────────────────────────────────────────────

// Values already sent to the clipboard, so an automatic rescan copies only what is new
const copiedValues = new Set();

// Scan the page and show the results. Used by the first scan, the Rescan button and the automatic rescan.
async function scanAndRender() {
  // Emptied, not just hidden: the panel is part of the page, so old results would be scanned as page text
  document.getElementById('pf-results').innerHTML = '';
  renderResults(await runScan());
}

document.getElementById('pf-rescan-btn').addEventListener('click', async (e) => {
  e.stopPropagation();
  document.getElementById('pf-scanning').style.display = 'flex';
  document.getElementById('pf-results').style.display = 'none';
  document.getElementById('pf-footer').style.display = 'none';
  expandPanel();
  copiedValues.clear();
  siteReportLoad = null;
  await scanAndRender();
});

// ─── DETECTION ───────────────────────────────────────────────────────────────

// Proof of who runs the site: files that only that provider's own sites load. Checked before providerlist,
// because a mention can come from a link, a plug-in or the dealer's own name.
//   host — the server the file comes from · path — a folder or file on the dealer's own address
//   in   — where to look: 'code' = stylesheets and scripts, 'css' = stylesheets only, 'img' = images
// Dealer.com scripts from other addresses are NOT proof: its analytics script runs on other providers' sites.
const providerProofs = [
  { name: 'DEALER.COM',            in: 'code', path: /^\/pixall\/pix-ddc|^\/static\/dist\/v\d+\// },
  { name: 'DEALER INSPIRE',        in: 'code', path: /\/wp-content\/plugins\/dealerinspire/ },
  { name: 'DEALER ON',             in: 'code', path: /^\/dealeron\.js|^\/resources\/global\/dealeron\./ },
  { name: 'DEALER ALCHEMIST',      in: 'code', path: /^\/app\/themes\/dv-framework/ },  // formerly Dealer Venom
  { name: 'DEALER E PROCESS',      in: 'css',  host: /(^|\.)dealereprocess\.(org|com)$/ },
  { name: 'FOX DEALER',            in: 'code', path: /^\/fdi_minify\// },
  { name: 'SPACEAUTO',             in: 'code', path: /\/wp-content\/plugins\/space-multisite/ },
  { name: 'TEAM VELOCITY',         in: 'code', host: /(^|\.)(secureoffersites|tvmwebsitecdn)\.com$/ },
  { name: 'JAZEL',                 in: 'code', path: /^\/content\/plugins\/jzl-/ },
  { name: 'CARBASE',               in: 'css',  host: /(^|\.)carbase\.com$/ },
  { name: 'oADD',                  in: 'code', host: /(^|\.)one\.audi$/ },
  { name: 'OVERFUEL',              in: 'img',  host: /^static\.overfuel\.com$/ },
  { name: 'ALL AUTO NETWORK',      in: 'code', path: /\/wp-content\/themes\/aanWordpress\// },
  { name: 'ASN',                   in: 'img',  host: /(^|\.)asncars\.com$/ },
  { name: 'AUTO FUSION',           in: 'code', path: /^\/AF2\// },
  { name: 'AUTOREVO',              in: 'img',  host: /(^|\.)autorevo-powersites\.com$/ },
  { name: 'COMMERCIAL WEBSERVICES', in: 'code', path: /\/wp-content\/plugins\/cws-(cf7-config|gdpr-config|ad-viewer)\// },
  { name: 'DEALER CAR SEARCH',     in: 'img',  host: /(^|\.)dealercarsearch\.com$/ },
  { name: 'DEALER CENTER',         in: 'code', host: /(^|\.)dealercenterwsstatic\.net$/ },
  { name: 'DEALER SPIKE',          in: 'css',  host: /(^|\.)dealerspike\.com$/ },
  { name: 'DEALER SYNC',           in: 'code', host: /(^|\.)dealersync\.com$/ },
  { name: 'DIGISPHERE',            in: 'img',  host: /^t5nqqrevmosebjh6\.public\.blob\.vercel-storage\.com$/ },  // its own image storage, shared by its sites
  { name: 'DX1',                   in: 'code', host: /(^|\.)dx1app\.com$/ },
  { name: 'GET MY AUTO',           in: 'img',  host: /^gmacrmprod\.s3\./ },
  { name: 'INVENTRUE',             in: 'code', path: /^\/(grouped_css|dealer\/plugins\/reworked)\// },
  { name: 'MOTIVE',                in: 'img',  host: /(^|\.)ridemotive\.com$/ },
  { name: 'NABTHAT',               in: 'code', path: /^\/nab-bootstrap\.js/ },
  { name: 'REMORA',                in: 'img',  host: /(^|\.)(remora\.inc|remorainc\.com)$/ },
  { name: 'STEERING INNOVATION',   in: 'code', path: /\/wp-content\/themes\/steeringinnovation/ },
  { name: 'VEHICLESNETWORK',       in: 'css',  path: /\/(css_combine$|includes\/plugins\/jonbox\/)/ }
];

// Lists the providers whose own files are on the page, most files first: [{ name, count }]
function findProof() {
  const site = location.hostname.replace(/^www\./, '');
  const files = { css: [], js: [], img: [] };
  const collect = (kind, selector, attribute) => {
    for (const el of document.querySelectorAll(selector)) {
      try {
        const url = new URL(el.getAttribute(attribute), location.href);
        // Next.js sites load images through their own address, with the real one inside it
        const inner = url.pathname === '/_next/image' && url.searchParams.get('url');
        files[kind].push(inner ? new URL(inner, location.href) : url);
      } catch {
        // Not a usable address
      }
    }
  };
  collect('css', 'link[rel~="stylesheet"][href]', 'href');
  collect('js', 'script[src]', 'src');
  collect('img', 'img[src]', 'src');
  files.code = [...files.css, ...files.js];

  const proven = [];
  for (const proof of providerProofs) {
    const found = files[proof.in].filter(({ hostname, pathname }) => proof.host
      ? proof.host.test(hostname)
      : (hostname === site || hostname.endsWith('.' + site)) && proof.path.test(pathname));
    if (found.length > 0) {
      proven.push({ name: proof.name, count: found.length });
    }
  }
  return proven.sort((a, b) => b.count - a.count);
}

// Website provider list — entries with empty identifiers removed
const providerlist = [
  ['\\.dealer\\.com/', 'DEALER.COM'],
  ['dealerinspire\\.com', 'DEALER INSPIRE'],
  ['321ignition', '321 IGNITION'],
  ['allautonetwork', 'ALL AUTO NETWORK'],
  ['All Auto Network', 'ALL AUTO NETWORK'],
  ['autodealertech', 'AUTODEALERTECH'],
  ['autoxplorer', 'AUTOXPLORER'],
  ['automanager', 'AUTO MANAGER'],
  ['automatrix', 'AUTOMATRIX'],
  ['autofunds', 'AUTOFUNDS'],
  ['asnsoftware', 'ASN'],
  ['autosalesweb', 'AUTOSALESWEB'],
  ['autofusion', 'AUTO FUSION'],
  ['autorevo', 'AUTOREVO'],
  ['vehiclesnetwork', 'VEHICLESNETWORK'],
  ['carbase', 'CARBASE'],
  ['carcasm', 'CARCASM'],
  ['cardealerpress', 'CARDEALERPRESS'],
  ['carsforsale\\.com', 'CARSFORSALE.COM'],
  ['commercialwebservices', 'COMMERCIAL WEBSERVICES'],
  ['clickmotive', 'CLICKMOTIVE'],
  ['datgate', 'DATGATE'],
  ['dealeractive', 'DEALER ACTIVE'],
  ['Dealer Car Search', 'DEALER CAR SEARCH'],
  ['dealercenter', 'DEALER CENTER'],
  ['dealerdirect', 'DEALER DIRECT'],
  ['dealereprocess', 'DEALER E PROCESS'],
  ['dealerfire', 'DEALERSOCKET'],
  ['dealerhd', 'DEALER HD'],
  ['dealerlabs', 'DEALER LABS'],
  ['dealermasters', 'DEALER MASTERS'],
  ['dealermedia', 'DEALER MEDIA'],
  ['dealeron\\.com', 'DEALER ON'],
  ['dealerpeak', 'DEALER PEAK'],
  ['dealerspike\\.com', 'DEALER SPIKE'],
  ['dealersync', 'DEALER SYNC'],
  ['dealeralchemist', 'DEALER ALCHEMIST'],
  ['dealervenom', 'DEALER ALCHEMIST'],
  ['dealerbible', 'DEALERBIBLE'],
  ['dealerscloud', 'DEALERSCLOUD'],
  ['dealersocket', 'DEALERSOCKET'],
  ['dealerwebb', 'DEALERWEBB'],
  ['dealerwebsites', 'DEALERWEBSITES.COM'],
  ['dealrcloud', 'DEALR.CLOUD'],
  ['digisphere', 'DIGISPHERE'],
  ['dominion', 'DX1'],  // DX1 was Dominion
  ['dx1app', 'DX1'],
  ['driverseat', 'DRIVERSEAT'],
  ['drivingforce', 'DRIVING FORCE'],
  ['eleadone', 'E LEAD ONE'],
  ['ebizautos', 'EBIZ AUTOS'],
  ['foxdealer', 'FOX DEALER'],
  ['fullthrottle\\.ai', 'FULLTHROTTLE'],
  ['fusionZONE', 'FUSION ZONE AUTOMOTIVE'],
  ['fzautomotive', 'FUSION ZONE AUTOMOTIVE'],
  ['getmyauto', 'GET MY AUTO'],
  ['goxeedealer', 'GOXEE DEALER'],
  ['idweb', 'IDWEB'],
  ['ignitexds', 'IGNITE XDS'],
  ['inventrue', 'INVENTRUE'],
  ['jazel\\.com', 'JAZEL'],
  ['jazelc\\.com', 'JAZEL'],
  ['marketvision', 'MARKET VISION'],
  ['motionfuze', 'MOTIONFUZE'],
  ['motorfuse', 'MOTIONFUZE'],
  ['ridemotive', 'MOTIVE'],
  ['motivehq', 'MOTIVE'],
  ['motorcarmarketing', 'MOTORCAR MARKETING'],
  ['motorcarmarkdown', 'MOTORCAR MARKETING'],
  ['motortrak', 'MOTOR TRAK'],
  ['motorwebs', 'FUSION ZONE AUTOMOTIVE'],
  ['nabthat', 'NABTHAT'],
  ['nakedlime', 'NAKED LIME'],
  ['/oadd/', 'oADD'],
  ['optiauto', 'OPTIAUTO'],
  ['overfuel\\.com', 'OVERFUEL'],
  ['pixelmotion', 'PIXEL MOTION'],
  ['promax', 'PROMAX'],
  ['remora', 'REMORA'],
  ['rndinteractive', 'RND INTERACTIVE'],
  ['savvydealer', 'SAVVYDEALER'],
  ['searchmarketinggroup', 'SEARCH MARKETING GROUP'],
  ['seosport', 'SEO SPORT'],
  ['spinutech', 'SPINUTECH'],
  ['sokal', 'SOKAL MEDIA'],
  ['spaceauto', 'SPACEAUTO'],
  ['steeringinnovation', 'STEERING INNOVATION'],
  ['streamcompanies', 'STREAMCOMPANIES'],
  ['surgemetrix', 'SURGEMETRIX'],
  ['teamvelocity', 'TEAM VELOCITY'],
  ['teamvelocityportal', 'TEAM VELOCITY'],
  ['tvm-', 'TEAM VELOCITY'],
  ['team velocity', 'TEAM VELOCITY'],
  ['thinkcre8tive', 'THINK CRE8TIVE'],
  ['v12soft', 'V12 SOFTWARE'],
  ['v12-auto', 'V12 SOFTWARE'],
  ['v12ai', 'V12 SOFTWARE'],
  ['v12autodealers', 'V12 SOFTWARE'],
  ['vinsolutions', 'VINSOLUTIONS'],
  ['visionamp', 'VISIONAMP'],
  ['waynereaves', 'WAYNE REAVES'],
  ['wix\\.com', 'WIX'],
  ['worlddealer', 'WORLD DEALER']
];

// Every identifier of a provider counts toward one score. Joined into one pattern when used,
// so text that fits two of them (teamvelocity, teamvelocityportal) counts once.
const patternsByProvider = new Map();
for (const [pattern, name] of providerlist) {
  patternsByProvider.set(name, [...(patternsByProvider.get(name) || []), pattern]);
}

// Dealer groups with special instructions. Any one of these is enough:
//   address — in the site's own address, or in the address of a site it links to
//   title   — in the page title
//   page    — in the page source with scripts removed; only for a full company name or a group's own folder,
//             because a short name also turns up in reviews, staff bios and street names
//   files   — the server a stylesheet, script or image comes from
//   dealerCom — the instructions apply to Dealer.com sites only, so other providers show no alert
const dealerGroups = [
  { name: 'AMSI',               files: /(^|\.)web-assets\.net$/ },  // its stores never name the group, but load its ad agency's files
  { name: 'Berkshire Hathaway', address: /berkshirehathawayauto/, title: /\bBerkshire Hathaway\b/i },
  { name: 'Earnhardt',          address: /(?<!dale)earnhardt|(^|\.)nobull(jobs)?\.com$/, title: /(?<!\bDale )\bEarnhardt\b/i },  // Dale Earnhardt Jr. stores are not this group
  { name: 'Group 1',            address: /(^|\.)group1/, title: /\bGroup 1\b/i },
  { name: 'Hanlees',            address: /hanlees/, title: /\bHanlees\b/i },
  { name: 'Jim Ellis',          address: /jimellis/, title: /\bJim Ellis\b/i },
  { name: 'Koons',              address: /koons/, title: /\bKoons\b/i },
  { name: 'Kunes',              address: /kunes/, title: /\bKunes\b/i },
  { name: 'Lithia',             address: /lithia(?!springs)|(^|\.)driveway\.com$/, title: /\bLithia\b(?! Springs)/i },  // Lithia Springs is a town
  { name: 'Nucar (DCD)',        address: /(^|\.)nucar|dcdauto/, title: /\bNucar\b|\bDCD Auto/i },
  { name: 'Schomp',             address: /schomp/, title: /\bSchomp\b/i },
  { name: 'Sonic Automotive',   address: /sonicautomotive/, page: /\ba Sonic Automotive\b/i },
  { name: 'Victory Automotive', address: /victoryautomotive/, page: /\/victoryautomotive\// },
  { name: 'AutoNation',         dealerCom: true, address: /autonation(?!wide)/, title: /\bAutoNation\b/i },
  { name: 'Fox Motors',         dealerCom: true, address: /foxmotors/, title: /\bFox Motors\b/i, page: /\bFox Motors Group\b/i },
  { name: 'Fred Beans',         dealerCom: true, address: /fredbeans/, title: /\bFred Beans\b/i },
  { name: 'Hertz Car Sales',    dealerCom: true, address: /hertzcarsales/, title: /\bHertz Car Sales\b/i },
  { name: 'Holman',             dealerCom: true, address: /holman/, title: /\bHolman\b/i },
  { name: 'Jeff Wyler',         dealerCom: true, address: /jeffwyler|(^|\.)wyler\.com$/, title: /\bJeff Wyler\b/i },
  { name: 'Ken Ganley',         dealerCom: true, address: /ganley/, title: /\bGanley\b/i, page: /\bKen Ganley Auto(motive)? Group\b/i },
  { name: 'MileOne',            dealerCom: true, address: /(?<!s)mileone/, title: /\bMileOne\b/i },
  { name: 'Penske',             dealerCom: true, address: /(^|\.)penske(?!truck)|(^|\.)pagjobs\.com$/, title: /\bPenske\b(?! Truck)/i }  // many dealers rent Penske trucks
];

// Returns the names of every group the site appears to belong to
function findDealerGroups(provider, source) {
  const addresses = new Set([location.hostname]);
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.hostname) addresses.add(link.hostname.toLowerCase());
  }
  const fileHosts = new Set();
  for (const el of document.querySelectorAll('link[href], script[src], img[src]')) {
    try {
      fileHosts.add(new URL(el.href || el.src).hostname);
    } catch {
      // Not a usable address
    }
  }
  return dealerGroups
    .filter(({ dealerCom }) => !dealerCom || provider === 'DEALER.COM')
    .filter(({ address, title, page, files }) => (address && [...addresses].some(host => address.test(host)))
      || (title && title.test(document.title))
      || (page && page.test(source))
      || (files && [...fileHosts].some(host => files.test(host))))
    .map(({ name }) => name);
}

// Every brand in Codetron's OEM list (OEM_OPTIONS in its constants.js)
//   words   — how the brand is written. Matched as whole words in the page title, and without spaces or hyphens in the domain
//   format  — what its OEM IDs look like, from the full account list (December 2026). Nearly every ID fits;
//             the few that don't are why a confirmed rule still accepts other values
//   ids     — its row in OEMArray. Brands without one have no OEM ID lookup yet
//   confirm — the name is also part of ordinary words or town names (Bedford, Lincoln), so the domain counts only
//             when the title names the brand too
const oemBrands = [
  { name: 'Honda',         words: ['Honda'], format: '20\\d{4}', ids: 0 },
  { name: 'Acura',         words: ['Acura'], format: '25\\d{4}', ids: 1 },
  { name: 'Audi',          words: ['Audi'], format: '4\\d{2}[A-Z]\\d{2}', ids: 2 },
  { name: 'Stellantis',    words: ['Stellantis', 'Chrysler', 'Jeep', 'Dodge', 'CDJR', 'CJDR'], format: '\\d{5}', ids: 3 },
  { name: 'Stellantis',    words: ['Ram'], format: '\\d{5}', ids: 3, confirm: true },
  { name: 'Alfa Romeo',    words: ['Alfa Romeo'], format: '69\\d{3}', ids: 4 },
  { name: 'Genesis',       words: ['Genesis'], format: '[A-Z]{2}\\d{3}', ids: 5 },
  { name: 'Toyota',        words: ['Toyota'], format: '\\d{5}', ids: 6 },
  { name: 'Lexus',         words: ['Lexus'], format: '6\\d{4}', ids: 7 },
  { name: 'Aston Martin',  words: ['Aston Martin'] },
  { name: 'Bentley',       words: ['Bentley'], format: '\\d{4}' },
  { name: 'BMW',           words: ['BMW'], format: '\\d{5}', ids: 16 },
  { name: 'Buick',         words: ['Buick'], format: '\\d{6}', ids: 10 },
  { name: 'Cadillac',      words: ['Cadillac'], format: '\\d{6}', ids: 10 },
  { name: 'Chevrolet',     words: ['Chevrolet', 'Chevy'], format: '\\d{6}', ids: 10 },
  { name: 'Ferrari',       words: ['Ferrari'] },
  { name: 'Fiat',          words: ['Fiat'], format: '\\d{5}', confirm: true },
  { name: 'Ford',          words: ['Ford'], format: '\\d{5}', ids: 8, confirm: true },
  { name: 'GMC',           words: ['GMC'], format: '\\d{6}', ids: 10 },
  { name: 'Hyundai',       words: ['Hyundai'], format: '[A-Z]{2}\\d{2}[\\dA-Z]', ids: 9 },
  { name: 'INEOS',         words: ['INEOS'] },
  { name: 'INFINITI',      words: ['INFINITI'], format: '7\\d{4}' },
  { name: 'Jaguar',        words: ['Jaguar'], format: 'J\\d{4}' },
  { name: 'Kia',           words: ['Kia'], format: '[A-Z]{2}\\d{3}', ids: 12, confirm: true },
  { name: 'Lamborghini',   words: ['Lamborghini'], format: '\\d{4}' },
  { name: 'Land Rover',    words: ['Land Rover'], format: 'R\\d{4}' },
  { name: 'Lincoln',       words: ['Lincoln'], format: '\\d{5}', confirm: true },
  { name: 'Lotus',         words: ['Lotus'], confirm: true },
  { name: 'Lucid',         words: ['Lucid'], confirm: true },
  { name: 'Maserati',      words: ['Maserati'], format: '\\d{4}' },
  { name: 'Mazda',         words: ['Mazda'], format: '\\d{5}', ids: 11 },
  { name: 'McLaren',       words: ['McLaren'] },
  { name: 'Mercedes-Benz', words: ['Mercedes-Benz', 'Mercedes'], format: '\\d{5}' },
  { name: 'MINI',          words: ['MINI'], format: '\\d{5}', confirm: true },
  { name: 'Mitsubishi',    words: ['Mitsubishi'], format: '\\d{5}' },
  { name: 'Nissan',        words: ['Nissan'], format: '\\d{4}', ids: 14 },
  { name: 'Polestar',      words: ['Polestar'], format: '\\d[A-Z]{2}\\d{4}' },
  { name: 'Porsche',       words: ['Porsche'], format: '45\\d{5}' },
  { name: 'Rivian',        words: ['Rivian'] },
  { name: 'Rolls-Royce',   words: ['Rolls-Royce', 'Rolls Royce'], format: '\\d{5}' },
  { name: 'Subaru',        words: ['Subaru'], format: '\\d{6}', ids: 15 },
  { name: 'Tesla',         words: ['Tesla'], confirm: true },
  { name: 'VinFast',       words: ['VinFast'] },
  { name: 'Volkswagen',    words: ['Volkswagen', 'VW'], format: '4\\d{5}', ids: 13 },
  { name: 'Volvo',         words: ['Volvo'], format: '\\d{4}' }
];

// Returns the brands the store sells. The domain decides when it names any, because a page title can name
// a brand the store only has used cars of. Otherwise the title does.
function findOemBrands() {
  const domain = location.hostname.replace(/-/g, '');
  const inTitle = ({ words }) => words.some(word =>
    new RegExp('\\b' + word + '\\b(?!, [A-Z]{2}\\b|[ -]?vans?\\b)', 'i').test(document.title));  // not "Lincoln, NE" or "mini van"
  const inDomain = brand => brand.words.some(word => domain.includes(word.toLowerCase().replace(/[ -]/g, '')))
    && (!brand.confirm || inTitle(brand));
  const byDomain = oemBrands.filter(inDomain);
  const found = byDomain.length > 0 ? byDomain : oemBrands.filter(inTitle);
  return found.filter((brand, i) => found.findIndex(({ name }) => name === brand.name) === i);
}

// For brands without a known format: 3 to 8 letters and numbers, at least one of them a number
const ANY_OEM_ID = '(?=[A-Z]*\\d)[A-Z\\d]{3,8}';

// Fields seen holding a real OEM ID. Capitals matter: dealerID holds it, but dealerId is the website
// provider's own number, which can look exactly like an OEM ID.
const oemIdFields = [
  'oem_code', 'oemDealerID', 'oemProgramCode', 'shiftDealerID', 'dealerID', 'dealerCode', 'dealer_code', 'dealerCd',
  'iPerceptions_DealerCode', 'dealerBac', 'bac', 'paCode', 'dealerPACode'
];

// Experimental: looks for an ID in the brand's format in any of those fields, or in a field named after the brand
// (Dealer.com: "mazda", "mazda-export"). Returns up to three: [{ id, fields }], found in the most fields first.
function guessOemId(brand, source) {
  const names = brand.words.map(word => word.toLowerCase().replace(/[ -]/g, '[-_ ]?') + '(?:[-_]?(?:oem|export))?');
  const pattern = '(?<![\\w-])(' + [...oemIdFields, ...names].join('|') + ')\\\\?["\']?'  // the field, quoted or not
    + '(?:\\s*[:=]\\s*|\\s+content=)\\\\?["\']?'                                        // field: value, field=value, or a meta tag
    + '((?!(?:19|20)\\d{2}\\b)(?:' + (brand.format || ANY_OEM_ID) + '))(?![\\w-])';               // not a model year
  const fieldsById = new Map();
  for (const [, field, id] of source.matchAll(new RegExp(pattern, 'g'))) {
    fieldsById.set(id, (fieldsById.get(id) || new Set()).add(field));
  }
  // Kia stores link to an accessories site named after their ID: https://PA062.kia...
  if (brand.name === 'Kia') {
    for (const [, id] of source.matchAll(/\/\/([A-Z]{2}\d{3})\.kia/g)) {
      fieldsById.set(id, (fieldsById.get(id) || new Set()).add('Kia accessories link'));
    }
  }
  return [...fieldsById]
    .map(([id, fields]) => ({ id, fields: [...fields] }))
    .sort((a, b) => b.fields.length - a.fields.length)
    .slice(0, 3);
}

// Looks up one brand's OEM ID for the provider: { status, id }
//   found · blank (the field is there but empty) · missing (no field) · noProvider (no rule for this provider) · noRules
function readOemId(brand, provider, source) {
  if (brand.ids === undefined) return { status: 'noRules' };
  const rule = OEMArray[brand.ids].find(([name]) => name === provider);
  if (!rule) return { status: 'noProvider' };
  const [, prefix, suffix] = rule;
  if (prefix === 'NA') return { status: 'blank' };
  if (prefix === 'DOMSearch') {
    const meta = document.querySelector(`meta[name="${suffix}"]`);
    return meta && meta.content ? { status: 'found', id: meta.content } : { status: 'blank' };
  }
  // The same field name can also hold something else, so a value in the brand's format goes first
  const matches = [...source.matchAll(new RegExp(prefix + '(.*?)' + suffix, 'g'))];
  if (matches.length === 0) return { status: 'missing' };
  const format = new RegExp('^(?:' + (brand.format || ANY_OEM_ID) + ')$');
  const match = matches.find(([, value]) => format.test(value)) || matches[0];
  return match[1] ? { status: 'found', id: match[1] } : { status: 'blank' };
}

const plat = [
  ['wordpress', 'WORDPRESS'],
  ['wp-content', 'WORDPRESS'],
  ['squarespace', 'SQUARESPACE']
];

const OEMArray = [
  // Honda 0
  [
    ['DEALER.COM', '"hondaoem":"', '"'],
    ['DEALER INSPIRE', '"oemDealerID":"', '"'],
    ['FUSION ZONE AUTOMOTIVE', '\'dealerID\' content=\'', '\''],
    ['DEALER ON', '"dealerID" content="', '"'],
    ['TEAM VELOCITY', 'name="dealerID" content="', '"'],
    ['NABTHAT', 'DOMSearch', 'dealerID'],
    ['DEALER E PROCESS', 'name="dealerID" content="', '"'],
  ],
  // Acura 1
  [
    ['DEALER.COM', '"adw":"', '"'],
    ['DEALER INSPIRE', '"oem_code":"', '"'],
    ['FUSION ZONE AUTOMOTIVE', 'acura_dealer_code": "', '"'],
    ['DEALER ON', '\'Acura\', \'', '\''],
    ['DEALER E PROCESS', 'oem_code: "', '"']
  ],
  // Audi 2
  [
    ['DEALER.COM', '"aoa":"', '"'],
    ['DEALER E PROCESS', 'oem_code: "', '"']  // some sites leave it blank (audinaples), which shows as not detected
  ],
  // Stellantis CDJR 3
  [
    ['DEALER.COM', '"cllc":"', '"'],
    ['DEALER INSPIRE', '"oem_code":"', '"'],
    ['DEALER ON', '"dealerID": "', '"'],
    ['DEALER E PROCESS', '"dealer_code":"', '"'],
    ['FUSION ZONE AUTOMOTIVE', 'NA', ''],
    ['PIXEL MOTION', 'dealerID : "', '"']
  ],
  // Stellantis Alfa Romeo 4
  [
    ['DEALER.COM', '"ar":"', '"'],
    ['DEALER SYNC', 'NA', '']
  ],
  // Genesis 5
  [
    ['DEALER.COM', '"dealerID" content="', '"']
  ],
  // Toyota 6
  [
    ['DEALER INSPIRE', '"dealerCode":"', '"'],
    ['DEALER.COM', '"toyota":"', '"'],
    ['DEALER ON', '"dealerCd":"', '"']
  ],
  // Lexus 7
  [
    ['DEALER E PROCESS', 'oem_code: "', '"']
  ],
  // Ford 8
  [
    ['DEALER.COM', '"paCode":"(?!\\[)', '"']  // the page also has an unfilled "paCode":"[[DDC...
  ],
  // Hyundai 9
  [
    ['DEALER E PROCESS', 'oem_code: "', '"'],
    ['DEALER.COM', '"hyundai":"', '"']
  ],
  // GM 10 — a store has one ID for all its GM brands
  [
    ['DEALER INSPIRE', '"oemDealerID":"', '"'],
    ['DEALER.COM', '"gm":"', '"']
  ],
  // Mazda 11
  [
    ['DEALER.COM', '"mazda":"', '"']
  ],
  // Kia 12
  [
    ['DEALER.COM', '"kia":"', '"']
  ],
  // Volkswagen 13
  [
    ['DEALER.COM', '"vw":"', '"']
  ],
  // Nissan 14
  [
    ['DEALER.COM', '"nissanoem":"', '"']
  ],
  // Subaru 15
  [
    ['DEALER.COM', '"soa":"', '"']
  ],
  // BMW 16
  [
    ['DEALER.COM', '"bmw":"', '"']
  ]
];

// PA iframe URL patterns
const paPatterns = [
  'syndication.kbb.com/priceadvisor',
  'syndication.kbb.com/newcar',
  'syndication.kbb.com/usedcar'
];

// Reads one value from an iframe address. Returns '' when it isn't there.
function readParam(src, name) {
  const match = src.toLowerCase().match(new RegExp('[?&]' + name + '=([^&#]*)'));
  return match ? match[1] : '';
}

// Reads a Lead Driver key: the profile ID, plus the did (dealer) when there is one. Some OEMs don't use a did.
function readLeadDriverKey(src) {
  const profileId = readParam(src, 'profileid');
  const did = readParam(src, 'did');
  return profileId && did ? profileId + '&did=' + did : profileId;
}

// Reads the dealer or group ID of an ICO install. Codetron writes group installs as cobranding-group-id.
// get: returns the value stored under a name, from a web component's attributes or from a settings file
function readIcoId(get) {
  const svoc = get('dealer-id');
  if (svoc) return { key: svoc, label: 'SVOC' };
  return { key: get('cobranding-group-id') || get('group-id') || '', label: 'Group ID' };
}

// ── Dealer.com site report ──
// Every Dealer.com site lists its add-ons at DDC_SERVICES, so the KBB installs can be read from any page of the site.
// Some add-ons name a settings file that holds the details. IDs come from inside the file, because its name can be anything.
const DDC_SERVICES = '/api/ipp/config/services';
const ICO_FILES = 'https://webfiles.ico.app.coxautoinc.com/ddcconfig/';
const SUPER_COMPONENT_PAGE = '/kbb/super-component.htm';
const LEGACY_ICO_PAGE = '/kbb/instant-cash-offer.htm';

// The KBB add-ons with their own section. Any other kbb- add-on is listed by name.
const SUPER_COMPONENT = 'kbb-product-integration';
const LEGACY_ICO = 'kbb-instant-cash-offer-legacy';                 // landing page iframe and static banners, all set in the add-on list
const LEGACY_ICO_BANNER = 'kelley-blue-book-instant-cash-offer';    // the same landing page, with banners set in a file

async function fetchJson(address) {
  const response = await fetch(address, { signal: AbortSignal.timeout(3000) });
  if (!response.ok) throw new Error(response.status);
  return response.json();
}

// '' when the page is there, otherwise what is wrong with it
async function checkPage(path) {
  try {
    const response = await fetch(path, { method: 'HEAD', signal: AbortSignal.timeout(3000) });
    if (response.status === 404) return 'The landing page ' + path + ' does not exist on this site.';
    const { pathname } = new URL(response.url);
    return response.redirected && pathname !== path ? 'The landing page redirects to ' + pathname + '.' : '';
  } catch {
    return '';
  }
}

// One set of settings per time the add-on is configured
const addOnSettings = entry => entry ? (entry.configurations || [entry]).map(({ fields }) => fields || {}) : [];

// Loads the files a list of add-on settings names: [{ name, settings }], settings null when the file could not be read
function loadIcoFiles(names) {
  return Promise.all([...new Set(names.filter(Boolean).map(String))].map(async name => ({
    name: name + '.json',
    settings: await fetchJson(ICO_FILES + encodeURIComponent(name) + '.json').catch(() => null)
  })));
}

// { status: 'unknown' } the add-on list could not be read
// { status: 'read', superComponent, legacy, others } superComponent and legacy are null when not turned on
async function loadSiteReport() {
  let addOns;
  try {
    addOns = await fetchJson(DDC_SERVICES);
  } catch {
    return { status: 'unknown' };
  }
  const component = addOns[SUPER_COMPONENT];
  const legacy = addOnSettings(addOns[LEGACY_ICO]);
  const legacyBanner = addOnSettings(addOns[LEGACY_ICO_BANNER]);
  const hasLegacy = legacy.length + legacyBanner.length > 0;

  const [componentFiles, componentPage, legacyFiles, legacyPage] = await Promise.all([
    loadIcoFiles(addOnSettings(component).map(({ id }) => id)),
    component ? checkPage(SUPER_COMPONENT_PAGE) : '',
    loadIcoFiles(legacyBanner.map(({ dealerId }) => dealerId)),
    hasLegacy ? checkPage(LEGACY_ICO_PAGE) : ''
  ]);
  return {
    status: 'read',
    superComponent: component ? { files: componentFiles.map(readSuperComponent), pageProblem: componentPage } : null,
    legacy: hasLegacy ? {
      installs: [...legacy.map(readLegacyIco), ...legacyFiles.map(file =>
        readLegacyIcoFile(file, legacyBanner.find(({ dealerId }) => dealerId + '.json' === file.name)))],
      pageProblem: legacyPage
    } : null,
    others: Object.keys(addOns)
      .filter(name => /^kbb-|^kelley-/.test(name) && ![SUPER_COMPONENT, LEGACY_ICO, LEGACY_ICO_BANNER].includes(name))
      .map(name => ({ name, keys: readAddOnKeys(addOnSettings(addOns[name])) }))
  };
}

// Loaded once per panel. The rescans while the page loads reuse it; the Rescan button loads it again.
let siteReportLoad = null;

const isOn = section => section.isEnabled === true || section.isEnabled === 'true';

function readSuperComponent({ name, settings }) {
  if (!settings) return { name, unreadable: true };
  const component = settings['super-component'] || {};
  const banner = settings['interactive-banner'] || {};
  const tia = settings.tia || {};
  return {
    name,
    ...readIcoId(field => component[field] || banner[field]),
    theme: component.theme || banner.theme || '',
    componentOn: isOn(component),
    bannerOn: isOn(banner),
    banners: readBanners(banner),
    tia: isOn(tia) ? { key: tia.externalApiKey || '', banners: readBanners(tia) } : null
  };
}

// The older install: a static banner on inventory pages unless excluded, never on the homepage.
// Exclusions are written excludeNew-srp, or excludeNew for SRP and VDP together.
function readLegacyIco(fields) {
  const on = name => fields[name] === true || fields[name] === 'true';
  const banner = (page, type) => {
    const excluded = ['New', 'Used'].filter(kind => on('exclude' + kind) || on('exclude' + kind + '-' + type));
    return { page, value: excluded.length === 2 ? '' : 'primary banner' + exclusionText(excluded) };
  };
  return {
    key: fields.dealerId || '', label: 'SVOC',
    bannerSets: [{ label: 'Static banners', banners: [{ page: 'Homepage', value: '' }, banner('SRP', 'srp'), banner('VDP', 'vdp')] }]
  };
}

// The older install with a file. KBB's script accepts two layouts: everything at the top level (interactive banners),
// or split into common, interactive, static-banner and tia.
function readLegacyIcoFile({ name, settings }, addOnFields = {}) {
  if (!settings) return { name, key: addOnFields.dealerId || '', label: 'SVOC', unreadable: true, bannerSets: [] };
  const split = settings.common;
  const main = split ? { ...settings.common, ...settings.interactive } : { ...settings, ...addOnFields };
  const tia = split && settings.tia;
  const excluded = ['New', 'Used'].filter(kind => main['exclude' + kind]);
  const bannerSets = [];
  if (!split || settings.interactive) bannerSets.push({ label: 'Interactive banners', banners: readBanners(main, excluded) });
  if (split && settings['static-banner']) bannerSets.push({ label: 'Static banners', banners: readBanners(settings['static-banner'], excluded) });
  if (tia) bannerSets.push({ label: 'TIA banners', banners: readBanners(tia, excluded) });
  return { name, ...readIcoId(field => main[field]), theme: main.theme || '', tiaKey: (tia && tia.externalApiKey) || '', bannerSets };
}

const exclusionText = excluded => excluded.length ? ' (not on ' + excluded.join(' or ') + ')' : '';

// Where the banners are: [{ page, value }], value '' where there are none
// alsoExcluded: New or Used, when they are excluded on both SRP and VDP
function readBanners({ renderedSections, excludePages }, alsoExcluded = []) {
  return [['Homepage', 'indexPage'], ['SRP', 'searchPage'], ['VDP', 'detailPage']].map(([page, field]) => {
    const places = [].concat((renderedSections || {})[field] || []);
    if (places.length === 0) return { page, value: '' };
    // Codetron writes e.g. INVENTORY_LISTING_DEFAULT_AUTO_NEW and ..._NEW_LEGACY_GRID, which both mean New
    const excluded = new Set([
      ...(field === 'indexPage' ? [] : alsoExcluded),
      ...[].concat((excludePages || {})[field] || []).map(type => /NEW/i.test(type) ? 'New' : /USED/i.test(type) ? 'Used' : type)
    ]);
    return { page, value: places.join(', ').replace(/-/g, ' ') + exclusionText([...excluded]) };
  });
}

// The IDs and keys in an add-on's settings, whatever the add-on calls them (TIA: externalApiKey)
function readAddOnKeys(settings) {
  return settings.flatMap(fields => Object.entries(fields)
    .filter(([name, value]) => /id$|key$/i.test(name) && value && typeof value !== 'object')
    .map(([name, value]) => ({ name, value: String(value) })));
}

// Every ID and key in the report, for the automatic copy
function siteReportKeys({ superComponent, legacy, others = [] }) {
  return [
    ...(superComponent ? superComponent.files.flatMap(({ key, tia }) => [key, tia && tia.key]) : []),
    ...(legacy ? legacy.installs.flatMap(({ key, tiaKey }) => [key, tiaKey]) : []),
    ...others.flatMap(({ keys }) => keys.map(({ value }) => value))
  ].filter(Boolean);
}

const NO_KEY_WARNING = 'KBB product found, but its key could not be read from the iframe address.';

async function runScan() {
  const results = {
    provider: '',
    possibleProviders: [],
    proven: false,    // one provider's own files are on the page; otherwise the answer is a guess
    conflict: false,  // more than one provider's own files are on the page
    specialDealers: [],
    webPlatform: '',
    oemEnabled: false,
    oems: [],         // [{ status, id, guesses, brands }], see readOemId and guessOemId. guesses is null when not looked for
    kbbProducts: [],
    siteReport: null,  // Dealer.com only, see loadSiteReport
    copyFailed: false,
    guessNotCopied: false  // auto-copy is on, but the provider is only a guess
  };

  // Capture page source on every scan, so Rescan reads the page as it is now — with and without scripts
  const docbody = document.documentElement.outerHTML;
  const docBodyNoScripts = document.body.innerHTML.replace(
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ''
  );

  // Ford Direct sites require searching with scripts included
  const isFordDirect = docBodyNoScripts.match(/FordDirect/gi) !== null;
  const searchBody = isFordDirect ? document.body.innerHTML : docBodyNoScripts;

  // Cycle through providers — highest match count wins
  let highScore = 0;
  for (const [name, patterns] of patternsByProvider) {
    const matches = searchBody.match(new RegExp(patterns.join('|'), 'gi'));
    if (matches) {
      results.possibleProviders.push({ name, count: matches.length });
      if (matches.length > highScore) {
        results.provider = name;
        highScore = matches.length;
      }
    }
  }

  // Sort possible providers by count descending
  results.possibleProviders.sort((a, b) => b.count - a.count);

  // Proof decides when exactly one provider has it. Otherwise the answer is a best guess.
  const proven = findProof();
  if (proven.length > 0) {
    results.provider = proven[0].name;
    results.possibleProviders = proven.length > 1 ? proven : [];
  }
  results.proven = proven.length === 1;
  results.conflict = proven.length > 1;

  // Special dealer check
  results.specialDealers = findDealerGroups(results.provider, docBodyNoScripts);

  // Platform fallback
  if (!results.provider) {
    for (const [pattern, name] of plat) {
      if (docbody.match(new RegExp(pattern, 'gi'))) {
        results.webPlatform = name;
      }
    }
  }

  // OEM detection
  const { oemidcheck, oemguess } = await new Promise(resolve =>
    chrome.storage.sync.get(['oemidcheck', 'oemguess'], resolve)
  );
  results.oemEnabled = !!oemidcheck;
  if (oemidcheck) {
    // Brands with the same outcome share one row. A store has one code on some providers, whichever brands it sells.
    const groups = new Map();
    for (const brand of findOemBrands()) {
      const { status, id = '' } = readOemId(brand, results.provider, docbody);
      // A guess only where there is no rule. Where there is one, its answer stands, even "not detected".
      const noRule = status === 'noRules' || status === 'noProvider';
      const guesses = oemguess && noRule ? guessOemId(brand, docbody) : null;
      const key = status + id + JSON.stringify(guesses);
      if (!groups.has(key)) groups.set(key, { status, id, guesses, brands: [] });
      groups.get(key).brands.push(brand.name);
    }
    results.oems = [...groups.values()];
  }

  // KBB product detection — iframes
  const iframes = document.getElementsByTagName('iframe');
  for (const el of iframes) {
    const src = el.getAttribute('src');
    if (!src) continue;
    const isVisible = !el.parentElement.classList.contains('hidden');

    if (src.match('//www.kbb.com/instant-cash-offer')) {
      if (isVisible) {
        const svocMatch = src.toUpperCase().match('W/(.*)/43A');
        const key = svocMatch ? svocMatch[1] : readParam(src, 'groupid');
        const type = svocMatch ? 'ICO (iframe) — SVOC' : 'ICO (iframe) — Group ID';
        const warning = !key ? NO_KEY_WARNING
          : el.getAttribute('loading') ? 'Lazy loading detected on this iframe.' : null;
        results.kbbProducts.push({ type, key, warning });
        break;
      }
    } else if (src.match('//ldti.syndication.kbb.com')) {
      if (isVisible) {
        const key = readLeadDriverKey(src);
        results.kbbProducts.push({ type: 'Lead Driver (iframe)', key, warning: key ? null : NO_KEY_WARNING });
        break;
      }
    } else if (paPatterns.some(p => src.match(p))) {
      if (isVisible) {
        const key = readParam(src, 'apikey');
        results.kbbProducts.push({ type: 'Price Advisor (iframe)', key, warning: key ? null : NO_KEY_WARNING });
        break;
      }
    }
  }

  // KBB product detection — web components
  const icoElements = document.getElementsByTagName('interactive-banner-hydrator');
  if (icoElements.length > 0) {
    const { key, label } = readIcoId(name => icoElements[0].getAttribute(name));
    const type = 'ICO (web component) — ' + label;
    // Only add if key differs from any iframe ICO already captured (duplicate install)
    const alreadyCaptured = results.kbbProducts.some(p => p.key === key);
    results.kbbProducts.push({ type, key, warning: alreadyCaptured ? 'Also detected as iframe install — may be a duplicate.' : null });
  }
	
	
	// ICO super-component — unified ICO/TIA install method.
// Matched on tag name only; the #icoSuperComponentContent wrapper is
// provider-controlled and not reliable as an anchor.
const icoSuperElements = document.getElementsByTagName('ico-funnel-component-hydrator');
if (icoSuperElements.length > 0) {
  const { key, label } = readIcoId(name => icoSuperElements[0].getAttribute(name));
  // A super-component install should be the only install on the page,
  // so any prior detection at all is a misconfiguration — not just a key collision.
  const hasOtherInstall = results.kbbProducts.length > 0;
  results.kbbProducts.push({
    type: 'ICO (super-component) — ' + label,
    key,
    warning: hasOtherInstall ? 'Another ICO install was also detected. Super-component should be the only install on the page.' : null
  });
}
	
	

  const tiaElement = document.getElementById('kbb-leaddriver-search');
  if (tiaElement !== null) {
    const key = tiaElement.getAttribute('data-key');
    const alreadyCaptured = results.kbbProducts.some(p => p.key === key);
    results.kbbProducts.push({ type: 'TIA (web component)', key, warning: alreadyCaptured ? 'Also detected as iframe install — may be a duplicate.' : null });
  }

  if (results.provider === 'DEALER.COM') {
    siteReportLoad = siteReportLoad || loadSiteReport();
    results.siteReport = await siteReportLoad;
  }

  // Auto-copy to clipboard if enabled, in order: OEM ID → provider → KBB product keys
  const { copycheck } = await new Promise(resolve =>
    chrome.storage.sync.get('copycheck', resolve)
  );
  if (copycheck) {
    results.guessNotCopied = !!results.provider && !results.proven;
    // Chrome refuses to copy on http pages, or when the page isn't focused. The results still have to show.
    try {
      const values = [...results.oems.map(oem => oem.id), results.proven ? results.provider : '', ...results.kbbProducts.map(p => p.key),
        ...(results.siteReport ? siteReportKeys(results.siteReport) : [])];
      for (const value of values) {
        if (value && !copiedValues.has(value)) {
          await navigator.clipboard.writeText(value);
          copiedValues.add(value);
        }
      }
    } catch {
      results.copyFailed = true;
    }
  }

  return results;
}

// ─── RUN ─────────────────────────────────────────────────────────────────────

const LOAD_LIMIT = 5000;   // how long a slow ad or tracker can hold up the scan once the page's HTML is in
const WATCH_TIME = 10000;  // how long after the page has loaded KBB products may still appear

// Resolves when the page has fully loaded, or LOAD_LIMIT after its HTML was read
function pageReady() {
  return new Promise(resolve => {
    if (document.readyState === 'complete') return resolve();
    window.addEventListener('load', () => resolve(), { once: true });
    const startLimit = () => setTimeout(resolve, LOAD_LIMIT);
    if (document.readyState === 'interactive') startLimit();
    else document.addEventListener('DOMContentLoaded', startLimit, { once: true });
  });
}

// The panel this run opened is still the one on the page (false once the icon has been clicked again)
const isCurrentRun = () => document.getElementById(PANEL_ID) === panel;

// The KBB elements on the page and their IDs, as text, to tell when one is added or gets its ID
function kbbSnapshot() {
  const found = document.querySelectorAll(
    'iframe[src*="kbb.com"], interactive-banner-hydrator, ico-funnel-component-hydrator, #kbb-leaddriver-search'
  );
  const attributes = ['src', 'dealer-id', 'cobranding-group-id', 'group-id', 'data-key'];
  return [...found].map(el => el.tagName + attributes.map(name => el.getAttribute(name)).join('|')).join('\n');
}

// Keeps the timer on the toolbar icon running until the results are shown (see background.js)
const waiting = chrome.runtime.connect({ name: 'pf-waiting' });

if (document.readyState !== 'complete') {
  const scanningText = document.getElementById('pf-scanning-text');
  scanningText.textContent = 'Waiting for page to load...';
  await pageReady();

  // The page replaced its content while loading and took the panel with it
  if (!document.getElementById(PANEL_ID)) document.body.append(panel, tab);
  // Clicked again while waiting: the newer run has its own panel and does the scan
  if (!isCurrentRun()) return;

  scanningText.textContent = 'Scanning page...';
}

// KBB's scripts add their products after the page has loaded (the super-component only starts then),
// so keep checking for a while and rescan when something changes
const loadedAt = () => performance.getEntriesByType('navigation')[0]?.loadEventStart || performance.now();
const stillWatching = () => document.readyState !== 'complete' || performance.now() - loadedAt() < WATCH_TIME;

watchingKbb = stillWatching();
let scannedWhileLoading = document.readyState !== 'complete';
let lastSnapshot = kbbSnapshot();
try {
  await scanAndRender();
} finally {
  // Stops the timer on the toolbar icon, once the panel has really been drawn
  requestAnimationFrame(() => waiting.disconnect());
}

while (watchingKbb) {
  await new Promise(resolve => setTimeout(resolve, 500));
  if (!isCurrentRun()) return;

  const finishedLoading = scannedWhileLoading && document.readyState === 'complete';
  const snapshot = kbbSnapshot();
  watchingKbb = stillWatching();
  if (finishedLoading || snapshot !== lastSnapshot) {
    scannedWhileLoading = document.readyState !== 'complete';
    lastSnapshot = snapshot;
    await scanAndRender();
  }
}
const noKbb = document.getElementById('pf-no-kbb');
if (noKbb) noKbb.textContent = 'No KBB products found';

})();
