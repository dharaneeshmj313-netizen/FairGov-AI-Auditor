# FairGov AI Auditor ⚖️

A frontend demonstration platform for auditing algorithmic fairness and exploring bias-mitigation strategies in government and organizational datasets.

> **Status:** Demo / portfolio project. Metrics shown in the browser are simulated and are not a substitute for a production fairness audit.

## Features

- 📊 Fairness dashboard with parity, disparate-impact and record metrics
- 📁 CSV/JSON drag-and-drop upload (browser-side only)
- 🧪 Interactive bias simulation slider
- 🔍 Simulated fairness audit workflow with progress feedback
- 🧠 SHAP-style global explainability visualization
- ⚖️ Mitigation comparison for reweighing / disparate-impact-removal concepts
- 🌙 Dark mode with saved preference
- 📄 JSON audit-report export
- 🧰 Synthetic sample CSV generation
- 🚀 GitHub Pages-ready static deployment

## Tech Stack

- HTML5
- Tailwind CSS CDN
- Vanilla JavaScript
- Chart.js
- Font Awesome
- Google Fonts (Inter)

No build step or backend is required for the demo.

## Run Locally

### Option 1 — VS Code Live Server

Open the project in VS Code and launch `index.html` with Live Server.

### Option 2 — Python

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

## Project Structure

```text
FairGov-AI-Auditor/
├── index.html
├── script.js
├── style.css
├── sample-data.csv
├── .gitignore
├── LICENSE
└── README.md
```

## GitHub Pages

1. Create a GitHub repository named `FairGov-AI-Auditor`.
2. Push the project files to the `main` branch.
3. Go to **Settings → Pages**.
4. Select **Deploy from a branch** → `main` → `/ (root)`.
5. Save. GitHub Pages will serve `index.html`.

## Important Disclaimer

This repository is an educational/portfolio demonstration. The audit values and mitigation results are simulated in JavaScript. Real-world use requires validated datasets, domain-specific fairness definitions, secure data handling, reproducible ML pipelines, appropriate statistical tests, model governance, and human review.
