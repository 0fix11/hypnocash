import React from "react";
import { ActionsSheet, GenPropTest, LocationViews, SetSheet, OutfitSheet, PropsSheet, SetsSheet } from "./story/SetsPreview";
import { Composition } from "remotion";
import { Room3D, room3dFrames } from "./three/Room3D";
import { SetsTest } from "./three/SetsTest";
import { ROULETTE_F, Roulette3D } from "./three/Roulette3D";
import { RankingVideo, totalFrames } from "./RankingVideo";
import { CastSheet } from "./CastSheet";
import { Avatar, Banner } from "./Avatar";
import { CastDemo, castDemoFrames } from "./CastDemo";
import { VoiceDemo, voiceDemoFrames } from "./VoiceDemo";
import sample from "../data/sample-ranking.json";
import sampleStory from "../data/sample-story.json";
import { StoryVideo, calculateStoryMetadata } from "./story/StoryVideo";
import type { Story } from "../pipeline/story-schema";
import type { Ranking } from "../pipeline/schema";

export const Root: React.FC = () => (
  <>
    <Composition
      id="Ranking"
      component={RankingVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={totalFrames}
      defaultProps={{ ranking: sample as Ranking }}
    />
    <Composition
      id="Story"
      component={StoryVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      calculateMetadata={calculateStoryMetadata}
      defaultProps={{ story: sampleStory as Story }}
    />
    <Composition id="Room3D" component={Room3D} width={1080} height={1920} fps={30} durationInFrames={room3dFrames} />
    {/* Prüfbild Movie-Roulette: movie = Filmtitel, Bild 83 zeigt dessen Miniatur in der Mitte */}
    <Composition id="RouletteTest" component={({ movie }: { movie: string }) => <Roulette3D story={{ movie, scenes: [] } as unknown as Story} />} width={1080} height={1920} fps={30} durationInFrames={ROULETTE_F} defaultProps={{ movie: "Jaws" }} />
    <Composition id="SetsTest" component={SetsTest} width={1080} height={1920} fps={30} durationInFrames={240} defaultProps={{ setting: "living_room_xmas" as const }} />
    <Composition id="Banner" component={Banner} width={2560} height={1440} fps={30} durationInFrames={1} />
    <Composition id="Avatar" component={Avatar} width={800} height={800} fps={30} durationInFrames={1} />
    <Composition id="Cast" component={CastSheet} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="CastDemo" component={CastDemo} width={1080} height={1920} fps={30} durationInFrames={castDemoFrames} />
    <Composition id="VoiceDemo" component={VoiceDemo} width={1080} height={1920} fps={30} durationInFrames={voiceDemoFrames} />
    <Composition id="SetsSheet" component={SetsSheet} width={1080} height={2400} fps={30} durationInFrames={60} />
    <Composition id="PropsSheet" component={PropsSheet} width={1080} height={1520} fps={30} durationInFrames={60} />
    <Composition id="ActionsSheet" component={ActionsSheet} width={1080} height={5280} fps={30} durationInFrames={150} />
    <Composition id="GenPropTest" component={GenPropTest} width={1350} height={750} fps={30} durationInFrames={300} defaultProps={{ kind: "", setting: "office" as const }} />
    <Composition id="LocationViews" component={LocationViews} width={1080} height={1920} fps={30} durationInFrames={120} defaultProps={{ setting: "desert_location" as const, yaw: 0, pitch: 0, sick: false }} />
    <Composition id="SetSheet" component={SetSheet} width={4320} height={1920} fps={30} durationInFrames={120} defaultProps={{ setting: "desert_location" }} />
    <Composition id="OutfitSheet" component={OutfitSheet} width={1080} height={3500} fps={30} durationInFrames={1} />
  </>
);
