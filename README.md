<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pro Cricket Live Scoring & Broadcast Overlay</title>
  <style>
    :root {
      --bg-app: #0f172a;
      --panel-bg: #1e293b;
      --panel-border: #334155;
      --text-main: #f8fafc;
      --text-muted: #94a3b8;

      /* Default Theme: IPL Gold & Blue */
      --ov-primary: linear-gradient(135deg, #0b1c48 0%, #162e6e 100%);
      --ov-secondary: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      --ov-accent: #fbbf24;
      --ov-text: #ffffff;
      --ov-subtext: #cbd5e1;
      --ov-strip-bg: rgba(9, 20, 52, 0.96);
      --ov-border: #f59e0b;
      --ov-ball-bg: rgba(255, 255, 255, 0.14);
    }

    /* Theme 2: Champions Navy & Teal */
    body.theme-champions {
      --ov-primary: linear-gradient(135deg, #042f2e 0%, #0f766e 100%);
      --ov-secondary: linear-gradient(135deg, #ec4899 0%, #be185d 100%);
      --ov-accent: #2dd4bf;
      --ov-text: #ffffff;
      --ov-subtext: #ccfbf1;
      --ov-strip-bg: rgba(4, 47, 46, 0.96);
      --ov-border: #2dd4bf;
      --ov-ball-bg: rgba(45, 212, 191, 0.18);
    }

    /* Theme 3: World Cup Royal Purple */
    body.theme-worldcup {
      --ov-primary: linear-gradient(135deg, #2e1065 0%, #581c87 100%);
      --ov-secondary: linear-gradient(135deg, #e11d48 0%, #be123c 100%);
      --ov-accent: #f43f5e;
      --ov-text: #ffffff;
      --ov-subtext: #e9d5ff;
      --ov-strip-bg: rgba(35, 11, 78, 0.96);
      --ov-border: #e11d48;
      --ov-ball-bg: rgba(255, 255, 255, 0.15);
    }

    /* Theme 4: Classic Cream & Emerald */
    body.theme-classic {
      --ov-primary: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      --ov-secondary: linear-gradient(135deg, #065f46 0%, #047857 100%);
      --ov-accent: #047857;
      --ov-text: #0f172a;
      --ov-subtext: #334155;
      --ov-strip-bg: rgba(248, 250, 252, 0.97);
      --ov-border: #047857;
      --ov-ball-bg: rgba(15, 23, 42, 0.1);
    }

    /* Theme 5: Neon T20 Cyber */
    body.theme-neon {
      --ov-primary: linear-gradient(135deg, #090d16 0%, #111827 100%);
      --ov-secondary: linear-gradient(135deg, #84cc16 0%, #4d7c0f 100%);
      --ov-accent: #a3e635;
      --ov-text: #ffffff;
      --ov-subtext: #d9f99d;
      --ov-strip-bg: rgba(9, 13, 22, 0.96);
      --ov-border: #84cc16;
      --ov-ball-bg: rgba(163, 230, 53, 0.15);
    }

    /* Theme 6: Minimalist Glass Broadcast */
    body.theme-glass {
      --ov-primary: linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 41, 59, 0.85) 100%);
      --ov-secondary: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
      --ov-accent: #38bdf8;
      --ov-text: #ffffff;
      --ov-subtext: #bae6fd;
      --ov-strip-bg: rgba(15, 23, 42, 0.88);
      --ov-border: #38bdf8;
      --ov-ball-bg: rgba(56, 189, 248, 0.16);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }

    body {
      background-color: var(--bg-app);
      color: var(--text-main);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: background 0.3s ease;
    }

    body.transparent-mode {
      background-color: transparent !important;
    }

    /* Top Control Bar */
    .top-bar {
      background: var(--panel-bg);
      border-bottom: 1px solid var(--panel-border);
      padding: 10px 16px;
      display: flex;
