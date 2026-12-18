# Shubham Sutar — immersive portfolio starter

A responsive, black-background portfolio with original CSS and canvas effects. The visual direction takes inspiration from React Bits-style animated backgrounds, Hugging Face's model-card and community surfaces, and 21st.dev's component-gallery energy. It does not load those sites' code or external assets.

Built with plain HTML, CSS, and JavaScript; no build step or third-party runtime dependencies.

## Run locally

From this folder:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then open `http://localhost:4173`.

## Customize before publishing

Some profile, project, writing, and experience details remain editable demo copy. Update:

- `index.html`: name/title, bio, socials, location copy, and visible contact email.
- `app.js`: case studies, experience, articles, skills, tools, guestbook pins, email destination, and project preview/source actions.
- `immersive.css`: the fixed Hyper-first accent tokens near the top (`--accent`, `--accent-2`, `--accent-3`, and `--accent-4`) and visual treatments — ultraviolet and hot magenta lead, with Oceanic teal and electric blue as supporting accents. The canvas stays black; accents remain a fixed design treatment, not a user-operated switcher.
- The hero and About section use abstract CSS art rather than a placeholder face. Add your own portrait only if you want one.

The project Preview / Source actions intentionally show a reminder until you supply real URLs. The visible email is a placeholder until you replace it with your preferred address.

## Included interactions

- Immersive hero with original canvas particles and a procedural 3D wave-loop sculpture that tilts with the pointer
- Fixed Shape Waves-inspired perspective mesh with pointer ripples, plus an extruded 3D footer signature for Shubham Sutar; motion pauses in hidden tabs and becomes a still composition for reduced-motion preferences
- Fine-pointer-only hover cursor: a spring-following ring and dot morph into contextual VIEW / READ / ORBIT labels; text fields, touch devices, keyboard navigation, and reduced-motion users retain native cursor behavior
- Centered floating navigation island with a More dropdown, Book a Call link, and separate circular search dialog
- Responsive mobile navigation, active-section state, scroll progress, and reveal-on-scroll
- Filterable skills, selected work, and tool lists with local brand SVGs beside recognizable technologies and tools
- Project-stack and daily-driver logos; the `brandLogoMap` in `app.js` maps names to files under `assets/brands/`
- Search across projects, notes, skills, tools, experience, and page sections
- Project case-study and article dialogs; searchable writing list
- Live Mumbai clock with timezone comparison
- Guestbook form saved locally in the current browser only
- Contact form that opens the visitor's email application (no backend)
- Copy-email action and accessible toast feedback
- Responsive layouts and reduced-motion support

## Visual references

The custom effects were informed by these public references, without copying their source code or loading a third-party runtime:

- [React Bits Shape Waves](https://reactbits.dev/backgrounds/shape-waves) — wave-field and pointer-splash direction
- [React Bits Custom Cursor](https://pro.reactbits.dev/docs/components/custom-cursor) — morphing ring-and-dot interaction cue
- [Spline Viewer documentation](https://docs.spline.design/exporting-your-scene/web/exporting-as-spline-viewer) — published-scene and performance guidance
- [Hugging Face 3D asset dataset](https://huggingface.co/datasets/ccore/ThreeJS-3D-GLB-Assets) — reviewed as a possible GLB source; the portfolio keeps its abstract mesh local rather than embedding an unrelated asset

A specific Spline scene can be swapped in when an approved, published `.splinecode` URL is available. A shared guestbook or server-side contact form needs a backend service.
