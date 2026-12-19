# EstateHub — Architectural Real Estate Portfolio Showcase

> *"Spaces that inspire. Places that belong."*

EstateHub is a design-first, multi-page frontend real estate showcase built strictly with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES Modules)**—enhanced with **GSAP + ScrollTrigger** for editorial motion choreography.

## Project Structure

```text
.
├── .agents/skills/        # Antigravity project design & QA skills
├── index.html             # Editorial homepage
├── pages/
│   ├── properties.html    # Multi-facet search, filter & sort catalogue
│   ├── property-details.html # Dynamic residence profile, gallery & lightbox
│   ├── about.html         # Architectural philosophy, mission & values
│   ├── contact.html       # Validated demonstration inquiry form
│   └── 404.html           # Custom 404 error page
├── assets/
│   └── images/            # Local architectural photography assets
├── css/
│   ├── main.css           # Cascade layers, tokens, typography, header & footer
│   ├── components.css     # Reusable cards, buttons, forms, preloader & lightbox
│   ├── animations.css     # Motion primitives & prefers-reduced-motion rules
│   └── responsive.css     # Page layouts & mobile-first responsive grids
└── js/
    ├── main.js            # App entry point & per-page router
    ├── data/properties.js # 12 curated demonstration listings & categories
    ├── components/        # Shared chrome (header/footer) & property cards
    ├── pages/             # Page controllers (home, properties, details, contact)
    └── utils/             # Storage, formatters, DOM helpers & GSAP motion
```

## Running Locally

Because EstateHub uses native ES Modules (`<script type="module">`), serve the directory over HTTP rather than opening files via `file://`:

```bash
# Option 1: Python built-in server
python -m http.server 8080

# Option 2: Node serve
npx serve .
```

Then open `http://localhost:8080`.

## Static Deployment (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket (or run `npx vercel` directly from this directory).
2. Set Framework Preset to **Other** (no build step required; output directory `.`).
3. Deploy.

*Note: All properties, stories, and contact endpoints in EstateHub are frontend demonstration data.*
