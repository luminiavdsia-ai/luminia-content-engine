import React from "react";
import { F } from "../lib/fonts";
import { E, mix, p, springy } from "../lib/motion";
import { useLayout } from "../ui/Scene";
import { Amapola } from "../sites/Amapola";
import { GRAD_LIGHT } from "../ui/Text";
import { MovTile } from "./Hook";

const Tile: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; out: number; children: React.ReactNode }> = ({ t, at, x, y, w, h, out, children }) => {
  const k = Math.min(1.03, springy(t, at - 0.05, { freq: 2.1, damping: 0.78 }));
  const o = p(t, at - 0.05, 0.25) * (1 - p(t, out, 0.4, E.in));
  if (o <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 40,
        background: "#fff",
        boxShadow: "0 0 0 1px rgba(0,0,0,0.04), 0 40px 80px -40px rgba(30,30,70,0.25)",
        overflow: "hidden",
        opacity: o,
        transform: `translateY(${(1 - Math.min(1, k)) * 40}px) scale(${mix(0.94, 1, Math.min(1, k)) * mix(1, 0.96, p(t, out, 0.4))})`,
        filter: o < 0.99 ? `blur(${(1 - o) * 10}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

const Label: React.FC<{ text: string; size: number; t: number; at: number }> = ({ text, size, t, at }) => {
  const k = p(t, at, 0.7, E.out);
  return (
    <div style={{ fontFamily: F.ui, fontWeight: 750, fontSize: size, letterSpacing: "-0.045em", lineHeight: 1.0, opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: k < 0.99 ? `blur(${(1 - k) * 10}px)` : undefined }}>
      <span style={{ backgroundImage: GRAD_LIGHT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingBottom: "0.08em" }}>{text}</span>
    </div>
  );
};

/** 20.0 – 25.2 s: Apple-style bento grid – fast, secure, easy to find. */
export const Bento: React.FC<{ t: number }> = ({ t }) => {
  const L = useLayout();
  const { W, v } = L;
  if (t < 19.8 || t > 25.4) return null;
  const out = 24.75;

  // geometry
  const A = v ? { x: 60, y: 200, w: W - 120, h: 640 } : { x: 150, y: 170, w: 760, h: 740 };
  const Bt = v ? { x: 60, y: 870, w: W - 120, h: 380 } : { x: 940, y: 170, w: 830, h: 355 };
  const Cc = v ? { x: 60, y: 1280, w: W - 120, h: 460 } : { x: 940, y: 555, w: 830, h: 355 };

  // A: page load
  const load = p(t, 20.25, 0.55, E.inOut);
  const secs = (0.6 * load).toFixed(1).replace(".", ",");
  const pageIn = p(t, 20.75, 0.4, E.out);
  // B: padlock
  const lock = p(t, 21.15, 0.22, E.in);
  const burst = Math.max(0, 1 - Math.abs(t - 21.4) / 0.35);
  // C: ranking
  const climb = p(t, 22.1, 0.55, E.inOut);
  const rows = [
    { name: "Movere · Fisioterapia en Zaragoza", url: "movere.es", ours: true },
    { name: "", url: "", ours: false },
    { name: "", url: "", ours: false },
  ];
  const ourPos = mix(2, 0, climb);
  const badge = Math.min(1.08, springy(t, 22.62, { freq: 2.6, damping: 0.6 }));

  const miniW = Math.min(A.w - 120, (A.h - 280 - 44) / 0.6);
  const miniScale = miniW / 1440;

  return (
    <>
      <Tile t={t} at={20.15} {...A} out={out}>
        <div style={{ padding: v ? "40px 44px" : "48px 54px" }}>
          <Label text="Rápida." size={v ? 96 : 104} t={t} at={20.15} />
          <div style={{ fontFamily: F.ui, fontSize: v ? 30 : 26, color: "#6E6E73", fontWeight: 500, marginTop: 10 }}>
            Carga en <b style={{ color: "#1D1D1F", fontVariantNumeric: "tabular-nums" }}>{secs} s</b> en cualquier dispositivo.
          </div>
        </div>
        {/* mini browser */}
        <div style={{ position: "absolute", left: (A.w - miniW) / 2, width: miniW, bottom: 50, height: miniW * 0.6 + 44, borderRadius: 22, overflow: "hidden", background: "#F4F4F6", boxShadow: "0 0 0 1px rgba(0,0,0,0.06), 0 30px 60px -30px rgba(0,0,0,0.3)" }}>
          <div style={{ height: 44, display: "flex", alignItems: "center", gap: 7, padding: "0 16px", position: "relative" }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div key={c} style={{ width: 11, height: 11, borderRadius: 9, background: c }} />
            ))}
            <div style={{ marginLeft: 20, flex: 1, height: 24, borderRadius: 7, background: "#E6E6EA", fontFamily: F.ui, fontSize: 13, display: "flex", alignItems: "center", paddingLeft: 12, color: "#3A3A3C" }}>floristeriaamapola.es</div>
            <div style={{ position: "absolute", left: 0, bottom: 0, height: 3, width: `${load * 100}%`, background: "#30D158", opacity: 1 - pageIn }} />
          </div>
          <div style={{ position: "relative", height: miniW * 0.6, overflow: "hidden", background: "#FBF6F1" }}>
            <div style={{ transform: `scale(${miniScale})`, transformOrigin: "0 0", width: 1440, opacity: pageIn }}>
              <Amapola t={pageIn > 0 ? t - 20.75 : 0} />
            </div>
          </div>
        </div>
      </Tile>

      <Tile t={t} at={21.12} {...Bt} out={out}>
        <div style={{ display: "flex", alignItems: "center", height: "100%", padding: v ? "0 50px" : "0 56px", gap: v ? 44 : 50 }}>
          <div style={{ position: "relative", width: 150, height: 170, flexShrink: 0 }}>
            <div style={{ position: "absolute", left: 75 - 110 * burst, top: 95 - 110 * burst, width: 220 * burst, height: 220 * burst, borderRadius: 999, background: `rgba(48,209,88,${0.25 * burst})` }} />
            <svg width="150" height="170" viewBox="0 0 150 170" style={{ position: "absolute", inset: 0 }}>
              <path d={`M42 ${80 - 22 * (1 - lock)} V${52 - 22 * (1 - lock)} a33 33 0 0 1 66 0 V${80 - 22 * (1 - lock)}`} stroke="#1D1D1F" strokeWidth="13" fill="none" strokeLinecap="round" />
              <rect x="20" y="74" width="110" height="88" rx="22" fill={lock > 0.99 ? "#30D158" : "#1D1D1F"} />
              <circle cx="75" cy="112" r="10" fill="#fff" />
              <rect x="70" y="112" width="10" height="24" rx="5" fill="#fff" />
            </svg>
          </div>
          <div>
            <Label text="Segura." size={v ? 88 : 84} t={t} at={21.12} />
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              {["HTTPS", "RGPD", "Copias diarias"].map((c, i) => (
                <div key={c} style={{ padding: "10px 18px", borderRadius: 99, background: "#F2F2F5", fontFamily: F.ui, fontWeight: 650, fontSize: v ? 24 : 20, color: "#1D1D1F", opacity: p(t, 21.35 + i * 0.1, 0.4) }}>
                  {c}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Tile>

      <Tile t={t} at={21.92} {...Cc} out={out}>
        <div style={{ padding: v ? "40px 50px" : "38px 50px", display: "flex", gap: 40, height: "100%", boxSizing: "border-box", flexDirection: v ? "column" : "row" }}>
          <div style={{ width: v ? undefined : 300, flexShrink: 0 }}>
            <Label text="Fácil de encontrar." size={v ? 76 : 64} t={t} at={21.95} />
          </div>
          <div style={{ flex: 1, position: "relative" }}>
            <div style={{ height: 50, borderRadius: 25, background: "#F2F2F5", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", fontFamily: F.ui, fontSize: v ? 24 : 19, color: "#1D1D1F" }}>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <circle cx="10.5" cy="10.5" r="6.5" stroke="#8E8E93" strokeWidth="2.4" fill="none" />
                <path d="M15.5 15.5L20 20" stroke="#8E8E93" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              fisioterapeuta en zaragoza
            </div>
            <div style={{ position: "relative", height: 3 * 76, marginTop: 14 }}>
              {rows.map((r, i) => {
                const y = (r.ours ? ourPos : i - 1 + climb) * 76;
                return (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: y,
                      height: 66,
                      borderRadius: 16,
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "0 14px",
                      background: r.ours ? `rgba(79,91,213,${0.06 + 0.06 * climb})` : "transparent",
                      boxShadow: r.ours ? `0 ${10 * climb}px ${30 * climb}px -16px rgba(79,91,213,0.5)` : undefined,
                      zIndex: r.ours ? 2 : 1,
                    }}
                  >
                    {r.ours ? <MovTile size={42} /> : <div style={{ width: 42, height: 42, borderRadius: 11, background: "rgba(0,0,0,0.06)" }} />}
                    {r.ours ? (
                      <div style={{ fontFamily: F.ui }}>
                        <div style={{ fontWeight: 700, fontSize: v ? 22 : 18, color: "#1D1D1F" }}>{r.name}</div>
                        <div style={{ fontSize: v ? 17 : 14, color: "#6E6E73" }}>{r.url} · ★ 4,9</div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ width: 260, height: 12, borderRadius: 6, background: "rgba(0,0,0,0.08)" }} />
                        <div style={{ width: 170, height: 9, borderRadius: 6, background: "rgba(0,0,0,0.05)" }} />
                      </div>
                    )}
                    {r.ours && badge > 0.01 && (
                      <div style={{ marginLeft: "auto", padding: "8px 14px", borderRadius: 99, background: "#1D1D1F", color: "#fff", fontFamily: F.ui, fontWeight: 750, fontSize: v ? 22 : 18, transform: `scale(${badge})` }}>#1</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Tile>
    </>
  );
};
