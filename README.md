# KOURIX

> An interactive, scroll-driven 3D portrait of a Tunisian football stadium, from the white sails of its roof to the seat you will sit in on matchday.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.170-000000?logo=three.js&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-88CE02?logo=greensock&logoColor=white)

---

## Table of Contents

- [Overview](#overview)
- [Project Objectives](#project-objectives)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [UI/UX Design](#uiux-design)
- [Project Architecture](#project-architecture)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Screenshots & Preview](#screenshots--preview)
- [Video Presentation](#video-presentation)
- [Performance & Optimization](#performance--optimization)
- [Responsive Design](#responsive-design)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

---

## Overview

**KOURIX** is a single-page 3D web experience built with React, Vite and React Three Fiber. It tells the story of a large football stadium in Radès, Tunisia, modelled on the Hammadi Agrebi Stadium. The story unfolds in seven chapters as the visitor scrolls.

The camera flies from an aerial view over the white tensile roof, into the pink and sea-blue stands, down to the ball on the centre spot, and through a floodlit match night. It then reaches an interactive seat map and ends at the arched main entrance.

All 3D geometry and surface textures are generated procedurally in code at start-up. The project ships no 3D model files and no image textures.

## Project Objectives

- Recreate a recognisable Tunisian football stadium as a real-time 3D environment that stays faithful to its structure and colours.
- Deliver a premium, cinematic scrolling experience with smooth, scrubbed camera moves.
- Let visitors choose a seating zone, preview the view from that zone, and complete a demonstration booking flow.
- Run smoothly on desktop, tablet and mobile through adaptive rendering quality.
- Keep the codebase modular, readable and easy to extend.

## Features

### 3D Environment

| Element | Description |
| --- | --- |
| **Tensile roof** | 64 puffed membrane bays on a steel ring truss, a blue fascia band and hanging floodlight heads |
| **Two-tier bowl** | Stepped stands in pink and sea-blue seat patterns, separated by an arched concourse |
| **Pitch & track** | A striped 105 × 68 m pitch with full markings, goals with nets, corner flags and a red eight-lane track |
| **Pitch-side details** | Advertising boards with fictional sponsors, team benches and a big screen above the east curve |
| **Tunisian flag** | A large flag laid over the main stand's upper tier |
| **Exterior** | X-braced facade, eight cable-stayed masts with saucer platforms, four helical access ramps and the arched main entrance |
| **Surroundings** | Pink plaza paving, a palm-lined boulevard with blue canals, and low-rise buildings around the site |
| **Crowd** | Instanced fans in red, white and gold who fill the stands and cheer at night |

### Story & Interaction

- **Seven scroll chapters:** Radès, Roof, Stands, Pitch, Matchday, Seats and Arrival. Each chapter has its own camera framing, headline copy and key figures.
- **Day-to-night transition:** at Matchday the sky fades to a starry night, the floodlights, facade windows and boards light up, and the scoreboard switches to a live score.
- **Ball animation:** the match ball flies from the centre spot into the east goal as the story moves on.
- **Interactive seat map:** a top-down view of ten zones (A–E, lower and upper tier). Zones can be hovered and selected directly on the 3D stands or from a list, and each zone is highlighted in its own colour.
- **View from your seat:** the camera flies into the chosen zone at eye level. Moving the pointer looks around from there.
- **Demonstration booking:** a ticket dialog with quantity selection and a running total in TND. It ends with a matchday pass showing gate, ticket count, kick-off time and a barcode.
- **Navigation:** a header menu, a chapter rail with labels, pointer parallax and drag-to-look on the 3D stage.
- **Intro loader:** a branded loading screen with progress and an "Enter the stadium" call to action.

## Technologies Used

| Category | Technology | Version |
| --- | --- | --- |
| UI library | [React](https://react.dev) | 19 |
| Build tool | [Vite](https://vite.dev) with `@vitejs/plugin-react` | 6 |
| 3D engine | [Three.js](https://threejs.org) | 0.170 |
| React renderer for Three.js | [@react-three/fiber](https://r3f.docs.pmnd.rs) | 9 |
| 3D helpers | [@react-three/drei](https://drei.docs.pmnd.rs) (`Environment`, `Lightformer`, `PerformanceMonitor`) | 10 |
| Post-processing | [@react-three/postprocessing](https://react-postprocessing.docs.pmnd.rs) (Bloom, Vignette) | 3 |
| Animation | [GSAP](https://gsap.com) with ScrollTrigger and `@gsap/react` | 3 |
| Smooth scrolling | [Lenis](https://lenis.darkroom.engineering) | 1 |
| State management | [Zustand](https://zustand.docs.pmnd.rs) | 5 |
| Typography | Fontsource: Unbounded (variable), Manrope (variable), JetBrains Mono | 5 |
| Language | Modern JavaScript (ES modules, JSX) | ES2022 |

## UI/UX Design

**Visual direction.** The interface takes its palette from the stadium and the country:

| Token | Colour | Use |
| --- | --- | --- |
| Tunisian red | `#e70013` | Primary actions, accents, active states |
| Night navy | `#08101f` | Backgrounds, panels, loader |
| Off-white | `#f7f5f0` | Text |
| Stadium blue | `#2457b8` | Roof band and facade details |

**Typography.** Unbounded sets the bold display headlines. Manrope is used for body text, and JetBrains Mono for chapter labels, prices and data.

**Interaction principles**

- Text sits in a clear column on one side of the screen, and the 3D camera frame shifts so the stadium stays visible beside it.
- Headlines reveal line by line, with staggered fades for body copy and statistics.
- Frosted-glass panels keep the seat picker and dialogs readable over the 3D scene.
- Accessible markup includes `aria-label`s, `role="listbox"`/`role="option"` on the zone list, visible focus outlines and a native `<dialog>` for booking.
- A plain-text message is shown when WebGL 2 is not available.

## Project Architecture

KOURIX is a client-side single-page application with three layers that share one state store:

```
┌───────────────────────────────────────────────────────────────┐
│  Scroll layer (GSAP ScrollTrigger + Lenis)                    │
│  scroll position ──► paused GSAP timeline ──► `rig` object    │
└───────────────────────────────┬───────────────────────────────┘
                                │ camera, night, crowd fill, ball
┌───────────────────────────────▼───────────────────────────────┐
│  3D layer (React Three Fiber)                                 │
│  CameraRig · Lighting · SkyDome · Stadium · Effects           │
└───────────────────────────────┬───────────────────────────────┘
                                │ zone hover/select, ready state
┌───────────────────────────────▼───────────────────────────────┐
│  UI layer (React DOM)                                         │
│  Loader · Header · Chapters · Rail · SeatPicker · SeatView ·  │
│  TicketDialog                     ◄── Zustand store ──►       │
└───────────────────────────────────────────────────────────────┘
```

- **The `rig` object** (`src/lib/rig.js`) holds the live camera and mood values. A paused GSAP timeline tweens it between the shots in `src/data/shots.js`, and ScrollTrigger scrubs that timeline. The render loop reads `rig` every frame, so scrolling never triggers React re-renders.
- **The oval** (`src/lib/shape.js`): every ring of the stadium is swept from one parametric athletics oval, so `(u, r)` describes any point. This covers the track, both tiers, roof, facade and plaza, and it keeps all rings aligned.
- **Procedural textures** (`src/lib/textures.js`): the pitch, track, seats, facade, flag, boards and scoreboard are painted on HTML canvases.
- **Zustand store** (`src/store/useStore.js`) shares UI state between the DOM and the 3D scene: quality tier, active chapter, hovered and selected zone, seat view and dialog state.
- **Actions** (`src/ui/actions.js`) hold the GSAP-driven transitions: entering the experience, sitting down in a zone and standing up again.

## Installation

### Prerequisites

- [Node.js](https://nodejs.org) 18 or later (Vite 6 requirement)
- npm, which comes with Node.js
- A browser with **WebGL 2** support and hardware acceleration enabled

### Steps

```bash
# 1. Move into the project folder
cd kourix

# 2. Install dependencies
npm install
```

## Getting Started

### Development server

```bash
npm run dev
```

Then open **http://localhost:5206**. The port is fixed with `--strictPort`, so the command fails instead of switching port if 5206 is already in use.

### Production build

```bash
npm run build      # outputs an optimised bundle to dist/
npm run preview    # serves dist/ at http://localhost:5206
```

### Available scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `vite --port 5206 --strictPort` | Starts the development server with hot module replacement |
| `build` | `vite build` | Creates a production build in `dist/` |
| `preview` | `vite preview --port 5206` | Serves the production build locally |

## Project Structure

```
kourix/
├── index.html                 # HTML entry point and meta tags
├── package.json               # Scripts and dependencies
├── vite.config.js             # Vite config and vendor chunk splitting
├── public/
│   └── favicon.svg            # KOURIX mark
└── src/
    ├── main.jsx               # React root, font imports, dev handle
    ├── App.jsx                # Page shell: canvas, scroll track, overlay, dialogs
    ├── data/
    │   ├── chapters.js        # Copy and statistics for each chapter
    │   ├── shots.js           # Camera framing per chapter (+ portrait overrides)
    │   └── zones.js           # Seating zones, prices, gates and map colours
    ├── hooks/
    │   ├── useStory.js        # Lenis + ScrollTrigger + camera timeline wiring
    │   └── usePointer.js      # Pointer parallax and drag-to-look
    ├── lib/
    │   ├── shape.js           # Parametric stadium oval, sweep builder, zone lookup
    │   ├── textures.js        # Canvas-painted textures
    │   ├── rig.js             # Live camera state and timeline builder
    │   ├── scroll.js          # Chapter navigation helpers
    │   ├── seat.js            # Eye-level camera placement per zone
    │   └── quality.js         # Rendering tiers and GPU detection
    ├── store/
    │   └── useStore.js        # Zustand store
    ├── styles/
    │   └── index.css          # Design tokens, layout, responsive rules
    ├── three/
    │   ├── Experience.jsx     # R3F Canvas, quality and performance monitor
    │   ├── CameraRig.jsx      # Orbit camera, seat-view blend, view offset
    │   ├── Lighting.jsx       # Sun, floodlight, hemisphere, environment
    │   ├── SkyDome.jsx        # Day, dusk and starry night sky shader + fog
    │   ├── Effects.jsx        # Bloom and vignette
    │   ├── Stadium.jsx        # Assembles the venue
    │   └── stadium/
    │       ├── Bowl.jsx       # Tiers, zone highlight shader, instanced crowd
    │       ├── Roof.jsx       # Membrane, truss, fascia band, floodlights
    │       ├── Field.jsx      # Pitch, track, boards, goals, benches, ball
    │       ├── Exterior.jsx   # Facade, masts, ramps, entrance, palms, city
    │       └── Extras.jsx     # Scoreboard and flag
    └── ui/
        ├── Loader.jsx         # Loading screen and entry button
        ├── Header.jsx         # Brand, navigation, booking shortcut
        ├── Chapter.jsx        # Chapter text block
        ├── Rail.jsx           # Chapter progress rail
        ├── SeatPicker.jsx     # Zone list and "View from here"
        ├── SeatView.jsx       # Overlay while seated
        ├── TicketDialog.jsx   # Demonstration booking and pass
        ├── actions.js         # Enter, sit down and stand up transitions
        ├── Icon.jsx           # Inline line icons
        └── Mark.jsx           # KOURIX logo mark
```

## Configuration

KOURIX needs no environment variables and no back-end. Its behaviour is configured in a few files:

| What | Where | Notes |
| --- | --- | --- |
| Rendering quality | `src/lib/quality.js` | `high`, `medium` and `low` tiers set pixel ratio, shadow-map size, crowd density, post-processing and geometry detail |
| Camera shots | `src/data/shots.js` | Azimuth, elevation, distance, target, field of view, framing offset, night level, crowd fill and ball progress per chapter; `m` holds portrait overrides |
| Chapter content | `src/data/chapters.js` | Kicker, headline, body text, statistics and call-to-action flags |
| Seating & prices | `src/data/zones.js` | Zone names, gates and prices in TND for each tier |
| Development port | `package.json` | `dev` and `preview` scripts (port `5206`) |
| Build chunks | `vite.config.js` | Separate `three`, `r3f` and `motion` vendor chunks, `es2022` target |

**Forcing a quality tier.** Append a query parameter to pin a tier, which is useful for testing:

```
http://localhost:5206/?quality=high
http://localhost:5206/?quality=medium
http://localhost:5206/?quality=low
```

**Developer handles.** In development builds only, `window.__kourix` exposes the camera rig, chapter navigation, store and seat actions, and `window.__r3f` exposes the React Three Fiber state for scripted checks.

## Screenshots & Preview

No screenshots are included in the repository yet. To add them, place images in a folder such as `docs/screenshots/` and reference them here:

```markdown
![Aerial view](docs/screenshots/aerial.png)
![Matchday at night](docs/screenshots/matchday.png)
![Seat map](docs/screenshots/seat-map.png)
```

Suggested views: the aerial hero, the roof close-up, the stands, the floodlit Matchday chapter, the seat map, the view from a seat, and the main entrance.

## Video Presentation

No video presentation is included in the repository yet. Once one is recorded, link it here.

## Performance & Optimization

| Technique | Implementation |
| --- | --- |
| **Adaptive quality** | The starting tier is chosen from the input type, CPU cores, device memory and GPU name. Drei's `PerformanceMonitor` steps down a tier when the frame rate drops |
| **Resolution scaling** | Integrated GPUs render at 80% resolution on large screens, because the scene is fill-rate bound |
| **Static shadows** | The sun never moves, so the shadow map is drawn during the first frames only (`shadowMap.autoUpdate = false`) and uses `PCFShadowMap` |
| **Instancing** | Fans, palms, mast stays, roof truss struts, floodlights and city blocks are each drawn as one `InstancedMesh` |
| **Fill-ordered crowd** | Fans are sorted by fill order, so the draw count matches the crowd level; an empty stand costs nothing |
| **Shader-based highlights** | Zone hover and selection are handled in the seat material's shader through uniforms, without rebuilding geometry |
| **No asset downloads** | All models and textures are generated at start-up; the only external files are the bundled web fonts |
| **No React re-renders while scrolling** | Scroll updates a plain object read in the render loop; React state changes only when the active chapter changes |
| **Lazy loading** | The 3D experience is loaded with `React.lazy` after the fonts used on canvas textures are ready |
| **Code splitting** | Vite splits Three.js, the React Three Fiber stack and the animation libraries into separate cacheable chunks |
| **Cheaper materials** | Lambert materials are used for distant and numerous objects (ground, city, crowd) |

## Responsive Design

- **Portrait and narrow screens** (`max-aspect-ratio: 1/1` or `max-width: 760px`): chapter text moves to the bottom of the screen over a gradient, and the header navigation collapses to the Book button. The zone list becomes a five-column grid and the chapter rail moves to the top right.
- **Portrait camera shots**: every chapter has portrait-specific overrides. The camera pulls back, the frame shifts and the seat map turns lengthwise to fit tall screens.
- **Touch devices**: pointer parallax is disabled on coarse pointers, and Lenis touch scrolling is tuned for mobile.
- **Viewport units and safe areas**: the stage uses `100lvh`, and bottom content respects `env(safe-area-inset-bottom)`.
- **Reduced motion**: with `prefers-reduced-motion`, smooth scrolling is turned off and CSS transitions and animations are removed.

## Security

- KOURIX is a **static, client-side application** with no back-end, no database, no authentication and no API calls.
- The booking flow is a **demonstration only**: no payment is taken and no personal or payment data is collected, stored or sent anywhere. The dialog states this to the user.
- No third-party scripts, trackers or remote assets are loaded at runtime; fonts are bundled through Fontsource.
- Developer handles (`window.__kourix`, `window.__r3f`) are only attached in development builds (`import.meta.env.DEV`).
- For deployment, serve the `dist/` folder over HTTPS and keep dependencies up to date with `npm audit`.

## Future Improvements

- Connect the booking flow to a real ticketing back-end with match schedules and live seat availability.
- Add seat-level selection inside each zone, beyond the current ten zones.
- Add spatial stadium audio (crowd ambience and chants) with a mute control.
- Offer Arabic and French translations alongside English.
- Add stored screenshots, a video walkthrough and automated visual regression tests.
- Load optional higher-detail models for close-up shots on high-end devices.

## Author

Dhia Eddine Saied - Full Stack Developer and UI/UX Designer

* GitHub: [@dhiasaied](https://github.com/dhiasaied)
* LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia)
* TikTok: [@devdhia](https://www.tiktok.com/@devdhia)

## License

© Dhia Eddine Saied — All Rights Reserved.
