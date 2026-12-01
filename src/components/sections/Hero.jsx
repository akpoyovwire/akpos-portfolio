import React, { useState } from "react"
import { motion } from "framer-motion"
import { Mail, Github, Linkedin, ChevronDown } from "lucide-react"
import { FaMedium } from "react-icons/fa"
import WaterRipple from "../effects/WaterRipple"
import HeroFingerWater from "../effects/HeroFingerWater"
import { HERO_IMAGE, HERO_VIDEO, HERO_USE_VIDEO } from "../../preload"

/*
  Hero animations - why they are CSS keyframes now

  1) AKPOYOVWIRE typing. Before, Framer Motion animated the heading's WIDTH
     from 0 to "fit-content" and its border colour forever. Width forces the
     browser to re-do layout on every frame, and the colour blink repaints
     forever - all on the main thread, right next to a playing video and the
     water ripple. Now the text is revealed with TRANSFORMS ONLY: a clipping
     window slides in from the left while the text inside slides the opposite
     way by exactly the same amount, so the text stays put and the window
     uncovers it left to right. Transforms run on the compositor, so the
     reveal stays smooth even when the main thread is busy.
     The caret rides on the window's right edge and blinks with opacity.

  2) profile.jpg is assembled like a jigsaw puzzle. The photo is cut into 8
     real jigsaw-shaped pieces (4 columns x 2 rows, with tabs and sockets).
     Each piece is the full photo clipped by a static SVG path. The pieces
     simply appear in their own slots one after another (a quick fade with a
     tiny pop), like a jigsaw being fitted together piece by piece.
     Only transform and opacity are animated, so it stays on the compositor.
     Every piece is also trimmed by a static circle clip on its image, so the
     outer edge of each piece is already an arc of the final 360 circle (no
     square corners while flying in). When the last piece locks, the pieces
     are swapped for one plain round image so there are no hairline seams,
     then the gentle pulse starts.
*/
const HERO_CSS = `
/* the hero is as tall as the VISIBLE screen (svh). 100vh on a phone counts the area under the address bar too,
   so the hero was taller than the screen and the profile picture sat half below the fold. svh never changes
   while scrolling, so About's pin still lines up. */
/* exactly one screen tall (not min-height), so content can never stretch the hero past the screen. The 32rem floor only matters on very short landscape phones. */
.hero-section { height: 100vh; height: 100svh; min-height: 32rem; }
.hero-name-window {
  position: relative;
  display: inline-block;
  overflow: hidden;
  will-change: transform;
    padding-bottom: 0.25em;   /* gives the Y's tail room inside the clipping window */
  margin-bottom: -0.25em;   /* cancels the extra height so nothing else shifts */
  animation: hero-name-window 2s cubic-bezier(0.65, 0, 0.35, 1) both;
}
.hero-name-text {
  display: inline-block;
  padding-right: 0.4rem; /* room for the caret */
  will-change: transform;
  animation: hero-name-text 2s cubic-bezier(0.65, 0, 0.35, 1) both;
}
.hero-name-caret {
  position: absolute;
  top: 0;
  right: 0;

  width: 4px;
  bottom: 0.25em;
  background: #E4572E;
  animation: hero-caret-blink 1s linear 2s infinite;
}
@keyframes hero-name-window { from { transform: translateX(-100%); } to { transform: translateX(0); } }
@keyframes hero-name-text   { from { transform: translateX(100%);  } to { transform: translateX(0); } }
@keyframes hero-caret-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }

/* ---- profile: 8 jigsaw pieces locking together ---- */
.hero-puzzle {
  position: relative;
  width: 100%;
  height: 100%;
}
.hero-piece {
  position: absolute;
  inset: 0;
  transform-origin: var(--ox) var(--oy);
  will-change: transform, opacity;
  animation: hero-piece-in 0.45s ease-out both;
  animation-delay: calc(0.3s + var(--d));
}
.hero-piece img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  user-select: none;
  pointer-events: none;
  /* the jigsaw clip is on .hero-piece; this circle trims the outer edge so
     every piece carries the round corner of the final 360 circle */
  clip-path: circle(50% at 50% 50%);
}
/* each piece simply appears in its own slot: a quick fade with a tiny pop. Transform + opacity only. */
@keyframes hero-piece-in {
  0%   { transform: scale(0.9); opacity: 0; }
  100% { transform: scale(1);   opacity: 1; }
}

/* gentle breathing once assembled; starts right after the last piece appears (0.3s + 1.75s delay + 0.45s) */
.hero-pulse { animation: hero-pulse 1.6s ease-in-out 2.5s infinite; }
@keyframes hero-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.85); } }

/* ---- tagline: same font as the nav bar (Space Grotesk, caps, tracked). Each word reacts on hover.
   Only transform / opacity / colour change, so it stays on the compositor and never touches layout. ---- */
.hero-tag {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  column-gap: 0.75em;
  row-gap: 0.2em;
  max-width: 92vw;
  font-family: 'Space Grotesk', 'Helvetica Neue', Arial, sans-serif;
  font-weight: 500;
  font-size: clamp(0.85rem, 0.55rem + 1.3vw, 1.6rem);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1.2;
  color: #EDEDF2;
  text-shadow: 0 2px 14px rgba(0, 0, 0, 0.55);
}
.hero-tag-word {
  position: relative;
  display: inline-block;
  padding-bottom: 0.2em;
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.25s ease, color 0.25s ease;
}
/* the orange underline sweeps in from the left (scaleX, so no layout) */
.hero-tag-word::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0.14em; /* the tracking adds space after the last letter */
  bottom: 0;
  height: 2px;
  background: #E4572E;
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}
/* hover only on real mice: a tap would leave "hover" stuck on a phone */
@media (hover: hover) and (pointer: fine) {
  .hero-tag:hover .hero-tag-word { opacity: 0.45; }
  .hero-tag .hero-tag-word:hover { opacity: 1; color: #fff; transform: translateY(-5px) scale(1.07); }
  .hero-tag .hero-tag-word:hover::after { transform: scaleX(1); }
}

/* ---- contact icons: a soft "I'm here" pulse behind each one, rippling across the row ----
   --pulse is the icon's colour as "r,g,b", --i its position (0..3). Transform + opacity only. */
.hero-icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 9999px;
}
.hero-icon > svg { position: relative; z-index: 1; }
.hero-icon::before,
.hero-icon::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  animation-delay: calc(var(--i) * 0.35s);
}
.hero-icon::before {
  background: radial-gradient(circle, rgba(var(--pulse), 0.5) 0%, rgba(var(--pulse), 0.16) 45%, rgba(var(--pulse), 0) 70%);
  animation: hero-glow 2.8s ease-in-out infinite;
}
.hero-icon::after {
  border: 1.5px solid rgba(var(--pulse), 0.6);
  animation: hero-ring 2.8s ease-out infinite;
}
@keyframes hero-glow {
  0%, 100% { transform: scale(0.85); opacity: 0.35; }
  50%      { transform: scale(1.25); opacity: 1; }
}
@keyframes hero-ring {
  0%       { transform: scale(0.8); opacity: 0.7; }
  80%, 100% { transform: scale(1.6); opacity: 0; }
}

/* ---- down arrow (same look as the footer's): click glides to About ---- */
.hero-down {
  position: absolute;
  bottom: calc(1.25rem + env(safe-area-inset-bottom, 0px));
  left: 50%;
  margin-left: -1.5rem;
  z-index: 10;
  display: grid;
  place-items: center;
  width: 3rem;
  height: 3rem;
  padding: 0;
  color: #fff;
  background: rgba(31, 30, 36, 0.6);
  border: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 9999px;
  touch-action: manipulation;
  animation: hero-nudge 1.8s ease-in-out infinite;
  transition: background 0.25s ease;
}
@media (min-width: 768px) {
  .hero-down { width: 3.5rem; height: 3.5rem; margin-left: -1.75rem; bottom: calc(1.75rem + env(safe-area-inset-bottom, 0px)); }
}
.hero-down::after {
  content: "";
  position: absolute;
  inset: -2px;
  border: 2px solid rgba(255, 255, 255, 0.6);
  border-radius: inherit;
  pointer-events: none;
  animation: hero-down-ring 1.8s ease-out infinite;
}
.hero-down:hover { background: rgba(31, 30, 36, 0.85); }
.hero-down:focus-visible { outline: 2px solid #4fa3d1; outline-offset: 3px; }
@keyframes hero-nudge { 50% { transform: translateY(6px); } }
@keyframes hero-down-ring {
  0%   { transform: scale(1);   opacity: 0.7; }
  100% { transform: scale(1.7); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .hero-name-window, .hero-name-text, .hero-name-caret,
  .hero-piece, .hero-puzzle, .hero-pulse,
  .hero-icon::before, .hero-icon::after,
  .hero-down, .hero-down::after { animation: none !important; }
  .hero-tag-word, .hero-tag-word::after { transition: none; }
}
`

const PROFILE_SRC = "/images/profile.jpg"

// 4 columns x 2 rows = 8 pieces. Shapes are drawn in 0..1 units so they scale with the box.
const COLS = 4, ROWS = 2, S = 0.8
const f = (n) => +n.toFixed(4)

// one edge of a piece; s = +1 tab out, -1 socket in, 0 = straight (outer border)
function edge(px, py, qx, qy, s) {
  if (!s) return `L${f(qx)} ${f(qy)} `
  const len = Math.hypot(qx - px, qy - py)
  const ux = (qx - px) / len, uy = (qy - py) / len
  const nx = uy, ny = -ux
  const mx = (px + qx) / 2, my = (py + qy) / 2
  const p = (u, v) => `${f(mx + ux * u * S + nx * s * v * S)} ${f(my + uy * u * S + ny * s * v * S)}`
  return (
    `L${p(-0.04, 0)} ` +
    `C${p(-0.03, 0.03)} ${p(-0.07, 0.04)} ${p(-0.065, 0.08)} ` +
    `C${p(-0.06, 0.115)} ${p(-0.02, 0.12)} ${p(0, 0.12)} ` +
    `C${p(0.02, 0.12)} ${p(0.06, 0.115)} ${p(0.065, 0.08)} ` +
    `C${p(0.07, 0.04)} ${p(0.03, 0.03)} ${p(0.04, 0)} ` +
    `L${f(qx)} ${f(qy)} `
  )
}

function piecePath(c, r) {
  const x0 = c / COLS, x1 = (c + 1) / COLS, y0 = r / ROWS, y1 = (r + 1) / ROWS
  const bottomOf = (cc) => (cc % 2 ? 1 : -1)              // edge between row 0 and row 1
  const rightOf = (cc, rr) => ((cc + rr) % 2 ? 1 : -1)    // edge between col cc and cc+1
  const top = r === 0 ? 0 : -bottomOf(c)
  const bottom = r === ROWS - 1 ? 0 : bottomOf(c)
  const right = c === COLS - 1 ? 0 : rightOf(c, r)
  const left = c === 0 ? 0 : -rightOf(c - 1, r)
  return (
    `M${f(x0)} ${f(y0)} ` +
    edge(x0, y0, x1, y0, top) +
    edge(x1, y0, x1, y1, right) +
    edge(x1, y1, x0, y1, bottom) +
    edge(x0, y1, x0, y0, left) +
    "Z"
  )
}

// The order the pieces appear in: [col, row]. Scattered on purpose so it reads like
// someone fitting a jigsaw together piece by piece.
const PIECES = [
  [1, 0],
  [2, 1],
  [0, 0],
  [3, 1],
  [2, 0],
  [0, 1],
  [3, 0],
  [1, 1], // keep LAST: it is the final piece and triggers the swap to the plain image
].map(([c, r], i) => ({
  c, r,
  d: i * 0.25,
  path: piecePath(c, r),
  ox: ((c + 0.5) / COLS) * 100,
  oy: ((r + 0.5) / ROWS) * 100,
}))

const TAGLINE = ["Build.", "Secure.", "Innovate.", "Educate."]

// "pulse" is the glow colour as r,g,b (the icon's own colour, brightened where it would be too dark on the picture)
const CONTACTS = [
  { label: "Email", icon: <Mail size={20} color="#D14836" />, href: "mailto:ogbonakposfficial@gmail.com", slideFrom: "top", pulse: "209,72,54" },
  { label: "GitHub", icon: <Github size={20} color="#FFFFFF" />, href: "https://github.com/akpoyovwire", slideFrom: "bottom", pulse: "255,255,255" },
  { label: "LinkedIn", icon: <Linkedin size={20} color="#0A66C2" />, href: "https://www.linkedin.com/in/akpoyovwire", slideFrom: "top", pulse: "70,150,235" },
  { label: "Medium", icon: <FaMedium size={22} color="#FFFFFF" />, href: "https://medium.com/@dahgrate", slideFrom: "bottom", pulse: "255,255,255" },
]

// Down arrow: asks App's Lenis for a smooth glide to #about. If nothing handles the event, fall back to the browser's own.
function goAbout() {
  const ev = new CustomEvent("lenis:scroll-to", { detail: { id: "about" }, cancelable: true })
  if (window.dispatchEvent(ev)) document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })
}

export default function Hero(){
    // true once the puzzle has finished assembling: swap the 8 pieces for one plain image
    const [unfolded, setUnfolded] = useState(
  () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
)

    return(
        <>
<style>{HERO_CSS}</style>

{/* minHeight is 100vh, NOT 100dvh, on purpose. On a phone 100dvh changes
    whenever the browser's address bar hides/shows (~56px), so this section
    changed height after About's pin had already been measured. About then
    pinned ~56px too early and its transparent stage showed the bottom of
    this hero behind it. 100vh is the fixed large-screen height on mobile, so
    the hero never resizes while scrolling and the pin lines up exactly. */}
<motion.section
  id="home"
  initial="hidden"
  animate="visible"
  className="hero-section relative px-5 sm:px-6 pt-24 pb-28 md:pt-28 md:pb-32 text-center flex flex-col items-center justify-center overflow-hidden"
>
 
     {/* VIDEO BACKGROUND with water ripples */}
   <WaterRipple src={HERO_USE_VIDEO ? HERO_VIDEO : HERO_IMAGE} type={HERO_USE_VIDEO ? "video" : "image"} />

  {/* Overlay for darkness */}
  <div className="absolute inset-0 bg-black/40"></div>
  {/* realistic finger-through-water, hero only (the normal WaterTrail stays quiet over the hero) */}
  <HeroFingerWater />
   {/* PROFILE PICTURE (bottom left) - assembled like a jigsaw puzzle */}
  <motion.a
    href="https://www.linkedin.com/in/akpoyovwire"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Akpoyovwire on LinkedIn"
    className="absolute bottom-4 left-4 md:bottom-6 md:left-6 z-10 block"
    whileTap={{ scale: 0.92 }}
  >
   <div className="hero-pulse w-16 h-16 md:w-28 md:h-28 cursor-pointer">
  {unfolded ? (
    <img
      src={PROFILE_SRC}
      alt="Akpoyovwire"
      className="w-full h-full rounded-full object-cover shadow-lg"
    />
  ) : (
    <div
      className="hero-puzzle"
      role="img"
      aria-label="Akpoyovwire"
      onAnimationEnd={(e) => {
        if (e.target.dataset.last) setUnfolded(true)
      }}
    >
      {/* jigsaw outlines. Don't use display:none here, some browsers then ignore the clip paths */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          {PIECES.map((p, i) => (
            <clipPath key={i} id={`hero-jig-${i}`} clipPathUnits="objectBoundingBox">
              <path d={p.path} />
            </clipPath>
          ))}
        </defs>
      </svg>

      {PIECES.map((p, i) => (
        <div
          key={i}
          className="hero-piece"
          data-last={i === PIECES.length - 1 ? "1" : undefined}
          style={{
            clipPath: `url(#hero-jig-${i})`,
            "--ox": `${p.ox}%`,
            "--oy": `${p.oy}%`,
            "--d": `${p.d}s`,
          }}
        >
          <img src={PROFILE_SRC} alt="" draggable="false" />
        </div>
      ))}
    </div>
  )}
</div>
  </motion.a>

<h2
  aria-label="AKPOYOVWIRE"
  className="over-the-rainbow-regular mb-2 pb-4 leading-[1.35] overflow-hidden whitespace-nowrap relative text-[#EDEDF2]"
  style={{ fontSize: "clamp(2.25rem, min(11vw, 15svh), 6rem)" }}
>
  <span className="hero-name-window" aria-hidden="true">
    <span className="hero-name-text">AKPOYOVWIRE</span>
    <span className="hero-name-caret" />
  </span>
</h2>

  {/* Tagline: nav-bar font, bigger, every word reacts on hover (see .hero-tag in HERO_CSS) */}
  <motion.p
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 2, duration: 1 }}
    className="hero-tag relative mb-5 md:mb-7"
  >
    {TAGLINE.map((word, i) => (
      <span key={word} className="hero-tag-word">{word}</span>
    ))}
  </motion.p>

  {/* Floating Contact Icons with entrance, each with a soft pulse behind it */}
  <motion.div className="relative z-10 flex gap-0">
    {CONTACTS.map((link, idx) => (
      <motion.a
        key={link.label}
        href={link.href}
        aria-label={link.label}
        {...(link.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        initial={{ opacity: 0, y: link.slideFrom === "top" ? -50 : 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        viewport={{ once: false, amount: 0.4 }}
        whileHover={{ scale: 1.1 }}
      >
        <motion.div
          className="hero-icon"
          style={{ "--pulse": link.pulse, "--i": idx }}
          animate={{ y: [0, -5, 0] }}
          transition={{
            duration: 2,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        >
          {link.icon}
        </motion.div>
      </motion.a>
    ))}
  </motion.div>

  {/* Down arrow, bottom centre: glides to the About section */}
  <button type="button" className="hero-down" aria-label="Scroll down to About" onClick={goAbout}>
    <ChevronDown size={26} aria-hidden="true" />
  </button>
</motion.section>

        </>
    )
}