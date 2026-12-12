import { planAstraSession } from "./astraSession.js";

function numArg(argv: string[], key: string, def: number): number {
  const i = argv.indexOf(key);
  return i >= 0 && argv[i + 1] ? Number(argv[i + 1]) : def;
}

const argv = process.argv.slice(2);
const out = planAstraSession({
  persistentHours: numArg(argv, "--hours", 4),
  inputTokens: numArg(argv, "--input-tokens", 320000),
  cachedTokens: numArg(argv, "--cached-tokens", 240000),
  outputTokens: numArg(argv, "--output-tokens", 18000),
  nativeAudioVideo: argv.includes("--multimodal"),
});

console.log(JSON.stringify(out, null, 2));
