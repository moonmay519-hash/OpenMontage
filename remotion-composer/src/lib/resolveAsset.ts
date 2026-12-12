import { staticFile } from "remotion";

const isRemoteAsset = (src: string): boolean =>
  src.startsWith("http://") ||
  src.startsWith("https://") ||
  src.startsWith("data:");

const isWindowsAbsolutePath = (src: string): boolean =>
  /^[A-Za-z]:[\\/]/.test(src);

/** Resolve public assets and absolute filesystem paths consistently. */
export const resolveAsset = (src: string): string => {
  if (/^(https?:|data:|blob:|file:)/i.test(src)) return src;
  if (src.startsWith("/")) return src;
  return staticFile(src);
};
