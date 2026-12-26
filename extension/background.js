const tests = {
  Canvas: 'canvas',
  AudioContext: 'audiocontext',
  Font: 'font',
  WebGL: 'webgl',
  WebGPU: 'webgpu',
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(async () => {
    const { notification = false } = await chrome.storage.local.get('notification');
    chrome.contextMenus.create({
      id: 'notifications', type: 'checkbox', contexts: ['action'],
      title: 'Show desktop notifications', checked: notification,
    });
    for (const [name, slug] of Object.entries(tests)) {
      chrome.contextMenus.create({
        id: slug, contexts: ['action'], title: `Test ${name} fingerprint`,
      });
    }
  });
});

chrome.contextMenus.onClicked.addListener(({ menuItemId, checked }) => {
  if (menuItemId === 'notifications') {
    chrome.storage.local.set({ notification: checked });
  } else if (Object.values(tests).includes(menuItemId)) {
    chrome.tabs.create({ url: `https://webbrowsertools.com/${menuItemId}-fingerprint/` });
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.notification) {
    chrome.contextMenus.update('notifications', { checked: changes.notification.newValue });
  }
});

const recent = new Map();
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== 'fingerprint-defender-alert' || !sender.tab || !sender.url) return;
  const host = new URL(sender.url).hostname || new URL(sender.tab.url || sender.url).hostname;
  if (!host) return;

  chrome.storage.local.get('notification').then(({ notification }) => {
    if (!notification) return;
    const now = Date.now();
    for (const [site, time] of recent) {
      if (now - time >= 30000) recent.delete(site);
    }
    if (recent.has(host)) return;
    recent.set(host, now);
    chrome.notifications.create(`fingerprint-defender:${host}`, {
      type: 'basic', iconUrl: chrome.runtime.getURL('icons/128.png'),
      title: 'Fingerprint Defender', message: `Protected browser API used on ${host}.`,
    });
  });
});
