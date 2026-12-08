import { Composition } from "remotion";
import { Dakheel, DAKHEEL_FRAMES } from "./Dakheel";
import { Edit, EDIT_FRAMES } from "./Edit";
export const Root = () => (
  <>
    <Composition id="Dakheel" component={Dakheel} durationInFrames={DAKHEEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Edit" component={Edit} durationInFrames={EDIT_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
