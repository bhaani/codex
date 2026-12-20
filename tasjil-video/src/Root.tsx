import { Composition } from "remotion";
import { TOTAL, Video } from "./Video";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TasjilVideo"
      component={Video}
      durationInFrames={TOTAL}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
