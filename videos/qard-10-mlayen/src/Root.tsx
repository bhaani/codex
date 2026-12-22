import {Composition} from 'remotion';
import {Video, TOTAL} from './Video';
// 109 s = 1 min 49 s
export const Root = () => <Composition id="Qard" component={Video} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />;
