# Cozey Assessment

This repository contains two parts of the Cozey assessment.

---

## Part I

**PDP Code Review & Improvement Plan**

A written analysis document (`pdp-review.md`) that reviews a hypothetical Cozey Product Detail Page (PDP) and proposes improvements. It covers:

- **Component responsibilities** — Expected core components (PDPLayout, Configurator, ImageGallery, etc.) and separation of concerns
- **CMS & Shopify integration** — Risks, variant resolution, and bundle modeling
- **Performance & scalability** — Server Components, streaming, caching, and media optimization
- **Code quality & maintainability** — Domain modules, extensibility for product families, and testing strategy

---

## Part II

**Video Carousel Application**

A React + TypeScript application built with Vite that implements an interactive video carousel. Features include:

- Infinite-loop carousel with prev/next navigation
- Video playback controls (play/pause, mute)
- Dot indicators for slide position
- Responsive layout and accessible markup

### Tech Stack

- React 18
- TypeScript
- Vite

### Getting Started

```bash
cd "Part II"
npm install
npm run dev
```

Then open the local URL (e.g. `http://localhost:5173`) in your browser.

### Build

```bash
cd "Part II"
npm run build
```
