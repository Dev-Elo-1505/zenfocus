# 🧘 ZenFocus — Mindful Website Blocker

<p align="center">
  <img src="assets/icon128.png" width="128" height="128" alt="ZenFocus Logo">
</p>

<p align="center">
  <strong>Reclaim your digital focus. Break addictive dopamine loops through interactive mindfulness.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-blueviolet?style=for-the-badge" alt="Manifest V3">
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen?style=for-the-badge" alt="PRs Welcome">
</p>

---

## 🌟 Overview

**ZenFocus** is a high-fidelity Chrome Extension designed to break the automatic, mindless habit of browsing distracting websites (such as YouTube, Reddit, X/Twitter, and TikTok). 

Instead of showing a boring or frustrating "Site Blocked" page, ZenFocus intercepts your navigation and redirects you to a **glassmorphic mindfulness hub**. It prompts you to pause, take a deep breath with a synchronized animated guide, and complete intentional friction challenges (like typing positive affirmations or waiting mindfully) before granting temporary access.

---

## ✨ Key Features

*   **🛡️ Active Interception Engine**: Instantly blocks distracting websites before they load using Chrome's lightweight `webNavigation` API.
*   **🔵 Pulsing Breathing Guide**: A beautifully animated breathing bubble (Scale up: *Breathe in* ➔ Pause: *Hold* ➔ Scale down: *Breathe out*) to instantly reset your nervous system.
*   **⚡ Dual Friction Challenges**:
    *   *Intentional Typing Mode*: Forces you to type custom focusing phrases exactly as shown (with copy-paste disabled) to bring your rational brain back online.
    *   *Mindful Waiting Mode*: Starts a mandatory 15-second breathing countdown before allowing access.
*   **⏱️ Pinned Pomodoro Timer**: A 25-minute Pomodoro timer built directly into the extension popup. It persists in storage, continuing its countdown even when the popup is closed.
*   **📊 Sleek Analytics Dashboard**: A full glassmorphic dashboard to track total focus hours saved, customize your domain blocklist, view weekly stats, and set preferences.

---

## 📸 Interface Preview

The UI features a premium glassmorphic dark theme, glowing ambient background orbs, custom Outfit typography, and glowing hover states.

> [!NOTE]
> All styles are built using Vanilla CSS for lightning-fast rendering speeds and zero external dependencies.

---

## 🚀 Installation & Local Setup

Since this extension is optimized under Chrome Manifest V3, you can load and run it locally in developer mode:

1. **Clone or Download this Repository** to your local machine.
2. Open **Google Chrome** and navigate to:
   ```url
   chrome://extensions/
   ```
3. Toggle the **Developer mode** switch in the top-right corner to **ON**.
5. In the file explorer, select the folder where you cloned or extracted this repository.
6. Click **Select Folder**.
7. Pin **ZenFocus (🧘)** to your toolbar from Chrome's extensions dropdown menu (🧩).

---

## 📂 Codebase Architecture

```text
focus/
├── assets/                  # Brand assets & logos
│   ├── icon16.png           # Toolbar icon (16x16)
│   ├── icon48.png           # Management page icon (48x48)
│   └── icon128.png          # High-resolution & notifications icon (128x128)
├── manifest.json            # Extension metadata, permissions, & registrations
├── background.js            # Service worker handling site interception & storage logic
├── popup.html/.css/.js      # Toolbar popup overlay (status toggles & Pomodoro timer)
├── block.html/.css/.js      # Intercepted mindfulness redirect dashboard & challenges
├── options.html/.css/.js    # Full-screen developer preferences & analytics dashboard
└── README.md                # Documentation
```

---

## 🛠️ Built With

*   **HTML5** & **CSS3** (Custom Animations & Glassmorphism)
*   **JavaScript** (ES6+, Chrome Extension APIs)
*   **Google Fonts** (Outfit typography)

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">
  Made with 🧘 for mindful builders.
</p>
