# Proper

A small Chrome Manifest V3 extension that hides Shorts shelves, cards, and navigation links, and redirects Shorts pages to the YouTube homepage. Enabled by default. The popup switch updates all open YouTube tabs and saves your preference locally.

## Install in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the folder containing `manifest.json` (`proper` if cloned from GitHub).
4. Refresh any YouTube tabs that were already open.
5. Pin **Proper** from Chrome’s extensions menu to easily access the switch.

No build or dependencies required. After editing files, click Reload on the extension’s card and refresh YouTube.

## What it does

- Hides known Shorts shelves, cards, and sidebar links, including content loaded while scrolling.
- Redirects `/shorts` and `/shorts/...` routes to the homepage, including navigation inside YouTube.
- Restores hidden content when switched off, without a page reload. A previously redirected page is not reopened.
- Runs only on the main YouTube website and its mobile website. Does not affect the YouTube app, embedded players, or other browsers.

Only the `storage` permission is requested, to remember the switch. No analytics, external requests, or data collection. YouTube layout changes may require selector updates. Redirects happen in the page, so a direct Shorts page can briefly begin loading before redirecting. This is a browsing preference tool, not a tamper-resistant parental control.

## Verification

Run `node --test tests/*.test.cjs` for routing and preference checks.

Manual Chrome checks: homepage and sidebar; search results; subscriptions; channel Shorts tab; scrolling to load more cards; direct Shorts URL; in-site navigation; browser back/forward; toggle off/on across two tabs; persistence after restarting Chrome; normal videos and playlists remaining visible.

Chrome reference: https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts
