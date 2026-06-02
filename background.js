// ZenFocus Background Service Worker

// Initialize default settings on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["blockedSites", "focusActive", "unlocks", "savedHours", "dailyLimit", "dailyUsage", "lastUsageReset"], (result) => {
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
    if (result.dailyLimit === undefined) {
      defaults.dailyLimit = 0; // Default: 0 (No daily limit, pure bypass blocking)
    }
    if (!result.dailyUsage) {
      defaults.dailyUsage = {}; // Format: { "domain": secondsSpent }
    }
    if (!result.lastUsageReset) {
      defaults.lastUsageReset = new Date().toDateString(); // Reset tracker daily
    }
    
    if (Object.keys(defaults).length > 0) {
      chrome.storage.local.set(defaults);
      console.log("ZenFocus: Defaults initialized", defaults);
    }
  });
});

// Intercept navigation requests before the page loads
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  if (details.frameId !== 0) return; // Only main window

  const url = details.url;
  if (!url || url.startsWith("chrome-extension://") || url.startsWith("chrome://")) {
    return;
  }

  const blockCheck = await verifyShouldBlockUrl(url);
  if (blockCheck.shouldBlock) {
    const blockUrl = chrome.runtime.getURL("block.html") + 
      `?site=${encodeURIComponent(blockCheck.matchedSite)}&target=${encodeURIComponent(url)}`;
    chrome.tabs.update(details.tabId, { url: blockUrl });
    console.log(`ZenFocus: Blocked navigation to ${url}. Redirected to ZenFocus.`);
  }
});

// Helper function to check if a URL should be blocked
async function verifyShouldBlockUrl(url) {
  const data = await chrome.storage.local.get(["blockedSites", "focusActive", "unlocks", "dailyLimit", "dailyUsage", "lastUsageReset"]);
  if (!data.focusActive) return { shouldBlock: false };

  const blockedSites = data.blockedSites || [];
  const unlocks = data.unlocks || {};
  const dailyLimitMinutes = data.dailyLimit || 0;
  
  // Daily reset check
  let dailyUsage = data.dailyUsage || {};
  const todayStr = new Date().toDateString();
  if (data.lastUsageReset !== todayStr) {
    dailyUsage = {};
    await chrome.storage.local.set({ dailyUsage, lastUsageReset: todayStr });
  }

  const matchedBlockedSite = blockedSites.find(site => {
    const cleanSite = site.trim().toLowerCase();
    if (!cleanSite) return false;
    return url.toLowerCase().includes(cleanSite);
  });

  if (!matchedBlockedSite) {
    return { shouldBlock: false };
  }

  // 1. Check if there is an active bypass unlock (10 minutes)
  const now = Date.now();
  const expiry = unlocks[matchedBlockedSite];
  if (expiry && expiry > now) {
    return { shouldBlock: false }; // Site is active in bypass
  }

  // 2. Check Daily Limit
  if (dailyLimitMinutes > 0) {
    const secondsSpent = dailyUsage[matchedBlockedSite] || 0;
    const minutesSpent = secondsSpent / 60;
    if (minutesSpent >= dailyLimitMinutes) {
      console.log(`ZenFocus: Daily limit of ${dailyLimitMinutes}m exceeded for ${matchedBlockedSite}`);
      return { shouldBlock: true, matchedSite: matchedBlockedSite, reason: "limit_exceeded" };
    }
  }

  // If no active bypass exists and no daily limit was set (or it has not been hit yet)
  // BUT the page is simply a blocked site without bypass, we block it!
  return { shouldBlock: true, matchedSite: matchedBlockedSite };
}

// Listen for real-time heartbeat pulses from content.js running inside the tabs
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "checkTabPulse") {
    handleTabPulse(message.url, sender)
      .then(sendResponse);
    return true; // Keep message channel open for async response
  }
});

async function handleTabPulse(url, sender) {
  const blockCheck = await verifyShouldBlockUrl(url);

  if (blockCheck.shouldBlock) {
    const blockUrl = chrome.runtime.getURL("block.html") + 
      `?site=${encodeURIComponent(blockCheck.matchedSite)}&target=${encodeURIComponent(url)}`;
    return { shouldBlock: true, redirectUrl: blockUrl };
  }

  // If the site is NOT blocked (meaning it is currently in dynamic bypass or daily limits),
  // we count the active time if this tab is the active focused tab!
  const activeTabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const isActiveTab = activeTabs.length > 0 && activeTabs[0].id === sender.tab.id;

  if (isActiveTab) {
    const cleanSite = blockCheck.matchedSite || getDomainFromUrl(url);
    if (cleanSite) {
      await recordTimeSpent(cleanSite);
    }
  }

  return { shouldBlock: false };
}

// Log time spent on blocked sites to enforce daily limits
async function recordTimeSpent(site) {
  const data = await chrome.storage.local.get(["dailyUsage", "blockedSites"]);
  const blockedSites = data.blockedSites || [];
  
  // Make sure this site matches our list
  const matched = blockedSites.find(s => site.includes(s.trim().toLowerCase()));
  if (!matched) return;

  const dailyUsage = data.dailyUsage || {};
  const secondsSpent = dailyUsage[matched] || 0;
  
  // Increment by 5 seconds (matching content.js interval)
  dailyUsage[matched] = secondsSpent + 5;
  await chrome.storage.local.set({ dailyUsage });
}

function getDomainFromUrl(url) {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace("www.", "");
  } catch (e) {
    return null;
  }
}
