import type { GenerationInput, GenerationState } from "@/types";

const DISTANCE_LABELS: Record<string, string> = {
  D0: "D0: コア",
  D1: "D1: 機能・仕組み・スペック",
  D2: "D2: ベネフィット",
  D3: "D3: 情緒的価値",
  D4: "D4: 生活シーン",
  D5: "D5: 社会・文化",
  D6: "D6: 自己・主観・哲学",
};

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function buildCSV(input: GenerationInput, state: GenerationState): string {
  const lines: string[] = [];

  // セクション0: 入力情報
  lines.push("項目,内容");
  lines.push(`商品名,${escapeCSV(input.productName)}`);
  lines.push(`商品の特徴・詳細情報,${escapeCSV(input.productDetails)}`);
  lines.push(`ターゲット層 / ペルソナ,${escapeCSV(input.targetPersona || "（未入力）")}`);
  lines.push(`媒体（用途）,${escapeCSV(input.medium || "汎用")}`);
  lines.push(
    `トーン＆マナー,${escapeCSV(
      input.tones && input.tones.length > 0 ? input.tones.join(" / ") : "標準"
    )}`
  );
  lines.push(`CTA（期待アクション）,${escapeCSV(input.cta || "（未入力）")}`);
  lines.push(
    `あえて触れない要素,${escapeCSV(input.excludeElements || "（未入力）")}`
  );

  // 空行区切り
  lines.push("");

  // セクション1: 距離の法則マップ
  lines.push("距離,キーワード");
  if (state.phase1Result) {
    const kw = state.phase1Result.keywords;
    for (const key of ["D0", "D1", "D2", "D3", "D4", "D5", "D6"] as const) {
      const label = DISTANCE_LABELS[key];
      const words = kw[key].join(" / ");
      lines.push(`${escapeCSV(label)},${escapeCSV(words)}`);
    }
  }

  // 空行区切り
  lines.push("");

  // セクション2: 6軸クロス 20の切り口
  lines.push("No,軸,切り口");
  if (state.phase2Result) {
    state.phase2Result.cuts.forEach((cut, i) => {
      lines.push(`${i + 1},${escapeCSV(cut.axis)},${escapeCSV(cut.text)}`);
    });
  }

  // 空行区切り
  lines.push("");

  // セクション3: キャッチコピー30案
  lines.push("No,コピー,カテゴリ,コピータイプ,使用商品要素");
  if (state.phase3Result) {
    state.phase3Result.copies.forEach((c, i) => {
      const elements = c.productElements.join(" / ");
      lines.push(
        `${i + 1},${escapeCSV(c.copy)},${escapeCSV(c.category)},${escapeCSV(c.copyType)},${escapeCSV(elements)}`
      );
    });
  }

  return lines.join("\r\n");
}

export function downloadCSV(input: GenerationInput, state: GenerationState): void {
  const csv = buildCSV(input, state);
  const bom = "\uFEFF";
  const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  const a = document.createElement("a");
  a.href = url;
  a.download = `キャッチコピー_${timestamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
