# Provider Finder — Project Context

## What It Is
A Chrome extension (Manifest V3) used internally by the KBB Digital Services implementation team at Cox Automotive. It scans automotive dealer websites and returns:
- The website platform/provider (e.g. Dealer.com, Dealer Inspire, Dealer On)
- The OEM-assigned dealer ID for supported OEM/provider combinations
- Whether the site belongs to a designated special dealer group
- Any KBB products installed on the page (ICO, TIA, Lead Driver, Price Advisor) and their associated keys

Results appear in a slide-in panel on the right side of the page. Detected values can be copied to clipboard individually via buttons in the panel, or automatically on scan if the "Copy to clipboard" setting is enabled.

---

## Publisher
**SchneiderTech LLC** — Eric Schneider, President  
Internal tool, not publicly distributed. Team size is approximately 6 users.

---

## Current Version
**v0.0.2.02** — uploaded to the Chrome Web Store December 28, 2026; tested by Eric, and the team email has gone out.

---

## How We Work
- The GitHub repo `SchneiderTechLLC/provider-finder`, branch `main`, is the only source. No copies of the code or this file are kept anywhere else.
- Before code work, Eric gives his git status, and his local copy must match `origin/main`. All changes go through git; his local folder is for reading only.
- One logical change per commit, pushed to `main`. Tell Eric the hash and what changed; he runs `git pull` and reloads the extension.
- Never force-push or rewrite pushed commits. Never delete or rename files without Eric's OK.
- Update this file whenever how something works changes.
- Between uploads, `version_name` in `manifest.json` labels the build: the next version plus a count, like `0.0.2.3 dev 1`. Raise the count with every push that changes the extension; a push that only changes this file doesn't count. `version` stays at the uploaded number.
- At upload, set `version` to the new number and delete the `version_name` line, or the team sees the dev label. The first change after the upload brings it back with the next number and `dev 1`.
- Upload zip: leave out `.git`, `.gitignore` and `CONTEXT.md`. List the zip's contents before uploading: the 0.0.2.01 and 0.0.2.02 zips included `CONTEXT.md` by mistake.
- Test on public dealer pages by reading only. Don't accept cookie banners or get around site checks.

---

## File Structure
```
content.js       — Main script. Injected into the active tab on trigger. Contains all
                   detection logic (provider, OEM, special dealer, KBB products) and
                   the full panel UI (HTML, CSS, behavior). Wrapped in an async IIFE
                   to prevent re-injection scope conflicts.

background.js    — Service worker. Handles install defaults, icon click, and context
                   menu click. Both triggers execute content.js.

manifest.json    — Manifest V3. Permissions: storage, activeTab, scripting,
                   contextMenus. No options_page. Keyboard shortcut: Ctrl+Shift+F.

changelog.html   — Version history in HTML ul/li format.
```

---

## Architecture Decisions

**Single script** — Provider detection and KBB product detection were previously split across `content.js` (provider/OEM) and `eventPage.js` (KBB products). These are now unified in `content.js`. `eventPage.js` has been deleted.

**IIFE wrap** — The entire `content.js` is wrapped in `(async () => { ... })()` so that `const`/`let` declarations don't persist in the page's JS environment between runs, allowing the extension to be triggered multiple times without a page refresh.

**Panel UI** — Results are displayed in a slide-in panel injected into the page DOM, replacing the old `alert()` based output. The panel has three sections: Website Provider, OEM ID, KBB Products. Clicking outside collapses it to a tab handle on the right edge. The X button dismisses it completely. A gear icon opens an inline settings view that slides up from the bottom of the panel.

**Panel styles** — `#pf-panel *` resets everything a page could pass on (spacing, color, font). Every other rule must start with `#pf-panel`, or that reset cancels it.

**Settings in panel** — The standalone options page (`options.html`, `options.js`) has been removed. Settings (copy to clipboard, special dealer alerts, OEM ID detection, OEM ID best guess) now live inside the panel's gear settings view. Storage is still `chrome.storage.sync` so settings persist across updates, restarts, and cache clears. The version is shown below the settings: `version_name` when there is one, else `version`.

**Panel first, then scan** — `background.js` injects with `injectImmediately`, because Chrome otherwise holds the script until the page has loaded and the click looks ignored. `content.js` shows the panel with "Waiting for page to load...", then scans once the page has fully loaded, or 5 seconds after its HTML was read if something slow is holding the load up (`LOAD_LIMIT`). A second click while waiting takes over from the first. The script starts with `void`: Chrome holds back the page's load event until an early-injected script's promise resolves, and this script waits for that event, so returning the promise would lock both up.

**Toolbar timer** — Chrome draws nothing on a page that is blank behind a slow stylesheet or script, so the panel is invisible there too. `background.js` therefore draws a moving timer on the icon at the click. `content.js` holds a connection (`pf-waiting`) open until the results are drawn; when it closes, or the tab leaves the page, the normal icon returns. A "!" badge means the script could not be injected: the site hasn't answered yet, or Chrome doesn't allow scanning that page. Known limit: a click while moving from one site to another scans the old page until the new one arrives.

**Automatic rescan** — KBB's scripts add their products after the load event (the super-component loader only starts then). For 10 seconds after the page has loaded (`WATCH_TIME`), the KBB elements and their IDs are checked twice a second, and a change triggers a rescan. A scan that ran before the page finished is repeated when it does. Automatic rescans copy only values that were not copied yet; the Rescan button copies everything again.

**Page source is captured per scan** — inside `runScan`, so Rescan sees the current page. Rescan empties the panel's results first: the panel is part of the page, and old results would be counted as page text.

**Storage calls** — `content.js` reads settings in three places: all four (`copycheck`, `dealeralerts`, `oemidcheck`, `oemguess`) once for the panel's toggles, then `oemidcheck` with `oemguess`, and `copycheck`, on every scan, so a Rescan uses the current settings.

**Clipboard ordering** — When auto-copy is enabled, values are written to the clipboard sequentially using `await` to guarantee order: OEM ID → provider name → KBB product keys (deduplicated). A provider that is only a best guess is not auto-copied; a note says so. Manual copy buttons in the panel work regardless of the auto-copy setting. Chrome blocks copying on http pages; auto-copy then shows a note and the results still appear, but the Copy buttons do nothing (see Known Gaps).

**Provider detection** — Two steps, both in `runScan`.
1. **Proof** (`providerProofs`, `findProof`): stylesheets, scripts or images that only one provider's own sites load, matched by file server or by folder on the dealer's own address. If exactly one provider has proof, it is the answer and mentions are ignored. If two do, the one with more files is shown as "Not Sure".
2. **Mentions** (`providerlist`): used only without proof, and always shown as "Not Sure". Counts matches in the page source with scripts stripped (Next.js image addresses are unwrapped only for proof); all of a provider's identifiers make one score (`patternsByProvider`). Ford Direct sites are searched with scripts included.

Adding a proof: open at least two of the provider's sites and one that isn't theirs. Use files the site is built from, never a link, a credit line or a plug-in. Known traps: Dealer.com's analytics script runs on other providers' sites (seen on Carbase and oADD), "Powered by" often names a cookie or marketing tool, and the dealer's name can contain an identifier (Audi Dominion).

Sites checked, December 2026: Dealer.com — surpriseford, camelbackford, audinorthscottsdale, audichandler · Dealer Inspire — supershonda, delillo, orielly, mhford · DealerOn — atchinson.net, bellroadtoyota · Dealer E Process — sanpedrocdjr, downeyhyundai · Team Velocity — moonhonda, paragonhonda, claremonttoyota, courtesyacura · Jazel — galpinastonmartin, galpinhonda, autocitycredit · Dealer Alchemist (formerly Dealer Venom) — findlaytoyota, beavertoyotastaugustine · oADD — audidominion, audiontario · Overfuel — steponeautomotive, fishersimports. One site only, confirm with a second: Fox Dealer — glendaleinfiniti.

Second list, from Eric's vendor sheet: All Auto Network — millermotorcars, ferrarilasvegas · ASN — sierrafowler, reddingcarandtruckcenter · Auto Fusion — fordproelitelv, eltoroautos · AutoRevo — creativebespoke, 66autosales · Commercial Web Services — northamericantrailer, mertensequipment · Dealer Car Search — phoenixusedauto, uparkwesellaz · DealerCenter — adlauto, clarksfamilyautosales, mesamotors · Dealer Spike — adrenalinmotorsportsaz, outlawmotorsports · DealerSync — automartchandler, thecarlots · Digisphere — sarasotacarsales, platinumcollectionpb · DX1 — maddiesny, tomwoodpowersports · Get My Auto — sunsetcar.net, driveuniqueauto · Inventrue — luxuryrvsofarizona, bolandrvs · Motive — lexussantamonica, bobsighthonda · NabThat — mossyvolkswagen, newcenturyhonda · Remora — bozardford, annapolisnissan · Steering Innovation — andersonautogroup, andersonoflincoln (same group) · VehiclesNetwork — midwayautogroup.net, carshoustontx · SpaceAuto — mwmotor, svgmotors, pattersoncars · Carbase — beadleautogroup, scholtesauto. Digisphere and Get My Auto rest on the name of their image storage, which doesn't say whose it is; if they stop being confirmed, look there first.

Seen on one site, not added until a second is checked: AutoManager `automanagerprodcdn.azureedge.net` (metroautosales.net) · DealerWebsites `themes.dealercdn.com`, `cdn.dealerwebsites.com` (kingautollc.co) · DRIVERSEAT images at `res.cloudinary.com/driverseat` (wayscarffford) · Pixel Motion `/wp-content/themes/pm-flex-theme`, `/wp-content/plugins/pm-motors-plugin` (powersportsofmodesto) · Dealer Masters `media.dealermasters.com` (hondaoflosangeles) · Sokal `d2v1gjawtegg5z.cloudfront.net` (speakindeacon; its tag `dd.gosokal.com` may be advertising only).

No file of their own, so they stay a best guess: Think Cre8tive (plain WordPress themes, only a credit line) · CarCasm (its two sites share no file) · Automatrix (carvix).

**Special dealer groups** (`dealerGroups`, `findDealerGroups`) — A group matches on the site's own address, the address of a site it links to, or the page title. Page text counts only for a full company name (Fox Motors Group) or a group's own folder (Victory), because short names turn up in reviews, bios and street names. `dealerCom` groups have instructions for Dealer.com installs only, so the check runs after the provider is known. Stores that carry no sign of their group can't be caught: sarchioneford.com (Ken Ganley) has none. The alert is drawn only when a provider was found (see Known Gaps).

AMSI stores never name the group, but all load files from `web-assets.net`, the server of its ad agency ("aag" in the file names). Checked December 2026: audinaples, naplesacura, lexusofmelbourne, toyotaofdenton (Dealer E Process) and ftmyersjaguar (Dealer Inspire) have it; sanpedrocdjr and downeyhyundai, not AMSI, don't.

**OEM detection** — `oemBrands` holds every brand in Codetron's OEM list (`OEM_OPTIONS`). `findOemBrands` takes the brands named in the site's domain; if there are none, the brands named in the page title. The rest of the address is ignored, because a used-car search page names other brands. Names that are also part of towns or ordinary words (`confirm`) count in the domain only when the title names the brand too. `readOemId` then looks up each brand's rule for the provider in `OEMArray`; brands without an `ids` row show "no OEM ID lookup yet". Brands with the same outcome share a row, because some providers publish one code for the whole store. `DOMSearch` rules read a meta tag. `NA` means the provider does not use OEM IDs. Each brand's `format` comes from the full account list (29,716 IDs, December 2026; the list itself is company data and stays out of this repo). When a rule's field appears more than once, the value in the brand's format is used. Dealer.com keeps the ID in a field named after the brand. The Dealer.com and DealerOn rules added in December 2026 were each matched to the account list at two stores, except Chevrolet, Buick and GMC on Dealer.com, which rest on fredbeanschevrolet and fredbeanscadillac together.

**OEM ID best guess (experimental)** — `guessOemId`, behind the `oemguess` setting (off by default, needs `oemidcheck`). Runs only where a brand has no rule for the provider; where there is a rule, its answer stands even when it is "not detected". Looks in `oemIdFields` and in fields named after the brand, and keeps only values in the brand's `format`. Format alone is not enough: `dealerId` is the website provider's own number and can look exactly like an OEM ID (mercedesbenzofakron, 24938). Tested on 12 stores with known IDs in December 2026: 11 had the right ID in one of these fields. Guesses are never auto-copied. The panel names the field a guess came from, because a confirmed guess is how a new rule starts.

**KBB product detection** — Scans iframes and web components. Only one iframed product is expected per page, so the iframe loop `break`s on first match. ICO web component (`interactive-banner-hydrator`) uses `dealer-id`, `cobranding-group-id` or `group-id` (first one present, read by `readIcoId`). Duplicate keys between iframe and web component installs are detected and flagged as warnings; clipboard writes deduplicate them.

**ICO super-component** — A newer install method that delivers ICO and Trade-In Advisor from the same code. Only ICO is detected; TIA via super-component is not functioning as expected and is intentionally out of scope. Detection matches on the tag name `ico-funnel-component-hydrator` alone. The `#icoSuperComponentContent` wrapper from the published selector is deliberately **not** used as an anchor — it is provider-controlled and would silently fail if renamed or if the component were placed elsewhere. The ID is read by `readIcoId`, the same as the web component. `theme` and `offer-code` on the element are ignored; on Dealer.com the site report gives the theme.

**Dealer.com site report** — `loadSiteReport`. Every Dealer.com site lists its add-ons at `/api/ipp/config/services`, readable from any of its pages, so the report covers the whole site even when nothing is on the page scanned. It says what is turned on, not that it is working. The page's raw HTML holds no sign of these installs.

- `kbb-product-integration` = SuperComponent. Names a settings file at `webfiles.ico.app.coxautoinc.com/ddcconfig/{id}.json` (public; the site loads it itself), in the same shape as the JSON Codetron generates. The ID and theme come from inside the file, never from its name. Landing page: `/kbb/super-component.htm`.
- `kbb-instant-cash-offer-legacy` = older ICO (`instant-cash-offer.js`): landing page iframe, plus a static banner on SRP and VDP unless excluded. No file; `dealerId` and the exclusions are in the list itself. Landing page: `/kbb/instant-cash-offer.htm`.
- `kelley-blue-book-instant-cash-offer` = older ICO with interactive banners (`interactive-banner.js`), same landing page. Its file is `ddcconfig/{dealerId}.json`, in one of two layouts: flat, or split into `common`, `interactive`, `static-banner` and `tia`. Often on together with the one above.
- Any other `kbb-` add-on is listed with its IDs and keys (`kbb-trade-in-advisor` has `externalApiKey`).

In the files, `renderedSections` says where banners are: `indexPage` = homepage, `searchPage` = SRP, `detailPage` = VDP; `excludePages` lists New or Used exceptions. A file that does not exist answers 403. Checked December 2026: capitolchevrolet (SuperComponent), heritagemazdatowson (legacy), fredbeanschevrolet (both legacy add-ons), surpriseford (legacy, landing page redirects to /trade.htm), audichandler (TIA). The split layout and group IDs come from KBB's script and Codetron, not from a live site.

**Super-component exclusivity check** — A super-component install should be the *only* KBB install on a page. Its warning therefore uses a presence check (`results.kbbProducts.length > 0`) rather than the key-based `alreadyCaptured` pattern used by the two blocks above it. The invariant being enforced is "nothing else should be here," not "the same key appeared twice" — a key-based check would stay silent when a stale iframe install carries a *different* SVOC, which is the misconfiguration most worth catching. This deviation from the surrounding pattern is deliberate and should not be "corrected" for consistency.

**Super-component block ordering** — The super-component block runs after the `interactive-banner-hydrator` block and before the TIA check. If both an ICO web component and a super-component are somehow present, the warning lands on the super-component row, which is correct: the super-component is the newer install and the one to keep.

---

## Coding Conventions
- **camelCase** throughout
- **`const`/`let`** — no `var`
- **`for...of`** loops — no `while` with manual index counters
- **Comments** — concise but descriptive, explain the "why" where not obvious
- **Discuss before building** — scope is confirmed before code is written
- **Name deviations explicitly** — when a new block breaks from an established local pattern, the reason is stated in a comment and in conversation, not left to be discovered
- `providerEntry` = a row from `OEMArray` matching the detected website provider (not OEM-related despite the name — the OEM and the website provider are separate concepts)

---

## Known Gaps / Future Work (prioritized)
1. **Possible providers collapsible** — match counts list currently always visible; should collapse by default
2. **OEM pattern suggestion engine** — partly done: the OEM ID best guess setting finds likely IDs and names their fields. Not built: suggested regex patterns. Original idea: when a known OEM + unknown provider combination is encountered, run a heuristic scan for common OEM ID key names (`dealerID`, `dealer_code`, `oem_code`, etc.) and surface candidate regex patterns in a dev-facing sub-panel for the user to review and optionally hardcode
3. **Provider confidence indicator** — partly done: results are marked Confirmed or Not Sure. Not built: a visual High/Medium/Low label based on spread between top match count and runner-up
4. **Scan history** — store last N scans (URL + timestamp + results) in `chrome.storage.local`
5. **Tab-aware rescanning** — detect URL changes and prompt rescan to prevent stale results
6. **Export / copy all** — single button to copy a formatted summary to clipboard
7. **OEM ID array expansion** — several provider/OEM combinations are missing entries; the pattern suggestion engine (item 2) is intended to help fill these gaps organically
8. **Keyboard shortcut to toggle panel** — show/hide without triggering a rescan
9. **Super-component group ID** — supported, but no group-scoped super-component install has been observed. Confirm the attribute name when one appears.
10. **Super-component `offer-code`** — present on the element (`offer-code="w"`), currently unused. No identified use case yet.
11. **`theme` as an OEM cross-check** — the super-component carries `theme` (e.g. `"honda"`), which overlaps with what OEM detection already infers from title/URL. Potential validation signal or fallback when title/URL detection misses. Not scoped.
12. **Multi-product pages** — the iframe loop's `break` and the "one install per page" assumption hold today. If a page can ever legitimately carry two iframed products, the loop needs `continue` instead, which changes existing detection behavior and is a deliberate decision, not a cleanup.
13. **Proof for more providers** — the rest can still only be a best guess. Fox Dealer needs a second site; the ones seen on one site are listed under Provider detection.
14. **Copy buttons on http sites** — they do nothing, because Chrome blocks copying there. Decided: no fix.
15. **Dealer alert without a provider** — a site in a special group gets no alert when no provider is found. Whether to change this is not decided.
16. **SuperComponent cases not seen live** — no install with a group ID, an OEM theme or New/Used exceptions has been seen on a live site yet.

---

## Product Detection Reference (current)
```
Iframe installs (one per page, loop breaks on first match):
  ICO            — //www.kbb.com/instant-cash-offer   → SVOC from W/(.*)/43A, else groupid
  Lead Driver    — //ldti.syndication.kbb.com          → profileid, plus &did= when present (some OEMs have none)
  Price Advisor  — syndication.kbb.com/priceadvisor|newcar|usedcar → apikey

Web component installs:
  ICO            — <interactive-banner-hydrator>       → dealer-id || cobranding-group-id || group-id
  ICO super-comp — <ico-funnel-component-hydrator>     → dealer-id || cobranding-group-id || group-id
  TIA            — #kbb-leaddriver-search              → data-key
```

---

## OEM Array Index Reference
```
0 — Honda
1 — Acura
2 — Audi
3 — Stellantis (CDJR)
4 — Stellantis (Alfa Romeo)
5 — Genesis
6 — Toyota
7 — Lexus
8 — Ford
9 — Hyundai
10 — GM (Chevrolet, Buick, GMC, Cadillac)
11 — Mazda
12 — Kia
13 — Volkswagen
14 — Nissan
15 — Subaru
16 — BMW
```

---

## Special Notes
- The version in `manifest.json` changes only when Eric is ready to upload to the Chrome Web Store. Until then, changes are listed in the changelog under "Next release"; at upload, that heading and the manifest both get the next version number. Write the manifest version without leading zeros (`0.0.2.2`, not `0.0.2.02`): Chrome reads both as the same version but shows a warning for the zero. The next upload has to be higher, so `0.0.2.3` or up.
- `dealeralerts` setting shows or hides special dealer alerts, on by default. It replaces `dealercheck`, which was stored as off for everyone but never read; a new name gives everyone the new default. The scan always looks for groups; the panel class `pf-dealer-off` hides the alert, so switching needs no rescan.
- The `8675-309` error code in OEM alerts is intentional and internal — a legacy reference that has been kept. Leave it exactly as it is.
- Decided: the loose provider identifiers stay (`dominion`, `driverseat`, `dealeractive`, `dealerdirect`, `dealermedia`, `idweb`, `tvm-`).
- Decided: Sincro, eCarList, Digigo and Search Optics are off the provider list, because their owners' platforms replaced them. Fusion Zone was bought by DealerOn too, but stays until it's known that no sites are left on it. 321 Ignition (now Overfuel) stays for now too.
- Decided: no TIA key lookup in the flat (single-level) legacy ICO file.

---

## Session Log

### Session — ICO super-component detection
- Added detection for the ICO super-component install method (`ico-funnel-component-hydrator`), tested and confirmed working on a live page.
- Scoped to ICO only; TIA via super-component excluded because it is not functioning as expected.
- Decided to match on tag name rather than the `#icoSuperComponentContent > ico-funnel-component-hydrator` selector, to avoid coupling detection to a provider-controlled wrapper.
- Captured `dealer-id` only. `theme` explicitly excluded from both the panel and the clipboard — it is not a key.
- Chose a presence-based exclusivity warning over the existing key-based duplicate check; rationale recorded in Architecture Decisions.
- Changelog entry added under 0.0.2.01: `<li>Added detection for the ICO super-component install method.</li>`
