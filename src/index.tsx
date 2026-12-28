import React from "react";
import { Composition, registerRoot } from "remotion";
import { MASTER_VIDEO } from "@winplaybox/video-core/core";
import { LiarLineupComposition, liarLineupDuration, liarLineupForDay, withSpokenDurations, type LiarLineup } from "@winplaybox/style-neon-arcade";

const Root: React.FC = () => (
  <Composition
    id="LiarLineup"
    component={LiarLineupComposition}
    width={MASTER_VIDEO.width}
    height={MASTER_VIDEO.height}
    fps={MASTER_VIDEO.fps}
    durationInFrames={liarLineupDuration(liarLineupForDay(1))}
    defaultProps={liarLineupForDay(1)}
    calculateMetadata={async ({ props }) => {
      const timed = await withSpokenDurations(props as LiarLineup);
      return { durationInFrames: liarLineupDuration(timed), props: timed };
    }}
  />
);
registerRoot(Root);
