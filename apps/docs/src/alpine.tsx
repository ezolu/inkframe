import { Button, IconButton } from "@ezolu/inkframe-react";
import { ArrowUpRightIcon, BookmarkIcon, CheckIcon, MapPinIcon } from "@ezolu/inkframe-react/icons";
import { useId, useState } from "react";
import { Swatches, usePalette } from "./palette.tsx";

export function Mark() {
  return (
    <svg className="mark" aria-hidden="true" viewBox="-24 -24 48 48" fill="currentColor">
      {[10, 55, 100, 145].map((angle) => (
        <rect key={angle} x="-4" y="-23" width="8" height="46" transform={`rotate(${angle})`} />
      ))}
    </svg>
  );
}

const hills = {
  coral: ["#ffe0a7", "#ffb667", "#f36b40", "#ac3829", "#642834", "#302330"],
  violet: ["#f8daef", "#dfb6ff", "#a76bde", "#7534a0", "#462760", "#221d36"],
  teal: ["#ffebb7", "#afd7ac", "#4ab0a1", "#267b73", "#134a53", "#122b33"],
  blue: ["#ffe3c7", "#9ecbfb", "#5686d6", "#354f9b", "#303e66", "#17203d"],
};
function Pines({
  x,
  y,
  count,
  step,
  size,
}: {
  x: number;
  y: number;
  count: number;
  step: number;
  size: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: count }, (_, i) => (
        <path
          key={i}
          transform={`translate(${i * step} ${i * Math.abs(step) * 0.34}) scale(${size * (0.42 + ((i * 11) % 17) / 24)})`}
          d="M0 -92 12 -63H7L18 -41H10L24 -16H3V0H-3V-16H-24L-10 -41H-18L-7 -63H-12Z"
        />
      ))}
    </g>
  );
}
function Mountains() {
  const id = useId();
  const { accent } = usePalette();
  const [sky, haze, slope, shadow, wood, ink] = hills[accent];
  return (
    <svg
      className="landscape"
      aria-hidden="true"
      viewBox="0 0 600 320"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={id + "dots"} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" opacity=".28" fill={ink} />
        </pattern>
        <filter id={id + "grain"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".71"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill={`light-dark(${sky}, #222038)`} d="M0 0h600v320H0Z" />
      <circle cx="397" cy="96" r="60" fill="light-dark(#ff613c,#ffe4a5)" />
      <circle cx="378" cy="78" r="49" fill="light-dark(transparent,#222038)" />
      <path
        d="M0 85h96q17-18 33-10q23-29 51 5h51l5 5ZM450 59h39q18-15 28-10q30-31 55 5h28v5Z"
        fill="light-dark(#fff0cc,#504968)"
      />
      <path
        fill={haze}
        d="M0 115 72 74 152 127 222 103 292 154 330 139 368 148 449 109 480 115 563 78 600 120V290H0Z"
      />
      <path fill={slope} d="M0 160 106 127 187 49 214 76 228 70 310 156 397 143 600 92V320H0Z" />
      <path
        fill={shadow}
        d="M86 149 187 49 164 101 170 98 138 147 195 114 220 134 228 70 260 112 241 103 270 145Z"
      />
      <path
        fill="#fff0c9"
        d="M140 94 187 49 214 76 228 70 264 115 229 88 220 102 209 87 204 94 186 73 176 88 170 81Z"
      />
      <path
        d="M275 57q9-4 16 5 3-10 14-10m6-17q9-4 16 5 3-10 14-10m-18 46q9-4 16 5 3-10 14-10"
        fill="none"
        stroke="light-dark(#6f3036,#fff3cd)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path fill={shadow} d="M0 105Q160 119 295 175L600 126V226L305 181H0Z" />
      <path d="M0 105Q160 119 295 175L600 126V226L305 181H0Z" fill={`url(#${id}dots)`} />
      <g fill={wood}>
        <path d="M0 126 287 180H0ZM600 116 349 181H600Z" />
        <Pines x={595} y={129} count={22} step={-8} size={0.48} />
        <Pines x={0} y={126} count={22} step={8} size={0.42} />
      </g>
      <path d="M0 181H600V320H0Z" fill={`url(#${id}dots)`} />
      <path
        d="M316 181C170 199 413 198 292 217S253 261 71 306L218 313C363 254 249 246 345 218S208 200 337 181Z"
        fill="light-dark(#ffe4a0,#ffe8c2)"
      />
      <path fill={wood} d="M0 150 252 211 0 248ZM600 146 356 212 600 254Z" />
      <g fill={ink}>
        <Pines x={0} y={201} count={14} step={13} size={0.96} />
        <Pines x={583} y={181} count={13} step={-13} size={0.94} />
        <Pines x={15} y={188} count={3} step={37} size={1.68} />
        <Pines x={602} y={184} count={4} step={-32} size={1.78} />
        <path d="M0 170 184 239 66 265 280 260Q415 263 600 142V320H0Z" />
      </g>
      <rect width="600" height="320" filter={`url(#${id}grain)`} opacity=".115" />
      <rect width="600" height="320" fill="light-dark(transparent,#17173c66)" />
    </svg>
  );
}

export function AlpineCard() {
  const [joined, join] = useState(false),
    [saved, save] = useState(false);
  return (
    <div className="print">
      <div className="postcard">
        <div className="vista">
          <Mountains />
          <IconButton aria-label="Bookmark trip" aria-pressed={saved} onClick={() => save(!saved)}>
            <BookmarkIcon size="comfortable" />
          </IconButton>
        </div>
        <div className="trip">
          <div>
            <strong>Alpine escape</strong>
            <span>
              <MapPinIcon />
              Dolomites, Italy
            </span>
          </div>
          <Button size="comfortable" aria-pressed={joined} onClick={() => join(!joined)}>
            {joined ? (
              <>
                <CheckIcon />
                Joined
              </>
            ) : (
              <>
                Join trip
                <ArrowUpRightIcon />
              </>
            )}
          </Button>
        </div>
      </div>
      <div className="paint">
        <Swatches />
        <span>Try a colour</span>
        <svg aria-hidden="true" viewBox="0 0 104 68">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            d="M3 25c42 48 75 3 51 2C22 26 68 96 96 9M80 20 96 6l5 19"
          />
        </svg>
      </div>
    </div>
  );
}
