export function loadTheme() {
  return `
    window {
      background: transparent;
      color: #edf2f4;
      font-family: "Inter", "Sans";
    }

    .horus-surface {
      background: rgba(10, 15, 25, 0.86);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 18px;
      padding: 12px 16px;
      box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
    }

    .horus-bar {
      margin: 10px 14px 0;
      padding: 10px 16px;
      border-radius: 18px;
      background: linear-gradient(180deg, rgba(17, 25, 40, 0.94), rgba(10, 15, 25, 0.9));
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .horus-brand {
      color: #ffd166;
      font-weight: 800;
      letter-spacing: 0.2em;
    }

    .horus-chip {
      background: rgba(255, 255, 255, 0.06);
      border-radius: 999px;
      padding: 6px 10px;
    }

    .horus-title {
      font-size: 20px;
      font-weight: 700;
    }

    .horus-muted {
      color: #a7b3c9;
    }

    .horus-button {
      background: linear-gradient(135deg, #ffd166, #ff9f1c);
      color: #1b1f2a;
      border-radius: 12px;
      padding: 8px 12px;
      font-weight: 700;
    }

    .horus-panel {
      min-width: 380px;
      min-height: 640px;
      margin: 70px 16px 16px;
      padding: 16px;
      border-radius: 22px;
      background: rgba(13, 19, 33, 0.94);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }

    .horus-section {
      background: rgba(255, 255, 255, 0.04);
      border-radius: 16px;
      padding: 14px;
      margin-top: 12px;
    }
  `
}
