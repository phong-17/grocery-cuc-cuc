import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Một cánh anh đào có khía ở đầu, gốc cánh tại (0,0), dài 40 đơn vị. */
const PETAL = "M0 0C-13-8-20-26-7-40L0-34L7-40C20-26 13-8 0 0Z";
const PETAL_ANGLES = [0, 72, 144, 216, 288];

/** Gradient dùng chung, đặt một lần ở layout gốc. */
export function SakuraDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <radialGradient id="sakura-petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="42">
          <stop offset="0" stopColor="#f07fa3" />
          <stop offset="0.4" stopColor="#fbbdd0" />
          <stop offset="1" stopColor="#ffe3eb" />
        </radialGradient>
        <linearGradient id="sakura-falling" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="6" y2="-40">
          <stop offset="0" stopColor="#ee86a8" />
          <stop offset="0.5" stopColor="#f9b0c6" />
          <stop offset="1" stopColor="#fdd3df" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function BlossomShape({ stamens = true }: { stamens?: boolean }) {
  return (
    <>
      {PETAL_ANGLES.map((angle) => (
        <path
          key={angle}
          d={PETAL}
          transform={`rotate(${angle})`}
          fill="url(#sakura-petal)"
          stroke="#f3a3bb"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      ))}
      {stamens &&
        PETAL_ANGLES.map((angle) => (
          <g key={angle} transform={`rotate(${angle + 36})`}>
            <path d="M0 0V-13" stroke="#d9588a" strokeWidth="1" />
            <circle cy="-14" r="1.8" fill="#e9a93a" />
          </g>
        ))}
      {stamens && <circle r="3" fill="#d9588a" />}
    </>
  );
}

export function Blossom({ className }: { className?: string }) {
  return (
    <svg viewBox="-44 -44 88 88" className={className} aria-hidden="true">
      <BlossomShape />
    </svg>
  );
}

/** Bông hoa làm nền cho số lượng món đã chọn. */
export function BlossomCount({ count }: { count: number }) {
  return (
    <span className="relative grid size-12 shrink-0 place-items-center" aria-hidden="true">
      <svg
        key={count}
        viewBox="-44 -44 88 88"
        className={`absolute inset-0 ${count > 0 ? "animate-bloom" : ""}`}
      >
        {count > 0 ? (
          <BlossomShape stamens={false} />
        ) : (
          PETAL_ANGLES.map((angle) => (
            <path
              key={angle}
              d={PETAL}
              transform={`rotate(${angle})`}
              fill="#fff7f9"
              stroke="#fbc1d2"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          ))
        )}
      </svg>
      {count > 0 && <span className="relative text-base font-bold tabular-nums">{count}</span>}
    </span>
  );
}

const BRANCH_BLOSSOMS = [
  { x: 392, y: 62, scale: 0.95, rotate: 10 },
  { x: 330, y: 104, scale: 1.15, rotate: -18 },
  { x: 300, y: 34, scale: 0.75, rotate: 30 },
  { x: 236, y: 92, scale: 0.85, rotate: 50 },
  { x: 262, y: 186, scale: 0.9, rotate: -30 },
  { x: 160, y: 132, scale: 1, rotate: 12 },
  { x: 120, y: 74, scale: 0.6, rotate: -12 },
  { x: 74, y: 200, scale: 0.7, rotate: 36 },
  { x: 446, y: 128, scale: 0.8, rotate: 60 },
];

const BRANCH_BUDS = [
  { x: 205, y: 150, rotate: 160 },
  { x: 356, y: 22, rotate: 20 },
  { x: 100, y: 160, rotate: -40 },
  { x: 236, y: 216, rotate: 200 },
  { x: 42, y: 226, rotate: -130 },
];

function SakuraBranch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 260" className={className}>
      <g fill="none" stroke="var(--color-bark)" strokeLinecap="round">
        <path d="M484 48C430 52 392 78 336 88" strokeWidth="9" />
        <path d="M338 88C280 98 236 100 184 124" strokeWidth="6" />
        <path d="M186 123C140 142 92 172 46 224" strokeWidth="3.5" />
        <path d="M372 78C346 62 322 48 300 30" strokeWidth="3.5" />
        <path d="M352 26C346 40 344 52 340 58" strokeWidth="2" />
        <path d="M296 95C288 132 276 158 262 184C254 200 246 208 238 214" strokeWidth="3" />
        <path d="M182 125C160 108 140 90 118 72" strokeWidth="2.5" />
        <path d="M430 56C440 84 446 104 448 126" strokeWidth="3" />
      </g>
      {BRANCH_BUDS.map(({ x, y, rotate }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rotate})`}>
          <ellipse rx="6" ry="9" fill="#f29cb7" />
          <path d="M-5 5Q0 13 5 5Z" fill="var(--color-bark)" />
        </g>
      ))}
      {BRANCH_BLOSSOMS.map(({ x, y, scale, rotate }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
          <BlossomShape />
        </g>
      ))}
    </svg>
  );
}

/**
 * Cánh hoa rời cành ở góc phải trên, gió đưa chéo sang trái. Vài cánh bay vào từ mép trên.
 * left, top: chỗ bắt đầu (% màn hình); wind: gió đưa ngang (vw); fall: số giây rơi hết màn hình;
 * sway, swing: đong đưa bao xa (px) và bao lâu một lượt (giây); flip: số giây lật hết một vòng;
 * phase: đã rơi được bao nhiêu phần quãng đường lúc mở trang.
 */
const PETALS = [
  { left: 92, top: 16, size: 25, wind: -46, fall: 19, sway: 46, swing: 3.1, flip: 9, phase: 0.08 },
  { left: 84, top: 20, size: 19, wind: -30, fall: 23, sway: 34, swing: 2.7, flip: 7, phase: 0.42 },
  { left: 78, top: 14, size: 29, wind: -52, fall: 17, sway: 58, swing: 3.6, flip: 11, phase: 0.7 },
  { left: 96, top: 22, size: 18, wind: -18, fall: 25, sway: 30, swing: 2.5, flip: 6, phase: 0.27 },
  { left: 72, top: 18, size: 22, wind: -40, fall: 21, sway: 48, swing: 3.3, flip: 8, phase: 0.55 },
  { left: 88, top: 12, size: 30, wind: -64, fall: 18, sway: 62, swing: 3.8, flip: 12, phase: 0.33 },
  { left: 81, top: 24, size: 16, wind: -14, fall: 26, sway: 28, swing: 2.4, flip: 6.5, phase: 0.86 },
  { left: 69, top: 21, size: 21, wind: -56, fall: 22, sway: 42, swing: 3, flip: 9.5, phase: 0.15 },
  { left: 94, top: 18, size: 24, wind: -34, fall: 20, sway: 50, swing: 3.4, flip: 10, phase: 0.63 },
  { left: 75, top: 13, size: 18, wind: -24, fall: 24, sway: 32, swing: 2.6, flip: 7.5, phase: 0.94 },
  { left: 86, top: 23, size: 26, wind: -72, fall: 20, sway: 54, swing: 3.5, flip: 10.5, phase: 0.5 },
  { left: 60, top: -4, size: 20, wind: -28, fall: 24, sway: 40, swing: 2.9, flip: 8.5, phase: 0.3 },
  { left: 48, top: -4, size: 26, wind: -22, fall: 21, sway: 56, swing: 3.7, flip: 11.5, phase: 0.76 },
  { left: 36, top: -4, size: 18, wind: -20, fall: 27, sway: 30, swing: 2.5, flip: 7, phase: 0.12 },
  { left: 28, top: -4, size: 22, wind: -16, fall: 23, sway: 46, swing: 3.2, flip: 9, phase: 0.58 },
  { left: 16, top: -4, size: 19, wind: -8, fall: 26, sway: 36, swing: 2.8, flip: 8, phase: 0.22 },
  { left: 90, top: 19, size: 22, wind: -58, fall: 22, sway: 44, swing: 3.2, flip: 9.5, phase: 0.19 },
  { left: 66, top: -4, size: 18, wind: -36, fall: 19, sway: 52, swing: 3.5, flip: 10, phase: 0.66 },
  { left: 54, top: -4, size: 24, wind: -18, fall: 25, sway: 38, swing: 2.7, flip: 8, phase: 0.48 },
  { left: 42, top: -4, size: 27, wind: -26, fall: 20, sway: 60, swing: 3.9, flip: 12, phase: 0.89 },
  { left: 22, top: -4, size: 23, wind: -12, fall: 18, sway: 48, swing: 3.3, flip: 10.5, phase: 0.37 },
  { left: 8, top: -4, size: 20, wind: 10, fall: 22, sway: 34, swing: 2.6, flip: 7.5, phase: 0.72 },
  { left: 3, top: -4, size: 26, wind: 14, fall: 24, sway: 42, swing: 3.1, flip: 9, phase: 0.05 },
  { left: 97, top: -4, size: 17, wind: -44, fall: 21, sway: 40, swing: 3, flip: 8.5, phase: 0.81 },
];

/**
 * Nền hồng, cành anh đào ở góc phải trên và cánh hoa rơi theo gió.
 * `soft`: cành nhỏ và nhạt hơn, cho trang có chữ nằm đè lên góc đó.
 */
export function SakuraBackground({ soft = false }: { soft?: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-b from-petal-100 to-petal-50"
      aria-hidden="true"
    >
      <SakuraBranch
        className={cn(
          "absolute -right-4 md:-top-1",
          soft
            ? "top-12 w-40 opacity-40 md:w-sm md:opacity-50 lg:w-lg"
            : "top-2 w-64 opacity-70 md:w-md lg:w-xl",
        )}
      />
      {PETALS.map(({ left, top, size, wind, fall, sway, swing, flip, phase }, index) => (
        // Ba lớp chuyển động chồng lên nhau: rơi theo gió, đong đưa, và lật cánh.
        <span
          key={`${left}-${top}`}
          className={`petal-fall absolute ${index % 3 === 2 ? "max-md:hidden" : ""}`}
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              "--wind": `${wind}vw`,
              "--fall": `${fall}s`,
              // Độ trễ âm để cánh hoa đã rải rác khắp màn hình ngay khi mở trang.
              "--delay": `${-fall * phase}s`,
              "--sway": `${sway}px`,
              "--swing": `${swing}s`,
              "--flip": `${flip}s`,
            } as CSSProperties
          }
        >
          <span className="petal-sway block">
            <svg viewBox="-20 -42 40 44" width={size} className="petal-flip block">
              <path d={PETAL} fill="url(#sakura-falling)" />
              <path d="M0-3C-1-14-1-22 0-30" fill="none" stroke="#ee8fae" strokeWidth="1" />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}
