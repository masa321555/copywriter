import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function callClaude(systemPrompt: string, userMessage: string): Promise<string> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude APIからテキスト応答を取得できませんでした");
  }
  return textBlock.text;
}

/**
 * LLM応答からJSONを抽出する
 * - ```json ... ``` コードブロックの自動除去
 * - 先頭/末尾の余分なテキストを除去
 */
export function extractJSON(text: string): string {
  // コードブロック除去
  const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim();
  }

  // JSONオブジェクトを直接抽出
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return jsonMatch[0].trim();
  }

  return text.trim();
}
