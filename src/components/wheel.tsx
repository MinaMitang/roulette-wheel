import { useId, type CSSProperties } from "react";

import {
  getSegmentAngle,
  SPIN_DURATION_MS,
  type Entry,
} from "@/lib/wheel";

const CENTER = 240;
const SEGMENT_RADIUS = 211;
const LABEL_RADIUS = 137;

const PAMASKO_SEGMENTS = [
  { fill: "#ad223f", text: "#fff5e3" },
  { fill: "#ffc66b", text: "#301b16" },
  { fill: "#176648", text: "#fff5e3" },
  { fill: "#fff1d2", text: "#4e1422" },
  { fill: "#ea7858", text: "#341a15" },
  { fill: "#30695f", text: "#fff5e3" },
];

const STANDARD_SEGMENTS = [
  { fill: "#304fc1", text: "#fffdf8" },
  { fill: "#ffcf53", text: "#192344" },
  { fill: "#176b70", text: "#fffdf8" },
  { fill: "#f58b79", text: "#192344" },
  { fill: "#5946ab", text: "#fffdf8" },
  { fill: "#82d6be", text: "#192344" },
];

const APPEARANCES = {
  pamasko: {
    segments: PAMASKO_SEGMENTS,
    emptySegments: ["#1b593e", "#79233a"],
    rimInner: "#401522",
    rimOuter: "#260d16",
    rimEdge: "#ffc66b",
    rimLine: "#f5b76f",
    rimDot: "#ecaa60",
    rimDotAccent: "#ffe3a1",
    emptyDivider: "#efb16a",
    segmentDivider: "#743b2f",
    segmentEdge: "#f3bc72",
    labelWeight: 700,
    pointerFrame: "#320f1a",
    pointerFill: "#ffc66b",
    pointerEdge: "#fff1c7",
  },
  standard: {
    segments: STANDARD_SEGMENTS,
    emptySegments: STANDARD_SEGMENTS.map(({ fill }) => fill),
    rimInner: "#293e6a",
    rimOuter: "#151f3f",
    rimEdge: "#dce5ff",
    rimLine: "#a4b6e3",
    rimDot: "#8199c9",
    rimDotAccent: "#eff3ff",
    emptyDivider: "#eff3ff",
    segmentDivider: "#192344",
    segmentEdge: "#cfdcff",
    labelWeight: 800,
    pointerFrame: "#141e3c",
    pointerFill: "#ffcf53",
    pointerEdge: "#fff3d4",
  },
};

const PAROL_PANELS = [
  "#fff1b6", "#ffcf70", "#ffaf51", "#ffe3a1", "#ffd477",
  "#f89c4d", "#ffe3a1", "#ffc66b", "#ffb45b", "#ffe599",
];

type WheelProps = {
  entries: readonly Pick<Entry, "id" | "label">[];
  theme: keyof typeof APPEARANCES;
  rotation: number;
  spinning: boolean;
  onSpinEnd: () => void;
};

function wheelPoint(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  // Keep the rendered SVG coordinates consistent across JavaScript engines.
  return {
    x: (CENTER + Math.sin(radians) * radius).toFixed(6),
    y: (CENTER - Math.cos(radians) * radius).toFixed(6),
  };
}

const PAROL_POINTS = PAROL_PANELS.map((_, index) =>
  wheelPoint(index * 36, index % 2 === 0 ? 45 : 18),
);

function segmentPath(start: number, sweep: number) {
  const first = wheelPoint(start, SEGMENT_RADIUS);
  const last = wheelPoint(start + sweep, SEGMENT_RADIUS);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${CENTER} ${CENTER} L ${first.x} ${first.y} A ${SEGMENT_RADIUS} ${SEGMENT_RADIUS} 0 ${largeArc} 1 ${last.x} ${last.y} Z`;
}

function segmentColors(palette: readonly { fill: string; text: string }[], index: number, count: number) {
  const paletteIndex = index % palette.length;
  const touchesFirstSegment = index > 0 && index === count - 1;
  return palette[touchesFirstSegment && paletteIndex === 0 ? 1 : paletteIndex];
}

function ParolHub() {
  return (
    <g aria-hidden="true">
      <circle cx={CENTER} cy={CENTER} r="58" fill="#320f1a" stroke="#f4b866" strokeWidth="3" />
      <circle cx={CENTER} cy={CENTER} r="52" fill="none" stroke="#eb9f58" strokeOpacity=".55" />
      <path
        d="M214 266v21m52-21v21M211 281v6m6-6v6m46-6v6m6-6v6"
        fill="none"
        stroke="#f0b765"
        strokeLinecap="round"
        strokeWidth="1.4"
      />
      {PAROL_POINTS.map((point, index) => {
        const next = PAROL_POINTS[(index + 1) % PAROL_POINTS.length];
        return (
          <polygon
            key={index}
            points={`${CENTER},${CENTER} ${point.x},${point.y} ${next.x},${next.y}`}
            fill={PAROL_PANELS[index]}
            stroke="#874028"
            strokeWidth=".7"
          />
        );
      })}
      <polygon
        points={PAROL_POINTS.map(({ x, y }) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="#fff0b0"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx={CENTER} cy={CENTER} r="4.5" fill="#fff6d5" />
    </g>
  );
}

function StandardHub() {
  return (
    <g aria-hidden="true">
      <circle cx={CENTER} cy={CENTER} r="46" fill="#141e3c" stroke="#dce5ff" strokeWidth="3" />
      <circle cx={CENTER} cy={CENTER} r="37" fill="#fffdf8" />
      <circle cx={CENTER} cy={CENTER} r="24" fill="none" stroke="#ccd6ed" strokeWidth="2" />
      <circle cx={CENTER} cy={CENTER} r="12" fill="#304fc1" />
    </g>
  );
}

export function Wheel({ entries, theme, rotation, spinning, onSpinEnd }: WheelProps) {
  const appearance = APPEARANCES[theme];
  const rimId = useId();
  const sweep = entries.length ? getSegmentAngle(entries.length) : 30;
  const fontSize = Math.max(5, Math.min(18, sweep * 1.3));
  const rotorStyle = {
    transform: `rotate(${rotation}deg)`,
    "--wheel-spin-duration": `${spinning ? SPIN_DURATION_MS : 0}ms`,
  } as CSSProperties;

  return (
    <div className="wheel-visual">
      <svg
        className="wheel-rotor"
        viewBox="0 0 480 480"
        role="img"
        aria-label={entries.length ? `Wheel with ${entries.length} entries` : "Empty wheel"}
        style={rotorStyle}
        onTransitionEnd={(event) => {
          if (spinning && event.target === event.currentTarget && event.propertyName === "transform") {
            onSpinEnd();
          }
        }}
      >
        <defs>
          <radialGradient id={rimId}>
            <stop offset="88%" stopColor={appearance.rimInner} />
            <stop offset="100%" stopColor={appearance.rimOuter} />
          </radialGradient>
        </defs>
        <circle cx={CENTER} cy={CENTER} r="228" fill={`url(#${rimId})`} stroke={appearance.rimEdge} strokeWidth="4" />
        <circle cx={CENTER} cy={CENTER} r="223" fill="none" stroke={appearance.rimLine} strokeOpacity=".45" />
        {Array.from({ length: 36 }, (_, index) => {
          const point = wheelPoint(index * 10, 219);
          return (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={index % 3 ? 1.1 : 2}
              fill={index % 3 ? appearance.rimDot : appearance.rimDotAccent}
            />
          );
        })}

        {!entries.length && Array.from({ length: 12 }, (_, index) => (
          <path
            key={index}
            d={segmentPath(index * sweep, sweep)}
            fill={appearance.emptySegments[index % appearance.emptySegments.length]}
            stroke={appearance.emptyDivider}
            strokeOpacity=".42"
          />
        ))}

        {entries.map((entry, index) => {
          const start = index * sweep;
          const angle = start + sweep / 2;
          const { fill, text } = segmentColors(appearance.segments, index, entries.length);
          const characters = Array.from(entry.label);
          const caption = characters.length > 17 ? `${characters.slice(0, 16).join("")}…` : entry.label;
          const flip = angle > 180 ? 180 : 0;

          return (
            <g key={entry.id}>
              <title>{entry.label}</title>
              {entries.length === 1 ? (
                <circle cx={CENTER} cy={CENTER} r={SEGMENT_RADIUS} fill={fill} />
              ) : (
                <path
                  d={segmentPath(start, sweep)}
                  fill={fill}
                  stroke={appearance.segmentDivider}
                  strokeOpacity=".55"
                  strokeWidth=".7"
                />
              )}
              <text
                transform={`rotate(${angle - 90} ${CENTER} ${CENTER}) translate(${CENTER + LABEL_RADIUS} ${CENTER}) rotate(${flip})`}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontWeight={appearance.labelWeight}
                fill={text}
                textLength={characters.length * fontSize * 0.75 > 121 ? 121 : undefined}
                lengthAdjust="spacingAndGlyphs"
              >
                {caption}
              </text>
            </g>
          );
        })}

        <circle cx={CENTER} cy={CENTER} r={SEGMENT_RADIUS} fill="none" stroke={appearance.segmentEdge} strokeOpacity=".8" />
        {theme === "pamasko" ? <ParolHub /> : <StandardHub />}
      </svg>

      <svg className="wheel-pointer" viewBox="0 0 480 480" aria-hidden="true">
        <path d="M220 6 H260 L240 54 Z" fill={appearance.pointerFrame} stroke={appearance.pointerFrame} strokeWidth="6" strokeLinejoin="round" />
        <path d="M222 6 H258 L240 49 Z" fill={appearance.pointerFill} stroke={appearance.pointerEdge} strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
