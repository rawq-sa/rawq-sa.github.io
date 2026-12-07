import { Composition } from "remotion";
import { Dakheel, DAKHEEL_FRAMES } from "./Dakheel";
export const Root = () => (
  <Composition id="Dakheel" component={Dakheel} durationInFrames={DAKHEEL_FRAMES} fps={30} width={1080} height={1920} />
);
