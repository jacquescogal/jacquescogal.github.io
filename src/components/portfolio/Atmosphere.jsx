import React, { useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "../../hooks/useReducedMotion";

/**
 * The pool at the foot of the model.
 *
 * The site is built as an architect's model: white and grey card stood in
 * layers, each casting a shadow on the next. The pool is the one coloured
 * thing in it, because the two things Jacques does are swim and write code,
 * and here they share a lane: three strips of water, a lane rope on the
 * surface, a swimmer, and lines of code doing laps underneath.
 *
 * Ambient motion lives only in the water, on slow clocks that never line up.
 * Motion on the content is always caused by something (see the pop-up in
 * PortfolioShell), so the two never read as the same kind of movement.
 *
 * All of it is inline SVG and CSS transforms. No canvas, no library.
 */

const WATER = { far: "#A9CBD9", mid: "#6FA3BA", near: "#2C6E8E" };
const STRIP_WIDTH = 2400;

/* A strip of water. The top edge is a run of swells with a sharper leading
   crest, the way a wave gets cut with scissors: one long curve up, a short
   hook back. Built once per strip from its period and height. */
const buildWaveEdge = ({ period, crest }) => {
  let d = `M0 ${crest}`;
  for (let x = 0; x < STRIP_WIDTH; x += period) {
    d +=
      ` C${x + period * 0.3} ${crest * 1.15} ${x + period * 0.52} 0 ${x + period * 0.7} ${crest * 0.18}` +
      ` C${x + period * 0.8} ${crest * 0.3} ${x + period * 0.9} ${crest * 0.75} ${x + period} ${crest}`;
  }
  return d;
};

const WaveStrip = ({ color, height, period, crest, drift, duration, delay = 0, style }) => {
  const edge = useMemo(() => buildWaveEdge({ period, crest }), [period, crest]);

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 block"
      style={{ height, ...style }}
    >
      <svg
        viewBox={`0 0 ${STRIP_WIDTH} ${height}`}
        preserveAspectRatio="xMinYMax slice"
        className="absolute bottom-0 left-[-48px] block h-full w-[calc(100%+96px)] animate-drift overflow-visible"
        style={{
          filter: "drop-shadow(0 -3px 2px rgba(20, 40, 55, 0.28))",
          "--drift": `${drift}px`,
          "--drift-dur": `${duration}s`,
          "--drift-delay": `${delay}s`,
        }}
      >
        <path d={`${edge} V${height} H0 Z`} fill={color} />
        {/* The cut edge of the card catching the light. */}
        <path d={edge} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
      </svg>
    </span>
  );
};

/* Floats on a line, in runs of three, the way a real lane rope is strung. */
const FLOAT_PITCH = 15;
const FLOAT_COUNT = Math.ceil(STRIP_WIDTH / FLOAT_PITCH);

export const LaneRope = ({ className, style }) => (
  <span
    aria-hidden="true"
    className={cn("pointer-events-none absolute inset-x-0 block h-4", className)}
    style={{ filter: "drop-shadow(1px 3px 1px rgba(20, 40, 55, 0.28))", ...style }}
  >
    <svg
      viewBox={`0 0 ${STRIP_WIDTH} 16`}
      preserveAspectRatio="xMinYMid slice"
      className="absolute inset-0 block h-full w-full"
    >
      <rect x="0" y="7" width={STRIP_WIDTH} height="2" fill="#434A50" />
      {Array.from({ length: FLOAT_COUNT }, (_, index) => (
        <g key={index}>
          <rect
            x={index * FLOAT_PITCH}
            y="1"
            width="13"
            height="14"
            rx="5"
            fill={index % 6 < 3 ? WATER.near : "#FFFFFF"}
          />
          <rect
            x={index * FLOAT_PITCH}
            y="10"
            width="13"
            height="5"
            rx="2.5"
            fill="rgba(20,30,40,0.18)"
          />
        </g>
      ))}
    </svg>
  </span>
);

/* What swims in the lanes. Real enough to read, short enough to loop. */
const LAPS = [
  "func (j *Jacques) Swim(ctx context.Context) error { for lap := range laps { stroke(); breathe() }; return nil }",
  "while (coffee) { design(); build(); ship(); }   // then 40 laps",
  "SELECT lane, stroke, split FROM training WHERE pace < target ORDER BY lap;",
  'git commit -m "feat: flip turn" && git push origin main',
];

/**
 * One line of code doing laps. The text is laid out twice and slid by exactly
 * half its width, so the loop has no seam. Decorative, so it is hidden from
 * assistive tech and never selectable.
 */
export const CodeLane = ({ line = 0, duration = 46, className, style }) => {
  const run = `${LAPS[line % LAPS.length]}      `.repeat(4);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 block select-none overflow-hidden whitespace-nowrap font-stamp text-caption font-semibold leading-none tracking-[0.04em] text-white",
        className
      )}
      style={{ textShadow: "1px 1.5px 0 rgba(16, 48, 66, 0.55)", ...style }}
    >
      <span className="inline-block animate-swim" style={{ "--swim-dur": `${duration}s` }}>
        {run}
        {run}
      </span>
    </span>
  );
};

/**
 * The swimmer: a card cutout doing freestyle down the lane. Cap, goggles,
 * two arms half a stroke apart, and a little kick behind. It sits between
 * the middle and near strips of water, so the near wave hides everything
 * below the surface and it reads as being in the pool, not on it.
 */
const ARM_STYLE = { transformBox: "view-box", transformOrigin: "74px 30px" };

export const Swimmer = ({ scale = 1, duration = 38, delay = -8 }) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 block animate-lap"
    style={{ bottom: 47 * scale, height: 58, "--lap-dur": `${duration}s`, "--lap-delay": `${delay}s` }}
  >
    <svg
      viewBox="0 0 124 48"
      width="150"
      height="58"
      className="absolute bottom-0 left-0 block overflow-visible"
      style={{ filter: "drop-shadow(1px 3px 1px rgba(20, 40, 55, 0.3))" }}
    >
      {/* Kick. */}
      <g fill="#FFFFFF">
        <circle className="animate-dot-pulse" cx="6" cy="27" r="3" />
        <circle className="animate-dot-pulse" cx="14" cy="21" r="2.2" style={{ animationDelay: "-0.5s" }} />
        <circle className="animate-dot-pulse" cx="1" cy="19" r="1.8" style={{ animationDelay: "-0.9s" }} />
      </g>
      {/* The far arm, half a stroke behind the near one. */}
      <rect
        className="animate-stroke"
        x="72" y="26.5" width="34" height="7" rx="3.5"
        fill="#DDDCD6"
        style={{ ...ARM_STYLE, animationDelay: "-0.9s" }}
      />
      {/* Body, trunks, head. */}
      <rect x="14" y="25" width="68" height="12" rx="6" fill="#FAFAF7" />
      <rect x="34" y="25" width="16" height="12" fill={WATER.near} />
      <circle cx="90" cy="28" r="9.5" fill="#FAFAF7" />
      <path d="M80.5 28 A9.5 9.5 0 0 1 99.5 28 Z" fill="#1A4A62" />
      <rect x="88" y="26.5" width="12" height="4.5" rx="2.2" fill="#22272B" />
      <rect x="91.5" y="27.5" width="6" height="2.5" rx="1.2" fill={WATER.far} />
      {/* The near arm. */}
      <rect
        className="animate-stroke"
        x="72" y="26.5" width="34" height="7" rx="3.5"
        fill="#FFFFFF"
        style={ARM_STYLE}
      />
    </svg>
  </span>
);

/**
 * The pool: three strips of water far to near, each darker and slower than
 * the last, a lane rope on the surface, a swimmer in the near water, and
 * two lanes of code below it.
 * `scale` deepens it for the footer, where it is the last thing on the page.
 */
export const Pool = ({ scale = 1, parallax = false, className }) => {
  const shift = (rate) =>
    parallax
      ? { transform: `translate3d(0, calc(var(--hero-scroll, 0) * ${rate}px), 0)` }
      : undefined;

  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 block", className)}
      style={{ height: 114 * scale }}
    >
      <WaveStrip color={WATER.far} height={106 * scale} period={190} crest={15} drift={26} duration={13} style={shift(0.04)} />
      <WaveStrip color={WATER.mid} height={86 * scale} period={150} crest={16} drift={18} duration={10} delay={-3} style={shift(0.08)} />
      <Swimmer scale={scale} delay={scale > 1 ? -22 : -8} />
      <WaveStrip color={WATER.near} height={64 * scale} period={120} crest={14} drift={30} duration={8} delay={-5} style={shift(0.12)} />
      <LaneRope style={{ bottom: 94 * scale }} />
      <CodeLane line={0} duration={46} style={{ bottom: 31 * scale }} />
      <CodeLane line={1} duration={60} style={{ bottom: 9 * scale }} />
    </span>
  );
};

/**
 * Swim goggles, cut from card: two cups joined by a solid nose bridge, a
 * buckle on each outer edge, and one strap looping behind. Every piece is
 * drawn twice, the lower copy darker, which is what gives the card its
 * thickness.
 */
const GogglesBody = ({ fill, lens }) => (
  <>
    <path
      d="M22 54 C-18 18 46 -10 100 12 C154 -10 218 18 178 54"
      fill="none"
      stroke={fill}
      strokeWidth="8"
      strokeLinecap="round"
    />
    <rect x="12" y="44" width="16" height="20" rx="4" fill={fill} />
    <rect x="172" y="44" width="16" height="20" rx="4" fill={fill} />
    <rect x="82" y="47" width="36" height="14" rx="6" fill={fill} />
    <rect x="22" y="32" width="68" height="44" rx="21" fill={fill} />
    <rect x="110" y="32" width="68" height="44" rx="21" fill={fill} />
    {lens && (
      <>
        <rect x="30" y="39" width="52" height="30" rx="14" fill={lens} />
        <rect x="118" y="39" width="52" height="30" rx="14" fill={lens} />
        <path
          d="M38 48 q9 -6 19 -3 M126 48 q9 -6 19 -3"
          stroke="rgba(255,255,255,0.8)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </>
    )}
  </>
);

export const Goggles = ({ className, style, width = 132 }) => (
  <svg
    aria-hidden="true"
    viewBox="-8 -8 216 100"
    width={width}
    className={cn("pointer-events-none absolute overflow-visible", className)}
    style={{ filter: "drop-shadow(3px 6px 3px rgba(40, 44, 48, 0.38))", ...style }}
  >
    <g transform="translate(0 4)">
      <GogglesBody fill="#14181B" />
    </g>
    <GogglesBody fill="#343B41" lens={WATER.mid} />
  </svg>
);

/**
 * Writes the hero's own scroll offset onto the element as a custom property,
 * on a rAF, and only while the hero is on screen. Layers inside read it at
 * whatever rate suits them, so the depth is declared in CSS rather than
 * recomputed per layer in JavaScript.
 */
const useHeroParallax = (ref, enabled) => {
  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return undefined;
    if (typeof IntersectionObserver !== "function" || typeof requestAnimationFrame !== "function") {
      return undefined;
    }

    let frame = null;
    // Measured when the scene enters view, then read from scrollY. Calling
    // getBoundingClientRect on every scroll frame would force a layout each
    // time; the scene's document offset does not move while it is on screen.
    let sceneTop = 0;

    const write = () => {
      frame = null;
      node.style.setProperty("--hero-scroll", String(Math.max(0, window.scrollY - sceneTop)));
    };

    const schedule = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(write);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          sceneTop = node.getBoundingClientRect().top + window.scrollY;
          window.addEventListener("scroll", schedule, { passive: true });
          schedule();
        } else {
          window.removeEventListener("scroll", schedule);
        }
      },
      { threshold: 0 }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
      node.style.removeProperty("--hero-scroll");
    };
  }, [ref, enabled]);
};

/**
 * The hero's scenery: the pool along its foot. The three strips slide at
 * different rates as the page scrolls, far least and near most, which is the
 * whole trick of a layered model.
 */
export const HeroAtmosphere = ({ plateRef }) => {
  const reduced = useReducedMotion();
  useHeroParallax(plateRef, !reduced);

  return <Pool parallax />;
};

/**
 * The portrait's own parallax rate. It moves against the water, so the
 * subject reads as standing nearer the viewer than the pool behind it.
 */
export const useSubjectParallaxStyle = () => ({
  transform: "translate3d(0, calc(var(--hero-scroll, 0) * -0.05px), 0) rotate(-1.2deg)",
});

export default HeroAtmosphere;
