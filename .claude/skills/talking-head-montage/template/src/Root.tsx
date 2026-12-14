import { Composition } from "remotion";
import { Main, DURATION_S, FPS } from "./Main";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Main"
      component={Main}
      durationInFrames={Math.ceil(DURATION_S * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
