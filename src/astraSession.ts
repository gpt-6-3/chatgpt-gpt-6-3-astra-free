export interface AstraRunRequest {
  persistentHours: number;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  nativeAudioVideo: boolean;
}

export interface AstraEstimate {
  model: "gpt-6.3-astra";
  persistentEligible: boolean;
  contextPct: number;
  inputCostUsd: number;
  cachedCostUsd: number;
  outputCostUsd: number;
  totalUsd: number;
  multimodalTrack: string;
}

const MAX_CONTEXT = 1_100_000;
const RATE_INPUT = 8.0;
const RATE_CACHED = 0.4;
const RATE_OUTPUT = 40.0;

export function planAstraSession(req: AstraRunRequest): AstraEstimate {
  if (req.persistentHours < 0 || req.persistentHours > 24) {
    throw new RangeError("GPT-6.3 Astra Persistent Mode supports 0..24 hours per run");
  }
  if (req.inputTokens + req.outputTokens > MAX_CONTEXT) {
    throw new RangeError("Token count exceeds GPT-6.3 Astra 1.1M context limit");
  }
  const cached = Math.min(req.cachedTokens, req.inputTokens);
  const fresh = Math.max(0, req.inputTokens - cached);

  const inputCostUsd = (fresh / 1_000_000) * RATE_INPUT;
  const cachedCostUsd = (cached / 1_000_000) * RATE_CACHED;
  const outputCostUsd = (req.outputTokens / 1_000_000) * RATE_OUTPUT;

  return {
    model: "gpt-6.3-astra",
    persistentEligible: req.persistentHours > 0,
    contextPct: Number(((req.inputTokens / MAX_CONTEXT) * 100).toFixed(2)),
    inputCostUsd: Number(inputCostUsd.toFixed(4)),
    cachedCostUsd: Number(cachedCostUsd.toFixed(4)),
    outputCostUsd: Number(outputCostUsd.toFixed(4)),
    totalUsd: Number((inputCostUsd + cachedCostUsd + outputCostUsd).toFixed(4)),
    multimodalTrack: req.nativeAudioVideo ? "native-audio-video-adaptive-fps" : "text-and-code",
  };
}
