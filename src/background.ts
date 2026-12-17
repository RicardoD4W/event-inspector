/**
 * Event Inspector - Background Service Worker
 *
 * Manages:
 * 1. Icon click → toggle panel
 * 2. Inject page hook (page context) for custom event capture
 * 3. Inject content script (content context) for React panel
 */

let pageHookInjectedTabs = new Set<number>();

/**
 * Inject scripts into a tab
 */
async function injectScripts(tabId: number): Promise<void> {
  if (pageHookInjectedTabs.has(tabId)) return;

  try {
    // Inject page hook into PAGE context (world: "MAIN")
    // This hook captures CustomEvents from page's own JavaScript
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["page-hook.js"],
      world: "MAIN",
    });

    // Inject content script into CONTENT context (default)
    // This handles React panel and event capture in content script context
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["bootstrap.js", "content-script.js"],
    });

    pageHookInjectedTabs.add(tabId);
    console.log('[Event Inspector] Scripts injected into tab:', tabId);
  } catch (error) {
    console.error('[Event Inspector] Failed to inject scripts:', error);
  }
}

/**
 * Handle extension icon click
 */chrome.tabs.onRemoved.addListener((tabId) => {
  pageHookInjectedTabs.delete(tabId);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "loading") {
    pageHookInjectedTabs.delete(tabId);
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  const tabId = tab.id;

  try {
    // Inject scripts first (if not already injected)
    await injectScripts(tabId);

    // Then send toggle message
    await chrome.tabs.sendMessage(tabId, { action: 'toggle' });
  } catch {
    // Content script not ready yet - try again
    console.log('[Event Inspector] Retrying...');
    setTimeout(async () => {
      try {
        await injectScripts(tabId);
        await chrome.tabs.sendMessage(tabId, { action: 'toggle' });
      } catch (e) {
        console.error('[Event Inspector] Failed after retry:', e);
      }
    }, 500);
  }
});

console.log('[Event Inspector] Background service worker loaded');