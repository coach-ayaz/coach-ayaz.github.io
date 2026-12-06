# coach-ayaz.github.io

Public portfolio website for **Syed Ayaz Shareef**, Wellness & Nutrition Coach at **ANC — Ayaz Nutrition Center** (Mahbubnagar, Telangana), built for zero-config hosting on **GitHub Pages**.

## Features

- **ANC Branded Editorial Design**: Responsive layout featuring the official ANC logo (`assets/images/anc-logo.png`), Coach Syed Ayaz Shareef's portrait (`assets/images/coach-ayaz.png`), and bespoke wellness visuals.
- **Direct Call & WhatsApp Integration**:
  - Top **Book Consultation** & **Book a Discovery Call** CTAs initiate a call to `+91 85558 44120`.
  - Consultation form and interactive calculators send user details directly via WhatsApp (`8555844120`), with an email fallback to `syedayazshareef@gmail.com` and Instagram `@wellness_coach_ayaz`.
- **ANC Interactive Nutrition Toolkit**:
  1. **Calorie & Macro Estimator** (Mifflin-St Jeor BMR, TDEE & Protein/Carbs/Fats breakdown)
  2. **BMI & Waist-to-Height Ratio Checker** (South Asian / Indian metabolic cutoffs & target weight range)
  3. **Daily Hydration & Fiber Planner** (adjusted for weight, activity, and warm climate)
  4. **ANC Balanced Plate Builder** (visual portion guide for Fat Loss, Blood Sugar, Muscle, and Gut Support)
- **GitHub Pages Compatible**: Relative `./` asset paths, `.nojekyll`, and `404.html`.

## Project Structure

```text
├── .nojekyll
├── 404.html
├── index.html
├── README.md
├── assets/
│   ├── favicon.svg
│   └── images/
│       ├── anc-logo.png
│       ├── clinic-interior.jpg
│       ├── coach-ayaz.png
│       └── nutrition-spread.jpg
├── css/
│   └── styles.css
└── js/
    └── main.js
```

## Deploying to GitHub Pages

- To serve at **`https://coach-ayaz.github.io/`**, create/transfer the repository under a GitHub organization or user named `coach-ayaz` (`coach-ayaz/coach-ayaz.github.io`) and enable **Settings → Pages → Deploy from a branch (`main` / `/ (root)`)**.
- When hosted under `jalees/coach-ayaz.github.io`, GitHub Pages serves it as a project site at `https://jalees.github.io/coach-ayaz.github.io/`.
