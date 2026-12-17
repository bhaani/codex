import { Composition } from "remotion";
import { RneVideo, TOTAL } from "./Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="RneAmnesty" component={RneVideo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
