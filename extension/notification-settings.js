const notifications = document.querySelector('#notifications');
const status = document.querySelector('#status');

async function loadSetting() {
  const { notification = false } = await chrome.storage.local.get('notification');
  notifications.checked = notification;
  notifications.disabled = false;
}

function showError() {
  status.textContent = 'Could not load or save the notification setting. Reopen this menu to retry.';
  status.hidden = false;
}

notifications.addEventListener('change', async () => {
  notifications.disabled = true;
  status.hidden = true;
  try {
    await chrome.storage.local.set({ notification: notifications.checked });
    notifications.disabled = false;
  } catch {
    showError();
    await loadSetting().catch(showError);
  }
});

loadSetting().catch(showError);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.notification) {
    notifications.checked = changes.notification.newValue ?? false;
  }
});
