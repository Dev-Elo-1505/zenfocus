// ZenFocus Options Page Controller

document.addEventListener("DOMContentLoaded", () => {
  // 1. Sidebar Tab Switching
  const navItems = document.querySelectorAll(".nav-item");
  const tabs = document.querySelectorAll(".tab-content");

  navItems.forEach(item => {
    item.addEventListener("click", () => {
      // Remove active from all nav items
      navItems.forEach(nav => nav.classList.remove("active"));
      // Add active to clicked item
      item.classList.add("active");

      // Hide all tabs
      tabs.forEach(tab => tab.classList.add("hidden"));
      // Show matching tab
      const targetTabId = item.getAttribute("data-tab");
      const targetTab = document.getElementById(targetTabId);
      if (targetTab) {
        targetTab.classList.remove("hidden");
      }
    });
  });

  // 2. Load & Display Statistics
  const savedHoursEl = document.getElementById("overview-saved-hours");
  const blockedCountEl = document.getElementById("overview-blocked-count");
  const streakEl = document.getElementById("overview-streak");

  async function loadStatistics() {
    const data = await chrome.storage.local.get(["savedHours", "blockedSites", "focusActive"]);
    
    if (savedHoursEl) {
      const hours = data.savedHours || 0;
      savedHoursEl.textContent = hours.toFixed(1);
    }
    if (blockedCountEl) {
      const list = data.blockedSites || [];
      blockedCountEl.textContent = list.length;
    }
    if (streakEl) {
      streakEl.textContent = data.focusActive !== false ? "Active Protection" : "Paused Mode";
      streakEl.style.color = data.focusActive !== false ? "var(--success-color)" : "var(--text-secondary)";
    }
  }

  loadStatistics();

  // 3. Blocklist Tags Manager
  const tagsContainer = document.getElementById("blocked-tags-list");
  const inputDomain = document.getElementById("input-domain");
  const btnAddSite = document.getElementById("btn-add-site");

  async function renderBlockedTags() {
    if (!tagsContainer) return;
    
    tagsContainer.innerHTML = ""; // Clear existing
    const data = await chrome.storage.local.get("blockedSites");
    const blockedSites = data.blockedSites || [];

    if (blockedSites.length === 0) {
      tagsContainer.innerHTML = `<p style="color: var(--text-secondary); font-size: 14px;">Your blocklist is empty. Add a domain to protect your time.</p>`;
      return;
    }

    blockedSites.forEach(site => {
      const tag = document.createElement("div");
      tag.className = "blocked-tag";
      tag.innerHTML = `
        <span>${site}</span>
        <button class="btn-delete-tag" data-site="${site}">✕</button>
      `;
      tagsContainer.appendChild(tag);
    });

    // Add event listeners to delete buttons
    const deleteButtons = tagsContainer.querySelectorAll(".btn-delete-tag");
    deleteButtons.forEach(btn => {
      btn.addEventListener("click", async () => {
        const siteToDelete = btn.getAttribute("data-site");
        await removeBlockedSite(siteToDelete);
      });
    });
  }

  async function addBlockedSite(site) {
    const cleanSite = site.trim().toLowerCase();
    if (!cleanSite) return;

    const data = await chrome.storage.local.get("blockedSites");
    const blockedSites = data.blockedSites || [];

    if (!blockedSites.includes(cleanSite)) {
      blockedSites.push(cleanSite);
      await chrome.storage.local.set({ blockedSites });
      if (inputDomain) inputDomain.value = "";
      await renderBlockedTags();
      loadStatistics();
    }
  }

  async function removeBlockedSite(site) {
    const data = await chrome.storage.local.get("blockedSites");
    let blockedSites = data.blockedSites || [];

    blockedSites = blockedSites.filter(s => s !== site);
    await chrome.storage.local.set({ blockedSites });
    await renderBlockedTags();
    loadStatistics();
  }

  if (btnAddSite && inputDomain) {
    btnAddSite.addEventListener("click", () => {
      addBlockedSite(inputDomain.value);
    });

    inputDomain.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        addBlockedSite(inputDomain.value);
      }
    });
  }

  renderBlockedTags();

  // 4. Preferences & Challenge Options
  const challengeRadios = document.querySelectorAll('input[name="challenge-type"]');
  const inputDailyLimit = document.getElementById("input-daily-limit");
  const btnSaveLimit = document.getElementById("btn-save-limit");

  async function loadPreferences() {
    const data = await chrome.storage.local.get(["challengeType", "dailyLimit"]);
    
    // Load challenge type
    const challengeType = data.challengeType || "typing";
    challengeRadios.forEach(radio => {
      if (radio.value === challengeType) {
        radio.checked = true;
      }
    });

    // Load daily limit
    if (inputDailyLimit) {
      inputDailyLimit.value = data.dailyLimit || 0;
    }
  }

  challengeRadios.forEach(radio => {
    radio.addEventListener("change", async () => {
      if (radio.checked) {
        await chrome.storage.local.set({ challengeType: radio.value });
        console.log(`ZenFocus: Challenge type set to ${radio.value}`);
      }
    });
  });

  if (btnSaveLimit && inputDailyLimit) {
    btnSaveLimit.addEventListener("click", async () => {
      const limitVal = parseInt(inputDailyLimit.value, 10);
      if (isNaN(limitVal) || limitVal < 0) {
        alert("Please enter a valid non-negative number.");
        return;
      }
      await chrome.storage.local.set({ dailyLimit: limitVal });
      alert(`Daily focus limit successfully set to ${limitVal} minutes!`);
      loadStatistics();
    });
  }

  loadPreferences();

  // 5. System buttons: Reset Statistics & Restore Defaults
  const btnResetData = document.getElementById("btn-reset-data");
  const btnRestoreDefaults = document.getElementById("btn-restore-defaults");

  if (btnResetData) {
    btnResetData.addEventListener("click", async () => {
      const confirmReset = confirm("Are you sure you want to reset all focus metrics and unlocks? This action cannot be undone.");
      if (confirmReset) {
        await chrome.storage.local.set({ 
          savedHours: 0,
          unlocks: {} 
        });
        alert("ZenFocus statistics successfully reset!");
        loadStatistics();
      }
    });
  }

  if (btnRestoreDefaults) {
    btnRestoreDefaults.addEventListener("click", async () => {
      const confirmRestore = confirm("Are you sure you want to restore default restricted domains? This will add YouTube, Reddit, TikTok, X/Twitter, and Instagram to your blocklist.");
      if (confirmRestore) {
        const defaultSites = [
          "youtube.com",
          "reddit.com",
          "twitter.com",
          "x.com",
          "instagram.com",
          "facebook.com",
          "tiktok.com"
        ];
        await chrome.storage.local.set({ blockedSites: defaultSites });
        alert("Restored defaults!");
        await renderBlockedTags();
        loadStatistics();
      }
    });
  }
});
