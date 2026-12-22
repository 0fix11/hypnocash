// Bausteine für KI-gebaute Drehorte (pipeline/build-set.ts): dieselben Teile wie von Hand, aber fehlertolerant.
// Fehlende oder kaputte Werte bekommen Ersatz statt eines Absturzes (Remotion bricht sonst das ganze Bild ab).
// Kinder werden mitgezeichnet (KI nutzt B gern als Gruppe), an der Position p.
import React from "react";
import * as S from "./Sets3D";
import * as D from "./Dioramas";
import * as C from "./Crew3D";

type V3 = [number, number, number];
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
const v3 = (v: unknown, d: V3): V3 => (Array.isArray(v) ? [num(v[0], d[0]), num(v[1], d[1]), num(v[2], d[2])] : d);
/** Detailstufe für Kugeln: ganze Zahl 0–3 (sonst stürzt three ab) */
const det = (v: unknown) => Math.max(0, Math.min(3, Math.round(num(v, 1))));
const col = (v: unknown, d = "#999999") => (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v) ? v : d);

/** Baustein absichern: Werte reparieren, Kinder an p anhängen */
function safe<P extends object>(get: () => React.FC<P>, fix: (p: Record<string, unknown>) => Record<string, unknown> | null): React.FC<Partial<P> & { children?: React.ReactNode }> {
  return (props) => {
    const { children, ...rest } = props as Record<string, unknown> & { children?: React.ReactNode };
    const f = fix(rest);
    const Comp = get(); // erst beim Zeichnen holen: Sets3D ↔ gen/ importieren sich gegenseitig
    const own = f ? <Comp {...(f as P)} /> : null;
    if (!children) return own;
    const p = v3(rest.p, [0, 0, 0]);
    return <>{own}<group position={p}>{children}</group></>;
  };
}
const base = (p: Record<string, unknown>) => ({ ...p, p: v3(p.p, [0, 0, 0]), c: col(p.c) });

export const rnd = (n: number) => S.rnd(n);
export const B = safe(() => S.B, (p) => ({ ...base(p), s: v3(p.s, [0.5, 0.5, 0.5]), ry: num(p.ry, 0), rz: num(p.rz, 0) }));
export const Cyl = safe(() => S.Cyl, (p) => ({ ...base(p), r: num(p.r, 0.2), h: num(p.h, 1), seg: num(p.seg, 10), rx: num(p.rx, 0), rz: num(p.rz, 0), r2: p.r2 === undefined ? undefined : num(p.r2, 0.2) }));
export const Cone = safe(() => S.Cone, (p) => ({ ...base(p), r: num(p.r, 0.3), h: num(p.h, 0.6), seg: num(p.seg, 9), rx: num(p.rx, 0), rz: num(p.rz, 0) }));
export const Ball = safe(() => S.Ball, (p) => ({ ...base(p), r: num(p.r, 0.2), d: det(p.d) }));
export const Roof = safe(() => S.Roof, (p) => ({ ...base(p), w: num(p.w, 2), d: num(p.d, 2), h: num(p.h, 0.8) }));
export const Blob = safe(() => D.Blob, (p) => ({ ...base(p), s: v3(p.s, [0.5, 0.3, 0.5]), r: v3(p.r, [0, 0, 0]), d: det(p.d) }));
export const Glow = safe(() => D.Glow, (p) => ({ ...base(p), r: num(p.r, 0.5), o: num(p.o, 0.3) }));
export const Orb = safe(() => D.Orb, (p) => ({ ...base(p), r: num(p.r, 0.3), e: col(p.e, col(p.c)) }));
export const Seg = safe(() => D.Seg, (p) => (Array.isArray(p.a) && Array.isArray(p.b) ? { ...p, a: v3(p.a, [0, 0, 0]), b: v3(p.b, [0, 1, 0]), r: num(p.r, 0.03), c: col(p.c) } : null));
export const Tube = safe(() => D.Tube, (p) => (Array.isArray(p.pts) && p.pts.length >= 2 ? { ...p, pts: (p.pts as unknown[]).map((q) => v3(q, [0, 0, 0])), r: num(p.r, 0.03), c: col(p.c) } : null));
export const House = safe(() => D.House, (p) => ({ ...base(p), w: num(p.w, 3), h: num(p.h, 3), d: num(p.d, 3), c: col(p.c, "#E8C9A0"), ry: num(p.ry, 0), seed: num(p.seed, 1) }));
export const Pine = safe(() => D.Pine, (p) => ({ ...p, p: v3(p.p, [0, 0, 0]), h: num(p.h, 2) }));
export const Palm = safe(() => D.Palm, (p) => ({ ...p, p: v3(p.p, [0, 0, 0]), h: num(p.h, 3), lean: num(p.lean, 0.12) }));
export const Crate = safe(() => C.Crate, (p) => ({ ...p, p: v3(p.p, [0, 0, 0]), ry: num(p.ry, 0), s: num(p.s, 1) }));
export const Jerry = safe(() => C.Jerry, (p) => ({ ...base(p), ry: num(p.ry, 0) }));
export const FilmLight = safe(() => C.FilmLight, (p) => ({ ...p, p: v3(p.p, [0, 0, 0]), ry: num(p.ry, 0), h: num(p.h, 2) }));
export const Reflector = safe(() => C.Reflector, (p) => ({ ...p, p: v3(p.p, [0, 0, 0]), ry: num(p.ry, 0) }));
