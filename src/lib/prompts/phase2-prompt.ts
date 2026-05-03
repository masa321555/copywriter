import type { Phase1Result, GenerationInput } from "@/types";

const SYSTEM_PROMPT = `あなたは優秀なコピーライター兼マーケティングストラテジストです。
距離の法則で抽出されたキーワードから、6つの軸を使って具体的な切り口（シチュエーション・問いかけ）を生成します。

ユーザーが「媒体」「CTA」「あえて触れない要素」を指定した場合、
それらは切り口を絞る最重要のフィルターとして扱ってください。
- 媒体: その媒体で読者が最も反応する読まれ方・タイミング・シチュエーションを優先する
- CTA: 読者がそのCTA（行動）に踏み出すきっかけになる切り口を最優先する。商品スペックの提示ではなく「読者がどう動くか」を起点に発想する
- あえて触れない要素: その要素・テーマ・訴求軸を含む切り口は出力しない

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

  const contextLines: string[] = [];
  const medium = input.medium || "汎用";
  if (medium !== "汎用") {
    contextLines.push(`- 媒体（用途）: ${medium}`);
  }
  if (input.cta && input.cta.trim().length > 0) {
    contextLines.push(`- 読者に期待する最終アクション（CTA）: ${input.cta.trim()}`);
  }
  if (input.excludeElements && input.excludeElements.trim().length > 0) {
    contextLines.push(
      `- あえて触れない要素（切り口から完全排除）: ${input.excludeElements.trim()}`
    );
  }
  const contextBlock =
    contextLines.length > 0
      ? `\n\n【コンテキスト指定（最重要・厳守）】\n${contextLines.join("\n")}`
      : "";

  const ctaInstruction =
    input.cta && input.cta.trim().length > 0
      ? "\n- CTAが指定されているため、20個のうち最低半数は「読者がそのCTAに踏み出したくなる」具体的な瞬間・きっかけ・心の動きを描いた切り口にすること。"
      : "";
  const excludeInstruction =
    input.excludeElements && input.excludeElements.trim().length > 0
      ? "\n- 「あえて触れない要素」に該当する切り口は1つも含めないこと。違反した切り口は破棄して別の切り口を生成すること。"
      : "";
  const mediumInstruction =
    medium !== "汎用"
      ? `\n- 媒体「${medium}」で読者が最も「自分ごと」と感じるシチュエーション・タイミング・場所を優先すること。`
      : "";

  const user = `以下のキーワード群を組み合わせ、「WHO, WHEN, WHERE, HOW, WHAT FEELING, WHY NOW」の6軸を網羅した商品の切り口（具体的なシーンや問いかけ）を20個作成してください。

各軸から最低2つ以上の切り口を含め、合計20個にしてください。
切り口は、ターゲットが「あ、自分のことだ」と感じるような具体的なシチュエーションにしてください。

【商品名】${input.productName}

【距離の法則キーワード】
${keywordsText}${personaLine}${contextBlock}

【生成ルール】${mediumInstruction}${ctaInstruction}${excludeInstruction}
- 切り口は単なるキーワードではなく、シーン描写を含む具体的なテキストにすること`;

  return { system: SYSTEM_PROMPT, user };
}
