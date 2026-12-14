import React from "react";
import { interpolate } from "remotion";
import { E, clamp, p } from "../lib/motion";

const L_PATH = "M17 16V58A57 57 0 0 0 74 115H104A11 11 0 0 0 104 93H74A35 35 0 0 1 39 58V16A11 11 0 0 0 17 16Z";
const WORD_PATH =
  "M155.4 115L140.9 115L140.9 33.6L155.4 33.6ZM183.1 116.2Q177.3 116.2 173.2 114Q169.1 111.7 166.8 107.4Q164.6 103.1 164.6 97L164.6 55.8L179 55.8L179 92.5Q179 98 181.4 101.3Q183.7 104.7 190.2 104.7Q195.1 104.7 197.9 102.7Q200.7 100.8 201.9 97.3Q203.1 93.7 203.1 88.9L203.8 94.6Q203.2 100.1 200.9 105Q198.6 109.9 194.2 113.1Q189.9 116.2 183.1 116.2ZM217.4 115L203.1 115L203.1 55.8L217.4 55.8ZM314.5 115L300 115L300 78.3Q300 72.2 297.4 69.2Q294.9 66.2 288.9 66.2Q285.1 66.2 282.7 68.1Q280.3 70 279.2 73.6Q278 77.1 278 82L277.3 76.2Q277.9 70.8 280.1 65.8Q282.3 60.8 286.5 57.7Q290.6 54.6 297.2 54.6Q305.6 54.6 310 59.6Q314.5 64.6 314.5 73.8ZM241.6 115L227.1 115L227.1 55.8L241.6 55.8ZM278 115L263.5 115L263.5 78.3Q263.5 72.2 261 69.2Q258.4 66.2 252.5 66.2Q248.6 66.2 246.2 68.1Q243.9 70 242.7 73.6Q241.6 77.1 241.6 82L240.8 76.2Q241.4 70.8 243.6 65.8Q245.8 60.8 250 57.7Q254.2 54.6 260.8 54.6Q269.1 54.6 273.6 59.6Q278 64.6 278 73.8ZM338.1 115L323.7 115L323.7 55.8L338.1 55.8ZM400.5 115L386.2 115L386.2 78.3Q386.2 72.8 383.9 69.5Q381.7 66.2 375 66.2Q370.2 66.2 367.4 68.1Q364.6 70 363.4 73.6Q362.1 77.1 362.1 82L361.4 76.2Q362 70.8 364.3 65.8Q366.6 60.8 370.9 57.7Q375.3 54.6 382.1 54.6Q390.7 54.6 395.6 59.6Q400.5 64.6 400.5 73.8ZM362.1 115L347.7 115L347.7 55.8L362.1 55.8ZM424.3 115L409.8 115L409.8 55.8L424.3 55.8ZM486.5 115L477.7 115Q474.6 115 471.9 113.9Q469.3 112.8 467.8 110.3Q466.2 107.8 466.2 103.6L466.2 81.3L466.3 79.4Q466.3 73.9 464.1 70.5Q461.9 67.1 455.1 67.1Q449.3 67.1 444.7 70.2Q440.2 73.2 437.5 77.8L429.2 67.5Q431.7 64.3 435.6 61.4Q439.4 58.5 444.7 56.6Q450 54.6 456.5 54.6Q467.5 54.6 473.6 60.6Q479.7 66.5 479.7 77.5L479.7 99.4Q479.7 101.4 480.4 102.2Q481.2 103 482.8 103L486.5 103ZM446.5 116.2Q439.3 116.2 435.1 112.4Q430.8 108.7 430.8 102.1Q430.8 95.8 435 91.7Q439.2 87.5 446.6 84.7L467.9 76L469.5 84.9L451.6 92.9Q447.8 94.6 446.2 96.2Q444.5 97.9 444.5 100.1Q444.5 102.5 446.3 103.8Q448.1 105.2 451.6 105.2Q454.9 105.2 457.6 104.2Q460.3 103.3 462.3 101.6Q464.2 99.9 465.2 97.6Q466.2 95.2 466.2 92.3L466.5 98Q465.8 102 463.6 106.3Q461.3 110.5 457.1 113.4Q452.9 116.2 446.5 116.2Z";

/**
 * Luminia logo animated from t=0 (seconds): the L grows, the glowing dot springs in, the wordmark wipes in.
 * `dark` = on a dark background (paper wordmark); otherwise navy wordmark for light backgrounds.
 */
export const Logo: React.FC<{ width: number; t: number; dark?: boolean; uid: string }> = ({ width, t, dark, uid }) => {
  const lP = p(t, 0, 0.75, E.out);
  const dotP = interpolate(t, [0.38, 0.95], [0, 1], { ...clamp, easing: E.outBack });
  const wordP = p(t, 0.6, 0.95, E.out);
  const idot1 = p(t, 1.15, 0.45, E.outBack);
  const idot2 = p(t, 1.28, 0.45, E.outBack);
  const glow = interpolate(t, [0.8, 1.3, 2.6], [0, 1, 0.6], clamp);
  const ink = dark ? "#F4F5FB" : "#0B1330";
  const id = (s: string) => `${uid}-${s}`;
  return (
    <svg viewBox="0 0 492 130" width={width} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id={id("flow")} gradientUnits="userSpaceOnUse" x1="30" y1="16" x2="104" y2="104">
          <stop offset="0" stopColor={dark ? "#61699F" : "#4B54A8"} />
          <stop offset=".55" stopColor={dark ? "#7D89DB" : "#6A76D6"} />
          <stop offset="1" stopColor={dark ? "#C9CEF7" : "#A9B2F2"} />
        </linearGradient>
        <radialGradient id={id("dot")} cx="40%" cy="38%" r="62%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".5" stopColor="#DCE0FA" />
          <stop offset="1" stopColor="#A6AEF0" />
        </radialGradient>
        <filter id={id("blur")} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <clipPath id={id("word")}>
          <rect x="130" y="0" width={370 * wordP} height="130" />
        </clipPath>
        <clipPath id={id("l")}>
          <rect x="0" y={120 - 120 * lP} width="120" height="130" />
        </clipPath>
      </defs>
      <path d={L_PATH} fill={`url(#${id("flow")})`} clipPath={`url(#${id("l")})`} />
      <circle cx="78" cy="52" r={34} fill="#8E98F0" opacity={(dark ? 0.6 : 0.45) * glow} filter={`url(#${id("blur")})`} />
      <circle cx="78" cy="52" r={15 * dotP} fill={dark ? `url(#${id("dot")})` : "#7C86E6"} />
      <g clipPath={`url(#${id("word")})`}>
        <path d={WORD_PATH} fill={ink} style={{ translate: `${(1 - wordP) * -24}px 0px` }} />
      </g>
      <circle cx="330.9" cy="40.6" r={7.5 * idot1} fill={ink} />
      <circle cx="417.1" cy="40.6" r={7.5 * idot2} fill={ink} />
    </svg>
  );
};
