# DUM & EMBER

A cinematic single-page restaurant site built with Vite, React, TypeScript, Tailwind CSS, GSAP, React Three Fiber, drei, and Framer Motion.

## Run locally

Use Node.js 22 LTS or a compatible newer version.

```bash
npm install
npm run dev
```

Open the URL printed by Vite. Use `npm run build` for the production build and `npm run preview` to serve `dist` locally. Deploy the contents of `dist` to a static host.

## Intro and hero

Set `INTRO_MODE` in `src/config.ts` to `'video'` or `'webgl'`. Video mode is the default. It uses a 9.35-second edit of the supplied clip, fades through a matching still and hands off to a still closing frame with procedurally rising steam. If the intro video or its poster cannot load, the site switches to WebGL mode.

The WebGL mode uses the labels in `src/scenes/timeline.ts`. Its timeline drives the hen and pot rigs, instanced debris, shockwave, attraction, and hero crossfade through a single mutable shot state.

| Label | Time | Beat |
| --- | --- | --- |
| `ember` | 0 s | Ember haze and spice dust |
| `hen` | 1 s | Faceted hen and masked letter reveal |
| `blast` | 3.5 s | Flash, shockwave, camera movement and debris |
| `reassemble` | 6 s | Vortex settles into a copper handi and the lid lifts |
| `heroLock` | 8 s | The handi dissolves into the hero photograph through 9 s |

The intro plays once per browser tab session. Skip Intro records the same session preference as completing it. Use a new private tab or clear the `dum-and-ember-intro` sessionStorage key to replay it. The picture-timed soundtrack plays by default. When a browser blocks audible autoplay, the intro starts muted. A click or keypress on the scene can restore sound during playback. The intro mixes the supplied clip with close-up cooking foley. Scrolling past the opening hands control to the page immediately. Reduced-motion settings skip the intro, preserve the hero still, and disable particles and parallax. Smaller or lower-core devices run fewer instances and a lower canvas DPR. Offscreen and hidden-tab rendering pauses.

## Mobile layouts

Phones and portrait tablets up to 1024 CSS pixels wide play a 720 × 1280 (9:16) intro, with a matching portrait poster. The framing follows the title, spice burst and handi reveal. Turning the phone during playback keeps the full frame visible and preserves the current playback position. Wide screens use the landscape cut. Both cuts share the same timing and cooking soundtrack. When replacing the film, update both MP4 files and their posters. Small screens also receive a compact animated diner. The responsive stylesheet handles safe-area spacing, compact navigation, hero crops, touch controls and the reservation form.

## Signature table

Native page scrolling turns a photographed rosewood platter in CSS perspective. The nearest plate rises and enlarges as it passes the picker. When scrolling pauses, the nearest plate settles at the pointer and the detail portrait updates. Each plate, the arrow controls and the dish selector can be operated by keyboard. Reduced motion uses direct selection.

## Customize

- Edit `src/config.ts` for brand, location, hours, menu, asset paths, booking, ordering and social links. The visible brand and the document title use that config. Update the static SEO metadata in `index.html` as part of a rebrand.
- Edit CSS variables in `src/styles.css` for palette, heading and body fonts. Replace the bundled local WOFF2 files and update the font-face declarations when choosing new fonts. The basic reveal duration is 0.7 seconds, with longer 0.85–1.4 second image and hero transitions. GSAP uses the labeled timeline for cinematic timing.
- Keep filenames when swapping media in `public/assets`, or update the corresponding references. Food and kitchen stills are deliberately named and compressed as WebP.
- Set `orderUrl` to your ordering page. The placeholder order links lead to the on-page menu. Set `mapUrl` to an embeddable map URL and populate `socials` to display the links.
- To enable bookings, set `reservationUrl` to a same-origin endpoint or a CORS-enabled endpoint that accepts JSON with `name`, `phone`, `date`, `time` and `guests`. A successful HTTP response should indicate that the request was accepted. Enforce validation, available slots and duplicate handling on the server. Without an endpoint the form validates in preview mode. Replace the sample hours, prices, location and testimonials before launch.

## Replaceable assets

| File | Use |
| --- | --- |
| `intro.mp4`, `intro-mobile.mp4`, `intro-poster.jpg`, `intro-mobile-poster.jpg` | Landscape and portrait intro videos and their opening frames |
| `hero-still.webp` | Closing frame matched to the intro, including its chicken-leg garnish. |
| `sealed-handi.webp`, `story-lid.mp4` | Poster and scroll-scrubbable lid lift |
| `kitchen-fire.webp` | Chef’s Table and gallery photograph |
| `chicken-dum.webp`, `mutton-dum.webp`, `vegetable-dum.webp`, `egg-biryani.webp`, `paneer-dum.webp`, `royal-combo.webp` | Menu, ingredients and gallery placeholders |
| `rosewood-turntable.webp` | Photographic tabletop texture |
| `telugu-diner.webp`, `telugu-diner-motion.webp`, `telugu-diner-small.webp` | Still and animated versions of the Telugu diner vignette. Reduced motion uses the still. |
| `grain.webp` | Decorative grain layer |

For final production, supply restaurant photography, a color-matched intro and hero still, a textured copper handi GLB with a separate lid node if replacing the procedural rig, compressed PBR textures, and cleared sound stems if replacing the source soundtrack.

## Asset generation

The built-in image generator produced the photo placeholders. The supplied clip was used for the opening scene and extracted hero and story assets.

**Menu photo prompt**

> Landscape 3:2 photographic contact sheet of SIX equal rectangular tiles in exact 3 columns x 2 rows, edge to edge, absolutely no gutters or typography. Premium Hyderabadi restaurant editorial photography, dramatic low-key amber lighting, matte black backgrounds. Top left overhead chicken dum biryani in hammered copper bowl, top center mutton biryani in dark ceramic bowl, top right saffron vegetable biryani and herbs. Bottom left egg biryani with split boiled eggs, bottom center paneer biryani with charred paneer cubes, bottom right royal biryani feast with chutneys, copper dishes and raita. Each tile independently composed with central subject and tight food styling. Realistic, appetizing texture, warm film grain.

**Kitchen photo prompt**

> Photoreal landscape 16:9 editorial still for a premium Hyderabadi dum biryani restaurant website. Close low-angle shot of a weathered copper handi with a sealed lid surrounded by warm licking wood fire in a dark restaurant kitchen. A chef's hands and linen apron subtle at right, smoke above, rich black shadows, selective warm amber illumination, textured historic cooking vessel. Keep left dark for overlaid website copy. No text, no logos. Cinematic restrained film grain.

**Dining vignette**

> Photoreal miniature dining vignette isolated on genuine transparent background, landscape square-ish composition. One Telugu man about 40 in a clean ivory panche (traditional dhoti), cream long kurta and slim gold-bordered kanduva over shoulder, seated on a low wooden stool at a low carved teak dining table, just about to bite a roasted chicken drumstick held in his right hand, small brass plate of biryani on a banana leaf on the table. Natural candid posture, friendly, understated, three-quarter view facing to the left so he looks inward from a website lower-right corner. Full silhouette of person and table in frame, soft amber side light, high-quality realistic 3D collectible diorama finish, anatomically believable hands. No lettering, no logo, no frame or ground plane.

**Intro garnish**

> Single photoreal roasted Hyderabadi chicken drumstick, appetizing deep brown masala with golden amber highlights, chunky meat on right and short exposed bone angling toward upper left. Isolated product cutout on genuine transparent background, close framing, horizontal composition, no plate no shadow backdrop, no sauce drips outside silhouette, no text. Match cinematic warm black-and-copper biryani film lighting.

**Tabletop**

> Top-down orthographic photograph of an empty round antique polished Indian rosewood serving turntable filling a square frame, centered circle. Rich medium walnut brown wood with beautiful natural flowing grain and bookmatched panels, subtle handmade brass inlay double rings near edge, a small circular engraved brass flower medallion at exact center. Thin brass rim. Soft even overhead lighting so it can be rotated on a website. No food, no plates, no utensils, no type, no props. Table surface only; very dark brown background outside the circle.
