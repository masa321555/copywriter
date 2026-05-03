import type { GenerationInput } from "@/types";

const SYSTEM_PROMPT = `あなたは優秀なコピーライター兼マーケティングストラテジストです。
商品情報から「距離の法則」に基づいたキーワード抽出を行います。

距離の法則とは、商品のコア（D0）から自己・主観・哲学（D6）まで、7段階の心理的距離で概念を拡張するフレームワークです。

ユーザーが「媒体」「CTA」「あえて触れない要素」を指定した場合、
それらは連想の方向性を絞る重要なコンテキストとして扱ってください。
- 媒体: 想定される読まれ方を意識し、その文脈で意味を持つキーワードを優先する
- CTA: 読者が取るべき行動に繋がる連想を D2（ベネフィット）〜D4（生活シーン）で重視する
- あえて触れない要素: 該当する語・テーマ・訴求軸は全階層から完全に除外する

必ず以下のJSON形式のみで回答してください。説明文やマークダウンは不要です。
{
  "keywords": {
    "D0": ["キーワード1", "キーワード2", ...],
    "D1": ["キーワード1", "キーワード2", ...],
    "D2": ["キーワード1", "キーワード2", ...],
    "D3": ["キーワード1", "キーワード2", ...],
    "D4": ["キーワード1", "キーワード2", ...],
    "D5": ["キーワード1", "キーワード2", ...],
    "D6": ["キーワード1", "キーワード2", ...]
  }
}`;

export function buildPhase1Prompt(input: GenerationInput): { system: string; user: string } {
  const personaLine = input.targetPersona
    ? `\n- ターゲット層: ${input.targetPersona}`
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
      `- あえて触れない要素（全階層から除外）: ${input.excludeElements.trim()}`
    );
  }
  const contextBlock =
    contextLines.length > 0 ? `\n\n【コンテキスト指定】\n${contextLines.join("\n")}` : "";

  const ctaInstruction =
    input.cta && input.cta.trim().length > 0
      ? "\n- CTAが指定されているため、D2（ベネフィット）・D3（情緒的価値）・D4（生活シーン）では、読者がそのCTAに踏み出したくなる連想を優先すること。"
      : "";
  const excludeInstruction =
    input.excludeElements && input.excludeElements.trim().length > 0
      ? "\n- 「あえて触れない要素」に該当する語・テーマ・訴求軸は、商品詳細から類推できるものも含めて全階層から完全に除外すること。"
      : "";

  const user = `以下の商品情報から、「距離の法則」に基づき、D0（コア）からD6（自己・主観）までの7階層のキーワードを抽出・連想してください。各階層3〜5個のキーワードを出力してください。

【商品情報】
- 商品名: ${input.productName}
- 特徴・詳細: ${input.productDetails}${personaLine}${contextBlock}

【各階層の定義】
- D0（コア）: 商品そのもの、商品名、カテゴリ
- D1（機能・仕組み・スペック）: 成分・素材・性能・価格などの客観的事実、または施策・キャンペーンの場合は実施構成・運営の仕組み・参加要素などの構造的事実
- D2（ベネフィット）: 使うことで得られる具体的メリット
- D3（情緒的価値）: 感じる気持ち、情緒、ムード
- D4（生活シーン）: 使用される具体的な場面、日常の一コマ
- D5（社会・文化）: 関連するトレンド、社会問題、文化的文脈
- D6（自己・主観・哲学）: 人生観、信念、哲学的テーマ

【抽出ルール】
- 各階層は商品文脈に即した連想に留めること（汎用的すぎる語は避ける）${ctaInstruction}${excludeInstruction}`;

  return { system: SYSTEM_PROMPT, user };
}
