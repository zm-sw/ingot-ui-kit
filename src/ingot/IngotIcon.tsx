import type { ReactNode } from "react";

// Development-only warnings read a bundler's flag, and ``ImportMeta`` has
// no ``env`` unless the consumer's tsconfig happens to include the
// bundler's types — so their typecheck failed inside our source, on a file
// they never wrote. The cast says what we expect and tolerates not finding
// it: no flag means "not a development build", so a production bundle
// stays silent rather than warning at every render.
//
// Deliberately NOT extracted into a shared helper. Two of these three
// files are imported by nearly every primitive, so a shared module would
// force a version bump on twenty-one doc pages for a change that alters
// nothing anyone can see — and a version that moves for that stops meaning
// "behaviour changed".
const DEV = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true;


/**
 * The kit's icon layer — the interface set.
 *
 * Geometry comes from the Ingot v0.1 design handoff and — for the mail
 * five, the star, the archive and the three dots — from the Mail screen
 * design drawn by the same hand. The technique is the handoff's:
 * viewBox 24×24, ``fill="none"``, ``stroke="currentColor"``, width 1.6
 * with named exceptions, round caps and joins. An icon therefore takes
 * its colour from the parent's ``color`` and scales with ``size`` — no
 * palette of its own.
 *
 * Fill is ONE named exception in the set: ``star-filled``. It may only
 * exist as ``currentColor`` and only as a second SHAPE to a stroked glyph
 * that carries state — two shapes read in greyscale, two colours do not.
 * Decorative or multi-colour fills do not belong in the set.
 *
 * **Do not draw a new icon inline.** Before this file the product had
 * five unrelated islands of icons plus a close cross painted straight
 * into the modal's body. New usage goes through the kit: if a glyph is
 * missing, add it here — not to your own file.
 *
 * Production operations are NOT here. They have their own set and their
 * own rules (``IngotOpIcon``): their key is stored by the backend and an
 * icon without the operation's name is a riddle, not a label.
 *
 * ``Arrow`` and ``X`` from the handoff got no key of their own — their
 * geometry is character for character the same as ``ArrowRight`` and
 * ``Close``, so they would be two names for one thing and call sites
 * would split by who found which first.
 */

/**
 * A glyph is only the inside of the ``<svg>``. The envelope (viewBox,
 * stroke, size, accessibility) is composed by ``IngotIcon`` so those rules
 * cannot be bypassed by accident on one icon.
 */
const GLYPHS = {
  // --- actions and file transfer ---
  "upload": (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1={12} y1={3} x2={12} y2={15} />
    </>
  ),
  "download": (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1={12} y1={15} x2={12} y2={3} />
    </>
  ),
  "save": (
    <>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </>
  ),
  "share": (
    <>
      <circle cx={18} cy={5} r={3} />
      <circle cx={6} cy={12} r={3} />
      <circle cx={18} cy={19} r={3} />
      <line x1={8.59} y1={13.51} x2={15.42} y2={17.49} />
      <line x1={15.41} y1={6.51} x2={8.59} y2={10.49} />
    </>
  ),
  "copy": (
    <>
      <rect x={9} y={9} width={13} height={13} rx={2} />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  "trash": (
    <>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </>
  ),
  "archive": (
    <>
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x={1} y={3} width={22} height={5} />
      <line x1={10} y1={12} x2={14} y2={12} />
    </>
  ),
  // --- state ---
  "check": <polyline points="20 6 9 17 4 12" />,
  "alert": (
    <>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1={12} y1={9} x2={12} y2={13} />
      <line x1={12} y1={17} x2={12.01} y2={17} />
    </>
  ),
  "info": (
    <>
      <circle cx={12} cy={12} r={10} />
      <line x1={12} y1={16} x2={12} y2={12} />
      <line x1={12} y1={8} x2={12.01} y2={8} />
    </>
  ),
  "star": <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  // The only fill in the set, and an exception with a reason. A starred
  // thread differed from an unstarred one by colour alone, and the
  // yellow/grey pair is exactly the one colour blindness erases most; a
  // screen reader has ``aria-pressed``, but a sighted colour-blind user
  // never hears it. A second SHAPE reads in greyscale too.
  //
  // The conditions under which a fill belongs in the set are held by the
  // Limits section of the doc page: only ``currentColor``, only as a second
  // shape to an existing stroked glyph that carries state. No decorative
  // fills.
  "star-filled": (
    <polygon
      points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
      fill="currentColor"
    />
  ),
  "shield": <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  "bolt": <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
  // --- arrows and navigation ---
  "arrow-right": (
    <>
      <line x1={5} y1={12} x2={19} y2={12} />
      <polyline points="12 5 19 12 12 19" />
    </>
  ),
  "chevron-down": <polyline points="6 9 12 15 18 9" />,
  "chevron-right": <polyline points="9 18 15 12 9 6" />,
  "close": (
    <>
      <line x1={18} y1={6} x2={6} y2={18} />
      <line x1={6} y1={6} x2={18} y2={18} />
    </>
  ),
  // --- arithmetic ---
  "plus": (
    <>
      <line x1={12} y1={5} x2={12} y2={19} />
      <line x1={5} y1={12} x2={19} y2={12} />
    </>
  ),
  "minus": <line x1={5} y1={12} x2={19} y2={12} />,
  // --- domain and interface objects ---
  "truck": (
    <>
      <rect x={1} y={7} width={13} height={10} rx={1} />
      <path d="M14 10h4l3 3v4h-7z" />
      <circle cx={5.5} cy={18} r={2} />
      <circle cx={17.5} cy={18} r={2} />
    </>
  ),
  "clock": (
    <>
      <circle cx={12} cy={12} r={10} />
      <polyline points="12 6 12 12 16 14" />
    </>
  ),
  "lock": (
    <>
      <rect x={3} y={11} width={18} height={11} rx={2} />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  "file": (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </>
  ),
  "paperclip": <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />,
  "phone": <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z" />,
  "mail": (
    <>
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22 6 12 13 2 6" />
    </>
  ),
  "chat": <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  // --- mail ---
  //
  // ``mail`` and ``chat`` above are about the channel; these five are about
  // what is done with a message. The inbox has its own glyph because "a
  // folder of mail" and "an envelope" mean two different things in one
  // interface.
  "inbox": (
    <>
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </>
  ),
  "send": (
    <>
      <path d="M22 2L11 13" />
      <path d="M22 2l-7 20-4-9-9-4 20-7z" />
    </>
  ),
  "reply": (
    <>
      <polyline points="9 17 4 12 9 7" />
      <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
    </>
  ),
  "forward": (
    <>
      <polyline points="15 17 20 12 15 7" />
      <path d="M4 18v-2a4 4 0 0 1 4-4h12" />
    </>
  ),
  "tag": (
    <>
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1={7} y1={7} x2={7.01} y2={7} />
    </>
  ),
  // --- people and companies ---
  "user": (
    <>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx={12} cy={7} r={4} />
    </>
  ),
  "building": (
    <>
      <rect x={4} y={3} width={16} height={18} rx={1.5} />
      <path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M10 21v-4h4v4" />
    </>
  ),
  "map": (
    <>
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1={8} y1={2} x2={8} y2={18} />
      <line x1={16} y1={6} x2={16} y2={22} />
    </>
  ),
  "grid": (
    <>
      <rect x={3} y={3} width={7} height={7} />
      <rect x={14} y={3} width={7} height={7} />
      <rect x={14} y={14} width={7} height={7} />
      <rect x={3} y={14} width={7} height={7} />
    </>
  ),
  "list": (
    <>
      <line x1={8} y1={6} x2={21} y2={6} />
      <line x1={8} y1={12} x2={21} y2={12} />
      <line x1={8} y1={18} x2={21} y2={18} />
      <line x1={3} y1={6} x2={3.01} y2={6} />
      <line x1={3} y1={12} x2={3.01} y2={12} />
      <line x1={3} y1={18} x2={3.01} y2={18} />
    </>
  ),
  // The ``list`` bullets are not enough here. The button that opens the
  // navigation is, on a narrow viewport, the only way between screens, and
  // the reader looks for the shape they know — three full lines, not a
  // bulleted list.
  "menu": (
    <>
      <line x1={3} y1={6} x2={21} y2={6} />
      <line x1={3} y1={12} x2={21} y2={12} />
      <line x1={3} y1={18} x2={21} y2={18} />
    </>
  ),
  // --- search and view ---
  "search": (
    <>
      <circle cx={11} cy={11} r={7} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
    </>
  ),
  "zoom-in": (
    <>
      <circle cx={11} cy={11} r={7} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
      <line x1={11} y1={8} x2={11} y2={14} />
      <line x1={8} y1={11} x2={14} y2={11} />
    </>
  ),
  "zoom-out": (
    <>
      <circle cx={11} cy={11} r={7} />
      <line x1={21} y1={21} x2={16.65} y2={16.65} />
      <line x1={8} y1={11} x2={14} y2={11} />
    </>
  ),
  "reset": (
    <>
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
    </>
  ),
  "globe": (
    <>
      <circle cx={12} cy={12} r={10} />
      <line x1={2} y1={12} x2={22} y2={12} />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </>
  ),
  "sliders": (
    <>
      <line x1={4} y1={21} x2={4} y2={14} />
      <line x1={4} y1={10} x2={4} y2={3} />
      <line x1={12} y1={21} x2={12} y2={12} />
      <line x1={12} y1={8} x2={12} y2={3} />
      <line x1={20} y1={21} x2={20} y2={16} />
      <line x1={20} y1={12} x2={20} y2={3} />
      <line x1={1} y1={14} x2={7} y2={14} />
      <line x1={9} y1={8} x2={15} y2={8} />
      <line x1={17} y1={16} x2={23} y2={16} />
    </>
  ),
  "gear": (
    <>
      <circle cx={12} cy={12} r={3} />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  "drag": (
    <>
      <circle cx={9} cy={5} r={1} />
      <circle cx={9} cy={12} r={1} />
      <circle cx={9} cy={19} r={1} />
      <circle cx={15} cy={5} r={1} />
      <circle cx={15} cy={12} r={1} />
      <circle cx={15} cy={19} r={1} />
    </>
  ),
  "more": (
    <>
      <circle cx={5} cy={12} r={1} />
      <circle cx={12} cy={12} r={1} />
      <circle cx={19} cy={12} r={1} />
    </>
  ),
  // --- addition outside the handoff ---
  // --- text formatting (the rich-text editor's toolbar) ---
  "bold": <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />,
  "italic": <path d="M14 5h-4M14 19h-4M14 5l-4 14" />,
  "underline": <path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" />,
  "strikethrough": (
    <path d="M5 12h14M16 6.5C15 5 13.6 4.5 12 4.5c-2.5 0-4 1.3-4 3.2 0 1.4.9 2.4 3 3M8 17.5c1 1.4 2.4 2 4 2 2.6 0 4.2-1.3 4.2-3.3 0-.8-.3-1.5-.9-2.1" />
  ),
  "text-color": <path d="M6 16 12 4l6 12M8.2 12h7.6M4 20h16" />,
  "list-bullets": <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  "list-numbers": (
    <path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1V9M4 15.5c0-.8.7-1.5 1.5-1.5s1.5.6 1.5 1.3c0 1.2-3 1.7-3 3.7h3" />
  ),
  "align-left": <path d="M4 6h16M4 10h10M4 14h16M4 18h10" />,
  "align-center": <path d="M4 6h16M7 10h10M4 14h16M7 18h10" />,
  "align-right": <path d="M4 6h16M10 10h10M4 14h16M10 18h10" />,
  "quote": <path d="M5 5v14M9 8h10M9 12h10M9 16h6" />,
  "link": (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  "table": (
    <>
      <rect x={3} y={4} width={18} height={16} rx={2} />
      <path d="M3 10h18M3 15h18M9 4v16M15 4v16" />
    </>
  ),
  "image": (
    <>
      <rect x={3} y={4} width={18} height={16} rx={2} />
      <path d="M3 16l5-5 4 4 2-2 7 7" />
      <path d="M15 9.5h.01" />
    </>
  ),
  "video": (
    <>
      <rect x={3} y={5} width={18} height={14} rx={2} />
      <path d="M10 9.5v5l4.5-2.5z" />
    </>
  ),
  // --- view and edit ---
  "eye": (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx={12} cy={12} r={3} />
    </>
  ),
  "eye-off": (
    <path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.1 6.1A17.5 17.5 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.9-1.3" />
  ),
  "edit": (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
  "undo": (
    <>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
    </>
  ),
  "redo": (
    <>
      <path d="M15 14l5-5-5-5" />
      <path d="M20 9H10a6 6 0 0 0 0 12h3" />
    </>
  ),
  "refresh": (
    <>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </>
  ),
  "history": (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  "external-link": <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  "maximize": <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  // --- lists, tables and boards ---
  "filter": <path d="M3 5h18l-7 8.5V19l-4 2v-7.5z" />,
  "pin": (
    <>
      <path d="M9 4h6l-1 6 3 3H7l3-3z" />
      <path d="M12 13v8" />
    </>
  ),
  "columns": (
    <>
      <rect x={3} y={4} width={18} height={16} rx={2} />
      <path d="M9 4v16M15 4v16" />
    </>
  ),
  "panel-right": (
    <>
      <rect x={3} y={4} width={18} height={16} rx={2} />
      <path d="M15 4v16" />
    </>
  ),
  "density-comfortable": <path d="M4 6h16M4 12h16M4 18h16" />,
  "density-compact": <path d="M4 5h16M4 9.5h16M4 14h16M4 18.5h16" />,
  "collapse": <path d="M8 4l4 4 4-4M8 20l4-4 4 4M5 12h14" />,
  "expand": <path d="M8 8l4-4 4 4M8 16l4 4 4-4M12 4v16" />,
  "layers": (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  "wand": <path d="M15 4V2M15 10V8M11 6h2M17 6h2M5 21l11-11-2-2L3 19z" />,
  "sparkle": (
    <path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2" />
  ),
  // --- direction ---
  "arrow-left": <path d="M19 12H5M12 19l-7-7 7-7" />,
  "arrow-up": <path d="M12 19V5M6 11l6-6 6 6" />,
  "arrow-down": <path d="M12 5v14M6 13l6 6 6-6" />,
  "chevron-left": <path d="M15 6l-6 6 6 6" />,
  "chevron-up": <path d="M6 15l6-6 6 6" />,
  // --- media and devices ---
  "play": <path d="M7 4.5v15l12-7.5z" />,
  "pause": <path d="M9 5v14M15 5v14" />,
  "camera": (
    <>
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx={12} cy={13} r={4} />
    </>
  ),
  "printer": (
    <>
      <path d="M7 8V3h10v5" />
      <rect x={3} y={8} width={18} height={8} rx={1.5} />
      <path d="M7 16h10v5H7z" />
    </>
  ),
  "monitor": (
    <>
      <rect x={2} y={3} width={20} height={14} rx={2} />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  "tablet": (
    <>
      <rect x={4} y={2.5} width={16} height={19} rx={2} />
      <path d="M11 18.5h2" />
    </>
  ),
  "smartphone": (
    <>
      <rect x={6} y={2.5} width={12} height={19} rx={2} />
      <path d="M11 18.5h2" />
    </>
  ),
  "qr": (
    <>
      <rect x={3} y={3} width={7} height={7} rx={1} />
      <rect x={14} y={3} width={7} height={7} rx={1} />
      <rect x={3} y={14} width={7} height={7} rx={1} />
      <path d="M14 14h3v3h-3zM20 14h1M14 20h3M20 20h1M20 17h1" />
    </>
  ),
  "scan": (
    <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10" />
  ),
  "sun": (
    <>
      <circle cx={12} cy={12} r={4} />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  "moon": <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
  // --- objects and states ---
  "home": <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  "calendar": (
    <>
      <rect x={3} y={5} width={18} height={16} rx={2} />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  "cart": (
    <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6M9 20.5h.01M17 20.5h.01" />
  ),
  "package": (
    <>
      <path d="M12 2l9 5v10l-9 5-9-5V7z" />
      <path d="M3 7l9 5 9-5M12 12v10" />
    </>
  ),
  "book": (
    <>
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z" />
      <path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20" />
    </>
  ),
  "flag": <path d="M5 21V4h11l-2 4 2 4H5" />,
  "wrench": (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z" />
  ),
  "key": (
    <>
      <circle cx={7.5} cy={15.5} r={4.5} />
      <path d="M10.7 12.3L20 3M16 7l3 3M18 5l2 2" />
    </>
  ),
  "code": <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" />,
  "hash": <path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18" />,
  "user-plus": (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx={9} cy={7} r={4} />
      <path d="M19 8v6M22 11h-6" />
    </>
  ),
  "logout": <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  "check-circle": (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  "ban": (
    <>
      <circle cx={12} cy={12} r={9} />
      <path d="M5.6 5.6l12.8 12.8" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1h6c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

/**
 * Named exceptions to the 1.6 stroke width, exactly as the handoff has
 * them. The check mark is heavier on purpose — at small sizes it is the
 * only shape that reads as a gesture rather than a hairline.
 */
const STROKE_WIDTHS: Partial<Record<IngotIconName, number>> = {
  "check": 2.2,
  "alert": 1.8,
  "info": 1.8,
  "arrow-right": 1.8,
  "chevron-down": 1.8,
  "chevron-right": 1.8,
  "close": 1.8,
  "plus": 1.8,
  "minus": 1.8,
};

const DEFAULT_STROKE_WIDTH = 1.6;

/** The keys the set knows. An unknown key fails the typecheck. */
export type IngotIconName = keyof typeof GLYPHS;

/** Sorted list — the doc web and pickers print it, so nobody copies it out. */
export const INGOT_ICON_NAMES = Object.keys(GLYPHS).sort() as IngotIconName[];

export interface IngotIconProps {
  name: IngotIconName;
  /**
   * Edge of the square in px. The default 14 is the size inside a button;
   * the other sizes are set by the doc page, not by this default.
   */
  size?: number;
  /**
   * Fill in only when the icon stands ALONE and carries meaning (a button
   * without a label). Adds ``<title>`` and ``role="img"`` so a screen
   * reader reads it. Next to text leave it empty — otherwise the reader
   * says the same thing twice.
   */
  title?: string;
  className?: string;
  testId?: string;
}

/**
 * An icon from the interface set.
 *
 * Decorative is the DEFAULT (``aria-hidden``): the vast majority of icons
 * in the product stand next to their label and a screen reader should
 * skip them.
 */
export function IngotIcon({
  name,
  size = 14,
  title,
  className = "",
  testId,
}: IngotIconProps): JSX.Element | null {
  const glyph: ReactNode | undefined = GLYPHS[name];
  if (glyph === undefined) {
    // The typecheck guards the key, but it can also arrive from data (a
    // stored choice in the admin). A silent nothing would be hunted across
    // half the app, so at least say it out loud in development.
    if (DEV) {
      console.warn(`[IngotIcon] unknown icon name: "${String(name)}"`);
    }
    return null;
  }
  const labelled = title !== undefined && title !== "";
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={STROKE_WIDTHS[name] ?? DEFAULT_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`.trim()}
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      data-testid={testId}
    >
      {labelled && <title>{title}</title>}
      {glyph}
    </svg>
  );
}
