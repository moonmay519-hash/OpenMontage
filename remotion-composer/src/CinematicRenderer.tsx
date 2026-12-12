
import React from "react";
import { loadSpaceGrotesk } from "./lib/localFonts";
import {
AbsoluteFill,
Audio,
CalculateMetadataFunction,
OffthreadVideo,
Sequence,
interpolate,
spring,
useCurrentFrame,
useVideoConfig,
} from "remotion";

import {
CinematicRendererProps,
CinematicTone,
CinematicVideoScene,
CinematicTitleScene,
CinematicSoundtrack,
} from "./cinematic/types";
import { resolveAsset } from "./lib/resolveAsset";

const FPS = 30;

const { fontFamily } = loadSpaceGrotesk(["400", "500", "700"]);

const toneGradient = (tone: CinematicTone) => {
switch (tone) {
case "steel":
return "linear-gradient(180deg, rgba(6,12,18,0.18) 0%, rgba(2,4,8,0.48) 100%)";
case "void":
return "linear-gradient(180deg, rgba(2,4,8,0.14) 0%, rgba(0,0,0,0.56) 100%)";
case "neutral":
return "linear-gradient(180deg, rgba(10,10,12,0.16) 0%, rgba(0,0,0,0.42) 100%)";
case "cold":
default:
return "linear-gradient(180deg, rgba(8,16,24,0.18) 0%, rgba(2,4,8,0.42) 100%)";
}
};

const SceneVideo: React.FC<{ scene: CinematicVideoScene }> = ({ scene }) => {
const frame = useCurrentFrame();
const { fps, width, height } = useVideoConfig();

const duration = Math.max(1, Math.round(scene.durationSeconds * fps));
const fadeIn = scene.fadeInFrames ?? 10;
const fadeOut = scene.fadeOutFrames ?? 10;

const opacity = Math.min(
fadeIn === 0
? 1
: interpolate(frame, [0, fadeIn], [0, 1], {
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
}),
fadeOut === 0
? 1
: interpolate(
frame,
[Math.max(0, duration - fadeOut), duration],
[1, 0],
{
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
},
),
);

const progress = frame / duration;
const isLaunch = scene.id === "sc4";
const isControl = scene.id === "sc2";
const isParadox = scene.id === "sc6";

const stars = Array.from({ length: 115 }, (_, i) => ({
x: (i * 137.5) % width,
y: (i * 83.7) % height,
size: 1 + (i % 3),
speed: 0.3 + (i % 5) * 0.16,
}));

const cyan = "#8bdfff";

return (
<AbsoluteFill
style={{
background: "#010308",
opacity,
overflow: "hidden",
}}
>
<OffthreadVideo
src={resolveAsset(scene.src)}
muted
startFrom={scene.trimBeforeSeconds !== undefined ? Math.round(scene.trimBeforeSeconds * fps) : undefined}
endAt={scene.trimAfterSeconds !== undefined ? Math.max(1, Math.round(scene.trimAfterSeconds * fps)) : undefined}
playbackRate={scene.playbackRate ?? 1}
style={{
width: "100%",
height: "100%",
objectFit: "cover",
filter: scene.filter ?? "contrast(1.08) saturate(0.72) brightness(0.72)",
}}
/>
<AbsoluteFill style={{ background: toneGradient(scene.tone ?? "cold") }} />
{stars.map((star, i) => (
<div
key={i}
style={{
position: "absolute",
left: star.x,
top: (star.y + frame * star.speed) % height,
width: star.size,
height: star.size,
borderRadius: "50%",
background: "#d9f3ff",
opacity: 0.3 + Math.abs(Math.sin(frame * 0.04 + i)) * 0.7,
boxShadow: `0 0 8px ${cyan}`,
}}
/>
))}

<div
style={{
position: "absolute",
width: isControl ? 300 : 610,
height: isControl ? 300 : 610,
borderRadius: "50%",
left: isControl ? "68%" : "50%",
top: isControl ? "8%" : "48%",
transform: `translate(-50%, -50%) scale(${1 + progress * 0.06})`,
background:
"radial-gradient(circle at 32% 28%, #a9d5ed 0%, #456d91 19%, #172d49 48%, #050b17 75%)",
boxShadow:
"0 0 90px rgba(75,160,220,0.24), inset -45px -20px 90px #000",
opacity: isLaunch ? 0.35 : 0.9,
}}
/>

{!isControl && (
<>
<div
style={{
position: "absolute",
left: "50%",
top: "48%",
width: 950,
height: 250,
border: `1px solid ${cyan}55`,
borderRadius: "50%",
transform: `translate(-50%, -50%) rotate(-18deg) rotate(${frame * 0.15}deg)`,
boxShadow: `0 0 24px ${cyan}22`,
}}
/>
<div
style={{
position: "absolute",
left: "50%",
top: "48%",
width: 1050,
height: 330,
border: "1px solid rgba(255,255,255,0.15)",
borderRadius: "50%",
transform: "translate(-50%, -50%) rotate(22deg)",
}}
/>
</>
)}

{isControl && (
<AbsoluteFill
style={{
justifyContent: "center",
padding: 100,
gap: 35,
}}
>
<div
style={{
color: cyan,
fontSize: 28,
letterSpacing: 12,
fontFamily,
}}
>
DEEP SPACE MONITORING
</div>

<div style={{ display: "flex", gap: 28, height: 300 }}>
{[0, 1, 2].map((n) => (
<div
key={n}
style={{
flex: 1,
border: "1px solid rgba(139,223,255,0.5)",
background: "rgba(10,35,58,0.65)",
padding: 24,
boxShadow: "0 0 30px rgba(50,160,220,0.12)",
}}
>
<div style={{ color: cyan, fontSize: 22 }}>
{["TELEMETRY", "ORBITAL DATA", "SIGNAL"][n]}
</div>

<div
style={{
marginTop: 35,
height: 3,
background: cyan,
width: `${35 + ((frame * (n + 2)) % 60)}%`,
}}
/>

<div
style={{
marginTop: 25,
color: "#d9efff",
fontSize: 19,
opacity: 0.65,
}}
>
{["SYSTEM ACTIVE", "TRACKING", "INCOMING"][n]}
</div>
</div>
))}
</div>

<div
style={{
color: "#b4d9ed",
fontSize: 20,
letterSpacing: 6,
opacity: 0.7,
}}
>
SIGNAL ANALYSIS // 01
</div>
</AbsoluteFill>
)}

{(isLaunch || isParadox) && (
<div
style={{
position: "absolute",
left: "50%",
top: isLaunch
? `${72 - progress * 34}%`
: `${48 + Math.sin(frame * 0.035) * 3}%`,
transform: `translate(-50%, -50%) scale(${isLaunch ? 1 : 0.72})`,
width: 24,
height: 150,
background:
"linear-gradient(90deg, #243b51, #e4f5ff 48%, #243b51)",
clipPath: "polygon(50% 0%, 100% 78%, 50% 100%, 0% 78%)",
filter: "drop-shadow(0 0 18px #8bdfff)",
}}
/>
)}

{isLaunch && (
<div
style={{
position: "absolute",
left: "50%",
top: `${76 - progress * 34}%`,
width: 20 + Math.sin(frame * 0.8) * 7,
height: 170,
transform: "translateX(-50%)",
background:
"linear-gradient(180deg, #e9fbff, #55caff 35%, transparent)",
filter: "blur(9px)",
}}
/>
)}

{isParadox && (
<div
style={{
position: "absolute",
left: "50%",
top: "48%",
width: 240 + (frame % 45) * 13,
height: 240 + (frame % 45) * 13,
border: `2px solid ${cyan}`,
borderRadius: "50%",
transform: "translate(-50%, -50%)",
opacity: 0.55 - (frame % 45) / 100,
boxShadow: `0 0 35px ${cyan}`,
}}
/>
)}

<AbsoluteFill
style={{
background:
"radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.78) 100%)",
}}
/>

<AbsoluteFill
style={{
background:
"repeating-linear-gradient(180deg, rgba(255,255,255,0.025) 0px, transparent 2px, transparent 5px)",
opacity: 0.22,
}}
/>
</AbsoluteFill>
);
};

const SignalTexture: React.FC<{
accent: string;
intensity: number;
lineCount: number;
}> = ({ accent, intensity, lineCount }) => {
const frame = useCurrentFrame();
const { width: frameWidth } = useVideoConfig();

return (
<AbsoluteFill style={{ pointerEvents: "none" }}>
{new Array(lineCount).fill(true).map((_, index) => {
const pulse = Math.max(0, Math.sin(frame * 0.06 + index * 0.85));
const opacity = (0.025 + pulse * 0.07) * intensity;
const width = 18 + ((index * 37) % 56);
const top = 140 + index * 42;
const left = index % 2 === 0 ? 0 : frameWidth - width;

return (
<div
key={index}
style={{
position: "absolute",
top,
left,
width,
height: 1,
background: accent,
boxShadow: `0 0 16px ${accent}`,
opacity,
}}
/>
);
})}
<div
style={{
position: "absolute",
inset: 0,
background:
"repeating-linear-gradient(180deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 2px, transparent 6px)",
opacity: 0.12 * intensity,
}}
/>
</AbsoluteFill>
);
};

const TitleCard: React.FC<{
text: string;
accent: string;
intensity: number;
titleFontSize: number;
titleWidth: number;
signalLineCount: number;
backgroundSrc?: string;
backgroundTrimBeforeSeconds?: number;
backgroundTrimAfterSeconds?: number;
variant?: "plate" | "overlay";
}> = ({
text,
accent,
intensity,
titleFontSize,
titleWidth,
signalLineCount,
backgroundSrc,
backgroundTrimBeforeSeconds,
backgroundTrimAfterSeconds,
variant = "plate",
}) => {
const frame = useCurrentFrame();
const { fps, durationInFrames } = useVideoConfig();

const container = spring({
fps,
frame,
config: { damping: 22, stiffness: 80 },
});

const exit = interpolate(
frame,
[durationInFrames - 14, durationInFrames],
[1, 0],
{ extrapolateLeft: "clamp", extrapolateRight: "clamp" },
);

const lines = text.split(/\r?\n/);
const staggerFrames = 3;
const wordFadeFrames = 14;

const lineGrow = interpolate(frame, [0, 22], [0, 1], {
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
});

const flareOpacity =
0.22 + Math.max(0, Math.sin(frame * 0.09)) * 0.18 * intensity;

const bgScale = interpolate(frame, [0, durationInFrames], [1.04, 1.1], {
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
});

const bgTrimBefore =
backgroundTrimBeforeSeconds !== undefined
? Math.round(backgroundTrimBeforeSeconds * fps)
: undefined;

const bgTrimAfter =
backgroundTrimAfterSeconds !== undefined
? Math.round(backgroundTrimAfterSeconds * fps)
: undefined;

const plateBg =
variant === "overlay"
? "transparent"
: "radial-gradient(ellipse at 50% 50%, rgba(8,14,22,0.78) 0%, rgba(2,4,8,0.92) 58%, rgba(0,0,0,1) 100%)";

return (
<AbsoluteFill
style={{
background: "#000",
justifyContent: "center",
alignItems: "center",
}}
>
{backgroundSrc ? (
<>
<AbsoluteFill style={{ transform: `scale(${bgScale})`, opacity: 0.62 }}>
<OffthreadVideo
muted
src={resolveAsset(backgroundSrc)}
trimBefore={bgTrimBefore}
trimAfter={bgTrimAfter}
style={{
width: "100%",
height: "100%",
objectFit: "cover",
filter: "contrast(1.08) saturate(0.55) brightness(0.55) blur(4px)",
}}
/>
</AbsoluteFill>
<AbsoluteFill
style={{
background:
"linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.35) 40%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.78) 100%)",
}}
/>
</>
) : null}

<AbsoluteFill style={{ background: plateBg }} />

<SignalTexture
accent={accent}
intensity={intensity * 0.7}
lineCount={signalLineCount}
/>

<div
style={{
position: "absolute",
width: 1100 * lineGrow,
height: 1,
background: accent,
boxShadow: `0 0 24px ${accent}`,
opacity: flareOpacity * exit,
transform: "translateY(-118px)",
}}
/>

<div
style={{
position: "absolute",
width: 1100 * lineGrow,
height: 1,
background: accent,
boxShadow: `0 0 24px ${accent}`,
opacity: flareOpacity * 0.75 * exit,
transform: "translateY(118px)",
}}
/>

<div
style={{
opacity: exit,
width: titleWidth,
textAlign: "center",
fontFamily,
fontWeight: 500,
fontSize: titleFontSize,
lineHeight: 1.12,
letterSpacing: "0.16em",
color: "#f6f4ee",
textTransform: "uppercase",
textShadow: "0 0 34px rgba(255,255,255,0.10), 0 0 2px rgba(0,0,0,0.8)",
}}
>
{(() => {
let wordCounter = 0;
return lines.map((line, lineIdx) => {
const tokens = line.split(/(\s+)/).filter((w) => w.length > 0);

return (
<div key={lineIdx} style={{ display: "block" }}>
{tokens.map((word, tokenIndex) => {
if (/^\s+$/.test(word)) {
return <span key={tokenIndex}>&nbsp;</span>;
}

const startFrame = wordCounter * staggerFrames;
wordCounter += 1;

const wordOpacity = interpolate(
frame,
[startFrame, startFrame + wordFadeFrames],
[0, 1],
{ extrapolateLeft: "clamp", extrapolateRight: "clamp" },
);

const blur = interpolate(
frame,
[startFrame, startFrame + wordFadeFrames],
[6, 0],
{ extrapolateLeft: "clamp", extrapolateRight: "clamp" },
);

const ty = interpolate(
frame,
[startFrame, startFrame + wordFadeFrames],
[14, 0],
{ extrapolateLeft: "clamp", extrapolateRight: "clamp" },
);

return (
<span
key={tokenIndex}
style={{
display: "inline-block",
opacity: wordOpacity,
filter: `blur(${blur}px)`,
transform: `translateY(${ty}px)`,
}}
>
{word}
</span>
);
})}
</div>
);
});
})()}
</div>

<div
style={{
position: "absolute",
width: 6,
height: 6,
borderRadius: "50%",
background: accent,
boxShadow: `0 0 18px ${accent}`,
opacity: 0.55 * container * exit,
transform: "translateY(172px)",
}}
/>
</AbsoluteFill>
);
};
export const Soundtrack: React.FC<{
track: CinematicSoundtrack;
durationInFrames: number;
}> = ({ track, durationInFrames }) => {
const { fps } = useVideoConfig();
const fadeInFrames = Math.max(0, Math.round((track.fadeInSeconds ?? 0) * fps));
const fadeOutFrames = Math.max(0, Math.round((track.fadeOutSeconds ?? 0) * fps));
const startFrom =
track.trimBeforeSeconds !== undefined
? Math.max(0, Math.round(track.trimBeforeSeconds * fps))
: undefined;
const endAt =
track.trimAfterSeconds !== undefined
? Math.max(1, Math.round(track.trimAfterSeconds * fps))
: undefined;

return (
<Audio
src={resolveAsset(track.src)}
startFrom={startFrom}
endAt={endAt}
volume={(frame) => {
const baseVolume = track.volume ?? 0.35;
const fadeInVolume =
fadeInFrames > 0
? interpolate(frame, [0, fadeInFrames], [0, baseVolume], {
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
})
: baseVolume;
const fadeOutVolume =
fadeOutFrames > 0
? interpolate(
frame,
[Math.max(0, durationInFrames - fadeOutFrames), durationInFrames],
[baseVolume, 0],
{
extrapolateLeft: "clamp",
extrapolateRight: "clamp",
},
)
: baseVolume;
return Math.min(fadeInVolume, fadeOutVolume);
}}
/>
);
};

export const calculateCinematicMetadata:
CalculateMetadataFunction<CinematicRendererProps> = async ({ props }) => {
const fps = typeof props.fps === "number" ? props.fps : FPS;
const totalFrames = props.scenes.reduce(
(max, scene) =>
Math.max(
max,
Math.round((scene.startSeconds + scene.durationSeconds) * fps),
),
0,
);

return {
durationInFrames: totalFrames,
fps,
width: typeof props.width === "number" ? props.width : 1920,
height: typeof props.height === "number" ? props.height : 1080,
};
};

export const CinematicRenderer: React.FC<CinematicRendererProps> = ({
scenes,
soundtrack,
music,
titleFontSize = 78,
titleWidth = 1320,
signalLineCount = 18,
}) => {
const { fps, durationInFrames } = useVideoConfig();
const soundtrackConfig = soundtrack ?? music;

return (
<AbsoluteFill
style={{
backgroundColor: "#020611",
overflow: "hidden",
}}
>
{scenes.map((scene) => (
<Sequence
key={scene.id}
from={Math.round(scene.startSeconds * fps)}
durationInFrames={Math.max(1, Math.round(scene.durationSeconds * fps))}
>
{scene.kind === "title" ? (
<TitleCard
text={(scene as CinematicTitleScene).text}
accent={(scene as CinematicTitleScene).accent ?? "#89d7ff"}
intensity={(scene as CinematicTitleScene).intensity ?? 1}
titleFontSize={titleFontSize}
titleWidth={titleWidth}
signalLineCount={signalLineCount}
backgroundSrc={(scene as CinematicTitleScene).backgroundSrc}
backgroundTrimBeforeSeconds={(scene as CinematicTitleScene).backgroundTrimBeforeSeconds}
backgroundTrimAfterSeconds={(scene as CinematicTitleScene).backgroundTrimAfterSeconds}
variant={(scene as CinematicTitleScene).variant}
/>
) : (
<SceneVideo scene={scene as CinematicVideoScene} />
)}
</Sequence>
))}

{soundtrackConfig ? (
<Soundtrack
track={soundtrackConfig}
durationInFrames={durationInFrames}
/>
) : null}
</AbsoluteFill>
);
};
