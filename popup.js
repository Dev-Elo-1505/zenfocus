// ZenFocus Popup Controller

document.addEventListener("DOMContentLoaded", async () => {
  const toggleFocus = document.getElementById("toggle-focus");
  const statusText = document.getElementById("status-text");
  const statSavedHours = document.getElementById("stat-saved-hours");
  const statBlockedCount = document.getElementById("stat-blocked-count");
  const btnSettings = document.getElementById("btn-settings");
  const btnDashboard = document.getElementById("btn-dashboard");

  // Pomodoro Timer elements
  const timerDisplay = document.getElementById("timer-display");
  const btnTimerToggle = document.getElementById("btn-timer-toggle");
  const btnTimerReset = document.getElementById("btn-timer-reset");
  const timerLabel = document.getElementById("timer-label");

  let timerInterval = null;

  // 1. Load initial extension states
  const data = await chrome.storage.local.get([
    "focusActive",
    "blockedSites",
    "savedHours",
    "timerEndTime"
  ]);

  // Update Focus Toggle Switch state
  const isActive = data.focusActive !== false;
  if (toggleFocus) {
    toggleFocus.checked = isActive;
    updateStatusText(isActive);
  }

  // Update Stats
  if (statSavedHours) {
    const hours = data.savedHours || 0;
    statSavedHours.textContent = hours.toFixed(1);
  }

  if (statBlockedCount) {
    const blockedList = data.blockedSites || [];
    statBlockedCount.textContent = blockedList.length;
  }

  // 2. Focus Toggle Interaction
  if (toggleFocus) {
    toggleFocus.addEventListener("change", async () => {
      const active = toggleFocus.checked;
      await chrome.storage.local.set({ focusActive: active });
      updateStatusText(active);
    });
  }

  function updateStatusText(active) {
    if (!statusText) return;
    if (active) {
      statusText.textContent = "Active";
      statusText.style.color = "var(--success-color)";
    } else {
      statusText.textContent = "Paused";
      statusText.style.color = "var(--text-secondary)";
    }
  }

  // 3. Pomodoro Timer Logic (with Storage Recovery)
  if (data.timerEndTime) {
    const remaining = data.timerEndTime - Date.now();
    if (remaining > 0) {
      startTimerCountdown(data.timerEndTime);
    } else {
      resetTimerStorage();
    }
  }

  if (btnTimerToggle) {
    btnTimerToggle.addEventListener("click", async () => {
      const storage = await chrome.storage.local.get(["timerEndTime"]);
      
      if (storage.timerEndTime && storage.timerEndTime > Date.now()) {
        // If timer is already running, click pauses/resets it
        resetTimerStorage();
      } else {
        // Start a 25-minute Pomodoro focus session
        const durationMs = 25 * 60 * 1000;
        const endTime = Date.now() + durationMs;
        await chrome.storage.local.set({ 
          timerEndTime: endTime,
          focusActive: true // Force blocker to enable when starting Pomodoro
        });
        
        if (toggleFocus) {
          toggleFocus.checked = true;
          updateStatusText(true);
        }

        startTimerCountdown(endTime);
      }
    });
  }

  if (btnTimerReset) {
    btnTimerReset.addEventListener("click", () => {
      resetTimerStorage();
    });
  }

  function startTimerCountdown(endTime) {
    if (timerInterval) clearInterval(timerInterval);

    if (btnTimerToggle) {
      btnTimerToggle.textContent = "Pause Session";
    }
    if (timerLabel) {
      timerLabel.textContent = "Focus Period Active";
      timerLabel.style.color = "#a5b4fc";
    }

    function update() {
      const remainingMs = endTime - Date.now();
      
      if (remainingMs <= 0) {
        clearInterval(timerInterval);
        resetTimerStorage();
        if (timerDisplay) timerDisplay.textContent = "00:00";
        if (timerLabel) timerLabel.textContent = "Session Complete!";
        
        // Show Chrome notification if permitted
        if (chrome.notifications) {
          chrome.notifications.create({
            type: "basic",
            iconUrl: "assets/icon128.png",
            title: "ZenFocus Session Finished!",
            message: "Great job focusing. Take a break!"
          });
        }
        return;
      }

      const totalSec = Math.floor(remainingMs / 1000);
      const minutes = Math.floor(totalSec / 60);
      const seconds = totalSec % 60;
      
      if (timerDisplay) {
        timerDisplay.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
      }
    }

    update();
    timerInterval = setInterval(update, 1000);
  }

  async function resetTimerStorage() {
    if (timerInterval) clearInterval(timerInterval);
    await chrome.storage.local.remove("timerEndTime");
    
    if (timerDisplay) timerDisplay.textContent = "25:00";
    if (btnTimerToggle) btnTimerToggle.textContent = "Start Session";
    if (timerLabel) {
      timerLabel.textContent = "Focus Session";
      timerLabel.style.color = "";
    }
  }

  // 4. Open Settings and Dashboard
  function openSettings() {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL("options.html"));
    }
  }

  if (btnSettings) btnSettings.addEventListener("click", openSettings);
  if (btnDashboard) btnDashboard.addEventListener("click", openSettings);
});
