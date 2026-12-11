import React from "react";
import { AbsoluteFill } from "remotion";
import { Bruno, Pip, Tim } from "./characters/Cast";

const H: React.CSSProperties = { fontFamily: "Arial Black, Impact, sans-serif", color: "#161616", margin: 0 };
const Label: React.FC<{ t: string }> = ({ t }) => <div style={{ ...H, fontSize: 34, textAlign: "center" }}>{t}</div>;
const Cell: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", width: 340 }}>
    {children}
    <Label t={label} />
  </div>
);
const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", width: "100%" }}>{children}</div>
);

export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFF6E5", padding: 40, gap: 26, alignItems: "center" }}>
    <h1 style={{ ...H, fontSize: 92, lineHeight: 1 }}>
      MEET THE <span style={{ color: "#C0392B" }}>CAST</span>
    </h1>
    <Row>
      <Cell label="TIM · host"><Tim size={300} /></Cell>
      <Cell label="BRUNO · boss"><Bruno size={300} /></Cell>
      <Cell label="PIP · sidekick"><Pip size={300} /></Cell>
    </Row>
    <Row>
      <Cell label="happy"><Tim pose={{ expr: "happy", point: true, rot: { arm_back: -125 } }} size={260} /></Cell>
      <Cell label="shocked"><Bruno pose={{ expr: "shocked", rot: { head: 8, arm_l: 60, forearm_l: 80, arm_r: -60, forearm_r: -80, ear_l: -20, ear_r: 20 } }} size={260} /></Cell>
      <Cell label="happy"><Pip pose={{ expr: "happy", mouth: "wide", rot: { arm_r: -120, ear_l: -15 } }} size={260} /></Cell>
    </Row>
    <Row>
      <Cell label="director"><Tim pose={{ hat: "beret", prop: "none", gaze: [1, 0] }} size={250} /></Cell>
      <Cell label="king"><Bruno pose={{ hat: "crown", rot: { head: -6 } }} size={250} /></Cell>
      <Cell label="cowboy"><Pip pose={{ hat: "cowboy", expr: "shocked" }} size={250} /></Cell>
    </Row>
  </AbsoluteFill>
);
