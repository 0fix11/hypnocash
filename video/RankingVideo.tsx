import React from "react";
import {
  AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import type { Ranking, RankItem } from "../pipeline/schema";

export const HOOK = 75;      // 2,5 s
export const ITEM = 135;     // 4,5 s pro Platz
export const OUTRO = 75;     // 2,5 s
export const totalFrames = HOOK + 5 * ITEM + OUTRO;

const COLORS: Record<number, [string, string]> = {
  5: ["#1e3a8a", "#0f172a"],
  4: ["#6d28d9", "#1e1b4b"],
  3: ["#be185d", "#3b0764"],
  2: ["#c2410c", "#450a0a"],
  1: ["#ca8a04", "#3f2a00"],
};
const FONT = "'Arial Black', 'Segoe UI Black', Impact, sans-serif";
const BODY = "'Segoe UI', Arial, sans-serif";

const Background: React.FC<{ colors: [string, string] }> = ({ colors }) => {
  const f = useCurrentFrame();
  const angle = 160 + Math.sin(f / 40) * 20;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${angle}deg, ${colors[0]}, ${colors[1]})` }} />
  );
};

// Fortschrittsleiste oben: 5 4 3 2 1, aktueller Platz hervorgehoben
const RankBar: React.FC<{ current?: number }> = ({ current }) => (
  <div style={{ position: "absolute", top: 160, width: "100%", display: "flex", justifyContent: "center", gap: 24 }}>
    {[5, 4, 3, 2, 1].map((n) => (
      <div key={n} style={{
        width: 110, height: 110, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: FONT, fontSize: 56, color: "white",
        background: n === current ? "#facc15" : "rgba(255,255,255,0.12)",
        ...(n === current ? { color: "#111", transform: "scale(1.15)" } : {}),
        opacity: current !== undefined && n < current ? 0.35 : 1,
      }}>{n}</div>
    ))}
  </div>
);

const Hook: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill>
      <Background colors={["#111827", "#000000"]} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 90 }}>
        <div style={{
          fontFamily: FONT, fontSize: 104, lineHeight: 1.1, color: "white", textAlign: "center",
          transform: `scale(${0.6 + 0.4 * s})`, opacity: s, textShadow: "0 8px 30px rgba(0,0,0,0.6)",
        }}>{text}</div>
        <div style={{ marginTop: 50, fontFamily: FONT, fontSize: 64, color: "#facc15", opacity: interpolate(f, [25, 40], [0, 1], { extrapolateRight: "clamp" }) }}>
          TOP 5
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Item: React.FC<{ item: RankItem }> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 10 } });
  const nameIn = spring({ frame: f - 10, fps, config: { damping: 14 } });
  const factOpacity = interpolate(f, [30, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const statIn = spring({ frame: f - 50, fps, config: { damping: 12 } });
  const bob = Math.sin(f / 8) * 12;
  const isOne = item.rank === 1;
  return (
    <AbsoluteFill>
      <Background colors={COLORS[item.rank] ?? ["#333", "#000"]} />
      <RankBar current={item.rank} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 360, paddingLeft: 80, paddingRight: 80 }}>
        <div style={{ fontFamily: FONT, fontSize: 200, color: "#facc15", transform: `scale(${pop})`, lineHeight: 1 }}>
          #{item.rank}
        </div>
        <div style={{ fontSize: 260, marginTop: 20, transform: `translateY(${bob}px) scale(${pop})` }}>{item.emoji ?? "⭐"}</div>
        <div style={{
          fontFamily: FONT, fontSize: 78, lineHeight: 1.1, color: "white", textAlign: "center", marginTop: 30,
          transform: `translateX(${(1 - nameIn) * 600}px)`, opacity: nameIn,
        }}>{item.name}</div>
        <div style={{
          fontFamily: BODY, fontWeight: 600, fontSize: 52, lineHeight: 1.3, color: "rgba(255,255,255,0.92)",
          textAlign: "center", marginTop: 34, opacity: factOpacity,
        }}>{item.fact}</div>
        {item.stat ? (
          <div style={{
            marginTop: 40, padding: "18px 44px", borderRadius: 999, background: "white", color: "#111",
            fontFamily: FONT, fontSize: 56, transform: `scale(${statIn})`,
          }}>{item.stat}</div>
        ) : null}
        {isOne ? (
          <div style={{ position: "absolute", inset: 0, background: "white", opacity: interpolate(f, [0, 8], [0.8, 0], { extrapolateRight: "clamp" }) }} />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12 } });
  return (
    <AbsoluteFill>
      <Background colors={["#111827", "#000000"]} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 90 }}>
        <div style={{ fontFamily: FONT, fontSize: 92, color: "white", textAlign: "center", transform: `scale(${s})` }}>{text}</div>
        <div style={{ marginTop: 40, fontFamily: BODY, fontSize: 48, color: "#facc15" }}>👇 Comment below</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const RankingVideo: React.FC<{ ranking: Ranking }> = ({ ranking }) => {
  const items = [...ranking.items].sort((a, b) => b.rank - a.rank);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Sequence durationInFrames={HOOK}><Hook text={ranking.hook} /></Sequence>
      {items.map((it, i) => (
        <Sequence key={it.rank} from={HOOK + i * ITEM} durationInFrames={ITEM}><Item item={it} /></Sequence>
      ))}
      <Sequence from={HOOK + 5 * ITEM} durationInFrames={OUTRO}><Outro text={ranking.outro} /></Sequence>
    </AbsoluteFill>
  );
};
