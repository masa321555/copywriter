import type { Phase1Result, GenerationInput } from "@/types";

const SYSTEM_PROMPT = `あなたは優秀なコピーライター兼マーケティングストラテジストです。
距離の法則で抽出されたキーワードから、6つの軸を使って具体的な切り口（シチュエーション・問いかけ）を生成します。

必ず以下のJSON形式のみで回答してください。説明文やマークダウンは不要です。
{
  "cuts": [
    { "axis": "WHO", "text": "切り口のテキスト" },
    { "axis": "WHEN", "text": "切り口のテキスト" },
    ...
  ]
}

axisは "WHO", "WHEN", "WHERE", "HOW", "WHAT FEELING", "WHY NOW" のいずれかです。`;

export function buildPhase2Prompt(
  input: GenerationInput,
  phase1: Phase1Result
): { system: string; user: string } {
  const keywordsText = Object.entries(phase1.keywords)
    .map(([key, words]) => `${key}: ${words.join(", ")}`)
    .join("\n");

  const personaLine = input.targetPersona
    ? `\n\n【ターゲット層】\n${input.targetPersona}`
    : "";

  const user = `以下のキーワード群を組み合わせ、「WHO, WHEN, WHERE, HOW, WHAT FEELING, WHY NOW」の6軸を網羅した商品の切り口（具体的なシーンや問いかけ）を20個作成してください。

各軸から最低2つ以上の切り口を含め、合計20個にしてください。
切り口は、ターゲットが「あ、自分のことだ」と感じるような具体的なシチュエーションにしてください。

【商品名】${input.productName}

【距離の法則キーワード】
${keywordsText}${personaLine}`;

  return { system: SYSTEM_PROMPT, user };
}
