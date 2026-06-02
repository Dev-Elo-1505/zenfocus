// ZenFocus Background Service Worker

// Initialize default settings on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["blockedSites", "focusActive", "unlocks", "savedHours"], (result) => {
    const defaults = {};
    if (!result.blockedSites) {
      defaults.blockedSites = [
        "youtube.com",
        "reddit.com",
        "twitter.com",
        "x.com",
        "instagram.com",
        "facebook.com",
        "tiktok.com"
      ];
    }
    if (result.focusActive === undefined) {
      defaults.focusActive = true;
    }
    if (!result.unlocks) {
      defaults.unlocks = {}; // Format: { "domain": expiryTimestamp }
    }
    if (result.savedHours === undefined) {
      defaults.savedHours = 0;
    }
    
    if (Object.keys(defaults).length > 0) {
      chrome.storage.local.set(defaults);
      console.log("ZenFocus: Defaults initialized", defaults);
    }
  });
});

// Intercept navigation requests before the page loads
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  // Only intercept main frame navigation (ignore subframes, images, ads, etc.)
  if (details.frameId !== 0) return;

  const url = details.url;
  if (!url || url.startsWith("chrome-extension://") || url.startsWith("chrome://")) {
    return;
  }

  // Load extension state
  const data = await chrome.storage.local.get(["blockedSites", "focusActive", "unlocks"]);
  if (!data.focusActive) return;

  const blockedSites = data.blockedSites || [];
  const unlocks = data.unlocks || {};

  // Check if target URL matches any blocked site
  const matchedBlockedSite = blockedSites.find(site => {
    const cleanSite = site.trim().toLowerCase();
    if (!cleanSite) return false;
    return url.toLowerCase().includes(cleanSite);
  });

  if (matchedBlockedSite) {
    // Check if there is an active bypass for this site
    const now = Date.now();
    const expiry = unlocks[matchedBlockedSite];

    if (expiry && expiry > now) {
      // User has unlocked this site temporarily
      console.log(`ZenFocus: Allowed access to ${matchedBlockedSite} until ${new Date(expiry).toLocaleTimeString()}`);
      return;
    }

    // Redirect to the mindfulness block.html page, passing the original site and target URL
    const blockUrl = chrome.runtime.getURL("block.html") + 
      `?site=${encodeURIComponent(matchedBlockedSite)}&target=${encodeURIComponent(url)}`;
    
    chrome.tabs.update(details.tabId, { url: blockUrl });
    console.log(`ZenFocus: Blocked navigation to ${url}. Redirected to ZenFocus.`);
  }
});
