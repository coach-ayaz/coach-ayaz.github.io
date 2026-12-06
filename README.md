# coach-ayaz.github.io

Public portfolio website for **Syed Ayaz Shareef**, Wellness & Nutrition Coach at **ANC — Ayaz Nutrition Center**, built for zero-config hosting on **GitHub Pages**.

## Features

- **Modern Botanical & Clinical Editorial Design**: Responsive layout built with semantic HTML5, custom CSS variables (`Fraunces` + `Plus Jakarta Sans`), and bespoke wellness visuals.
- **Interactive Coaching Program Filters**: Filter programs by focus area (`Weight & Metabolic`, `Gut & Hormones`, `Performance`) and pre-fill the consultation booking form in one click.
- **Daily Calorie & Macro Estimator**: Live Mifflin-St Jeor BMR/TDEE & macro calculator that passes numbers directly into the consultation request.
- **Wellness Insights & FAQ**: Full article reader modal and accessible FAQ accordion.
- **GitHub Pages Compatible**: Uses relative paths (`./`) and includes `.nojekyll` and `404.html`, so it works both at `https://jalees.github.io/coach-ayaz.github.io/` and with a custom domain.

## Project Structure

```text
├── .nojekyll
├── 404.html
├── index.html
├── README.md
├── assets/
│   ├── favicon.svg
│   └── images/
│       ├── clinic-interior.jpg
│       ├── coach-portrait.jpg
│       └── nutrition-spread.jpg
├── css/
│   └── styles.css
└── js/
    └── main.js
```

## Replacing Placeholder Content

Search for `PLACEHOLDER` comments inside `index.html` and `js/main.js` to replace:
- Biography, metrics (`500+`, `8+ Yrs`), and credentials
- Portrait and ANC studio images in `assets/images/`
- Sample client testimonials and wellness articles
- Contact details (location, phone/WhatsApp, email, and social links)
- Form backend: add a Formspree endpoint or Calendly embed link to `#consultForm` in `index.html`

## Deploying to GitHub Pages

1. Push changes to the `main` branch of `https://github.com/jalees/coach-ayaz.github.io`.
2. In the GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **Branch: `main`** and **`/ (root)`**, then click **Save**.
4. Once built, your site will be live at `https://jalees.github.io/coach-ayaz.github.io/` (or your configured custom domain).
