// ZenFocus Block Page Controller

document.addEventListener("DOMContentLoaded", () => {
  // 1. Parse URL Query Parameters
  const params = new URLSearchParams(window.location.search);
  const blockedSite = params.get("site") || "a restricted site";
  const targetUrl = params.get("target") || "https://google.com";

  // Update DOM indicator
  const indicator = document.getElementById("blocked-indicator");
  if (indicator) {
    indicator.textContent = `Redirected from ${blockedSite}`;
  }

  // 2. Beautiful Quotes Carousel
  const quotes = [
    "Do you really need this right now, or are you just looking for a quick escape?",
    "Deep work is deeply satisfying. Mindless consumption is exhausting.",
    "Every distraction you resist makes your concentration stronger.",
    "Is this content going to build your future, or steal your present?",
    "Take a pause. You are in complete control of your attention.",
    "Action precedes motivation. Close this tab and take one small step.",
    "The temporary discomfort of starting is nothing compared to the long-term regret of wasting time."
  ];
  
  const quoteEl = document.getElementById("focus-quote");
  if (quoteEl) {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    quoteEl.textContent = `"${quotes[randomIndex]}"`;
  }

  // 3. Synchronized Breathing Text Cycles
  // CSS animation is 10s: 0-4s breathe in, 4-6s hold, 6-10s breathe out.
  const breathingText = document.getElementById("breathing-text");
  
  function runBreathingCycle() {
    if (!breathingText) return;
    
    // Phase 1: Breathe In (0s)
    breathingText.textContent = "Breathe in";
    
    // Phase 2: Hold (4s)
    setTimeout(() => {
      if (breathingText) breathingText.textContent = "Hold...";
    }, 4000);
    
    // Phase 3: Breathe Out (6s)
    setTimeout(() => {
      if (breathingText) breathingText.textContent = "Breathe out";
    }, 6000);
  }

  runBreathingCycle();
  const breathingInterval = setInterval(runBreathingCycle, 10000);

  // 4. Action Buttons
  const btnBack = document.getElementById("btn-back");
  const btnUnlockTrigger = document.getElementById("btn-unlock-trigger");
  const challengeSection = document.getElementById("challenge-section");

  if (btnBack) {
    btnBack.addEventListener("click", () => {
      // Try to close tab, otherwise fallback to safe Google homepage
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "https://www.google.com";
      }
    });
  }

  // 5. Friction Challenge Logic
  const challengePhrases = [
    "I choose focus over mindless scrolling.",
    "I will pause and think before I consume.",
    "I am fully in control of my attention.",
    "My long-term goals are more important than temporary distractions.",
    "I am choosing to break this habit loop today."
  ];

  const phraseTargetEl = document.getElementById("phrase-target");
  const challengeInput = document.getElementById("challenge-input");
  const progressFill = document.getElementById("progress-fill");
  const challengeError = document.getElementById("challenge-error");

  let selectedPhrase = "";

  if (btnUnlockTrigger && challengeSection) {
    btnUnlockTrigger.addEventListener("click", async () => {
      // Load configuration
      const config = await chrome.storage.local.get("challengeType");
      const type = config.challengeType || "typing";

      // Reveal the challenge section smoothly
      challengeSection.classList.remove("hidden");
      btnUnlockTrigger.classList.add("hidden");

      if (type === "wait") {
        // Mindful Waiting Challenge
        const challengeInputContainer = document.querySelector(".input-container");
        if (challengeInputContainer) challengeInputContainer.classList.add("hidden");
        
        const challengeHeaderP = document.querySelector(".challenge-header p");
        if (challengeHeaderP) challengeHeaderP.textContent = "Take this moment to pause and breathe.";

        let secondsLeft = 15;
        if (phraseTargetEl) {
          phraseTargetEl.textContent = `Mindful wait in progress: Unlocking in ${secondsLeft} seconds...`;
        }

        const countdown = setInterval(() => {
          secondsLeft--;
          if (progressFill) {
            const percent = ((15 - secondsLeft) / 15) * 100;
            progressFill.style.width = `${percent}%`;
          }

          if (secondsLeft <= 0) {
            clearInterval(countdown);
            completeChallenge();
          } else {
            if (phraseTargetEl) {
              phraseTargetEl.textContent = `Mindful wait in progress: Unlocking in ${secondsLeft} seconds...`;
            }
          }
        }, 1000);

      } else {
        // Typing Challenge (Default)
        const challengeInputContainer = document.querySelector(".input-container");
        if (challengeInputContainer) challengeInputContainer.classList.remove("hidden");

        // Select random phrase
        selectedPhrase = challengePhrases[Math.floor(Math.random() * challengePhrases.length)];
        if (phraseTargetEl) {
          phraseTargetEl.textContent = selectedPhrase;
        }
        
        // Focus the input
        setTimeout(() => {
          challengeInput.focus();
        }, 100);
      }
    });
  }

  if (challengeInput) {
    // Prevent pasting to ensure friction!
    challengeInput.addEventListener("paste", (e) => {
      e.preventDefault();
      challengeError.textContent = "Copy-pasting is disabled. Type mindfully to unlock.";
      challengeError.classList.remove("hidden");
    });

    challengeInput.addEventListener("input", (e) => {
      const typed = challengeInput.value;
      
      // Update progress bar fill
      let matchCount = 0;
      for (let i = 0; i < typed.length; i++) {
        if (typed[i] === selectedPhrase[i]) {
          matchCount++;
        } else {
          break; // Stop at first mismatch
        }
      }
      
      const percent = (matchCount / selectedPhrase.length) * 100;
      if (progressFill) {
        progressFill.style.width = `${percent}%`;
      }

      // Check for mismatch errors
      if (typed.length > 0 && !selectedPhrase.startsWith(typed)) {
        challengeError.textContent = "Typing mismatch. Look at the phrase and correct your typos.";
        challengeError.classList.remove("hidden");
        if (progressFill) progressFill.style.backgroundColor = "var(--error-color)";
      } else {
        challengeError.classList.add("hidden");
        if (progressFill) progressFill.style.backgroundColor = ""; // Reset
      }

      // Check if complete
      if (typed === selectedPhrase) {
        completeChallenge();
      }
    });
  }

  async function completeChallenge() {
    console.log("ZenFocus: Challenge completed successfully!");
    
    // Disable inputs
    challengeInput.disabled = true;
    challengeInput.style.borderColor = "var(--success-color)";
    if (progressFill) progressFill.style.backgroundColor = "var(--success-color)";

    // Store unlock in Chrome storage
    const data = await chrome.storage.local.get(["unlocks", "savedHours"]);
    const unlocks = data.unlocks || {};
    
    // Add bypass for the specific blocked domain (10 minutes)
    const bypassMinutes = 10;
    unlocks[blockedSite] = Date.now() + bypassMinutes * 60 * 1000;
    
    // Update stats: Add 0.17 hours (10 minutes) of saved focus, or accumulate blocked visits
    const currentSaved = data.savedHours || 0;
    const newSaved = currentSaved + 0.16; // Increment saved hours metric

    await chrome.storage.local.set({ unlocks, savedHours: newSaved });

    // Redirect user back to their page after a brief positive confirmation
    if (breathingText) {
      breathingText.textContent = "Unlocked!";
    }
    
    setTimeout(() => {
      window.location.href = targetUrl;
    }, 800);
  }

  // 6. Options Page Link
  const linkOptions = document.getElementById("link-options");
  if (linkOptions) {
    linkOptions.addEventListener("click", (e) => {
      e.preventDefault();
      if (chrome.runtime.openOptionsPage) {
        chrome.runtime.openOptionsPage();
      } else {
        window.open(chrome.runtime.getURL("options.html"));
      }
    });
  }
});
