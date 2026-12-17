import { Composition } from "remotion";
import { RneVideo, TOTAL } from "./Video";
import { RnePaperVideo, PAPER_TOTAL } from "./paper/Video";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="RneAmnesty" component={RneVideo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="RnePaperCut" component={RnePaperVideo} durationInFrames={PAPER_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
