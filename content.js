// ZenFocus Content Script
// Enforces real-time redirect blocking inside active tabs (breaking spa/video loops)

(function() {
  // Only execute in the top-level window (ignore iframes)
  if (window.self !== window.top) return;

  // Immediate check on initial script injection
  checkFocusStatus();

  // Periodic heartbeat checker (runs every 5 seconds to catch elapsed bypass timers)
  const heartbeatInterval = setInterval(checkFocusStatus, 5000);

  function checkFocusStatus() {
    const currentUrl = window.location.href;
    
    // Ignore internal chrome-extension pages
    if (currentUrl.startsWith("chrome-extension://")) {
      clearInterval(heartbeatInterval);
      return;
    }

    chrome.runtime.sendMessage(
      { action: "checkTabPulse", url: currentUrl },
      (response) => {
        // Handle runtime disconnect errors gracefully
        if (chrome.runtime.lastError) {
          clearInterval(heartbeatInterval);
          return;
        }

        if (response && response.shouldBlock && response.redirectUrl) {
          console.log("ZenFocus: Real-time blocking triggered. Redirecting...");
          clearInterval(heartbeatInterval);
          window.location.href = response.redirectUrl;
        }
      }
    );
  }
})();
