import { Composition } from "remotion";
import { Dakheel, DAKHEEL_FRAMES } from "./Dakheel";
import { Edit, EDIT_FRAMES } from "./Edit";
import { Motion, MOTION_FRAMES } from "./Motion";
import { Legend, LEGEND_FRAMES } from "./Legend";
import { Premium, PREMIUM_FRAMES } from "./Premium";
import { Film, FILM_FRAMES } from "./Film";
import { Reel, REEL_FRAMES } from "./Reel";
import { Reel2, REEL2_FRAMES } from "./Reel2";
export const Root = () => (
  <>
    <Composition id="Dakheel" component={Dakheel} durationInFrames={DAKHEEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Edit" component={Edit} durationInFrames={EDIT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Motion" component={Motion} durationInFrames={MOTION_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Legend" component={Legend} durationInFrames={LEGEND_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Premium" component={Premium} durationInFrames={PREMIUM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel2" component={Reel2} durationInFrames={REEL2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reel" component={Reel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
