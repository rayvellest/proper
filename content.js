(() => {
  const attribute = 'data-better-youtube-no-shorts';
  let enabled = false;
  let revision = 0;

  function redirectShorts() {
    if (enabled && /^\/shorts(?:\/|$)/i.test(location.pathname)) {
      location.replace(`${location.origin}/`);
    }
  }

  function apply(value) {
    enabled = value !== false;
    document.documentElement?.toggleAttribute(attribute, enabled);
    redirectShorts();
  }

  // Register before reading storage so a simultaneous popup change cannot be lost.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.enabled) {
      revision += 1;
      apply(changes.enabled.newValue);
    }
  });
  const initialRevision = revision;
  chrome.storage.local.get({ enabled: true }).then(({ enabled: value }) => {
    if (revision === initialRevision) apply(value);
  }).catch(() => apply(true));

  document.addEventListener('DOMContentLoaded', () => {
    document.documentElement.toggleAttribute(attribute, enabled);
  }, { once: true });
  document.addEventListener('yt-navigate-start', redirectShorts);
  document.addEventListener('yt-navigate-finish', redirectShorts);
  window.addEventListener('popstate', redirectShorts);
  // Also covers history changes without YouTube's custom navigation events.
  setInterval(redirectShorts, 500);

  document.addEventListener('click', (event) => {
    if (!enabled || !(event.target instanceof Element)) return;
    const anchor = event.target.closest('a[href]');
    if (!anchor) return;
    const target = new URL(anchor.href, location.href);
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(target.hostname)
        && /^\/shorts(?:\/|$)/i.test(target.pathname)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      location.assign(`${location.origin}/`);
    }
  }, true);
})();
