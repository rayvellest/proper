const toggle = document.querySelector('#enabled');
const status = document.querySelector('#status');
const error = document.querySelector('#error');
function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? 'Hidden, so you can focus.' : 'Shorts are back on the menu.';
}
chrome.storage.local.get({ enabled: true }).then(({ enabled }) => {
  render(enabled !== false);
  toggle.disabled = false;
}).catch(() => {
  status.textContent = 'Unable to load your setting.';
  error.textContent = 'Close and reopen the extension to try again.';
  error.hidden = false;
});
toggle.addEventListener('change', async () => {
  const enabled = toggle.checked;
  toggle.disabled = true;
  error.hidden = true;
  try {
    await chrome.storage.local.set({ enabled });
    render(enabled);
  } catch {
    render(!enabled);
    error.textContent = 'Could not save. Please try again.';
    error.hidden = false;
  } finally {
    toggle.disabled = false;
  }
});
