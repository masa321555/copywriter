import { z } from "zod";

// 媒体（用途）の選択肢
export const mediumEnum = z.enum([
  "汎用",
  "ポスター・OOH",
  "メルマガ",
  "SNS投稿",
  "Web広告バナー",
  "店頭POP",
  "動画CM",
  "ラジオCM",
  "プレスリリース",
  "ECサイト商品ページ",
]);

// トーン＆マナーの選択肢
export const toneEnum = z.enum([
  "標準",
  "丁寧・上品",
  "親しみやすい",
  "ワクワク・高揚感",
  "誠実・信頼",
  "カジュアル",
  "高級感・ラグジュアリー",
  "ユーモア・遊び心",
  "情緒的・詩的",
  "力強い・断定的",
]);

// 入力バリデーション
export const generationInputSchema = z.object({
  productName: z
    .string()
    .min(1, "商品名を入力してください")
    .max(100, "商品名は100文字以内で入力してください"),
  productDetails: z
    .string()
    .min(1, "商品の特徴・詳細情報を入力してください")
    .max(2000, "詳細情報は2000文字以内で入力してください"),
  targetPersona: z
    .string()
    .max(500, "ターゲット層は500文字以内で入力してください")
    .default(""),
  // 媒体（用途）— デフォルトは汎用
  medium: mediumEnum.default("汎用"),
  // トーン＆マナー — 複数選択可、デフォルトは標準
  tones: z.array(toneEnum).default(["標準"]),
  // CTA（読者に期待する最終アクション）— 任意
  cta: z
    .string()
    .max(300, "CTAは300文字以内で入力してください")
    .default(""),
  // ネガティブプロンプト（あえて触れない要素）— 任意
  excludeElements: z
    .string()
    .max(500, "除外指定は500文字以内で入力してください")
    .default(""),
});

// Phase 1 LLM出力
export const phase1Schema = z.object({
  keywords: z.object({
    D0: z.array(z.string()).min(1),
    D1: z.array(z.string()).min(1),
    D2: z.array(z.string()).min(1),
    D3: z.array(z.string()).min(1),
    D4: z.array(z.string()).min(1),
    D5: z.array(z.string()).min(1),
    D6: z.array(z.string()).min(1),
  }),
});

// Phase 2 LLM出力
const axisEnum = z.enum(["WHO", "WHEN", "WHERE", "HOW", "WHAT FEELING", "WHY NOW"]);

export const phase2Schema = z.object({
  cuts: z
    .array(
      z.object({
        axis: axisEnum,
        text: z.string().min(1),
      })
    )
    .min(10),
});

// Phase 3 LLM出力（5カテゴリ分類）
const categoryEnum = z.enum(["ブランド", "商品", "ベネフィット", "五感", "アワード獲得", "SNS"]);
const copyTypeEnum = z.enum(["抽象", "商品訴求", "体験"]);
export const phase3Schema = z.object({
  copies: z
    .array(
      z.object({
        copy: z.string().min(1),
        category: categoryEnum,
        copyType: copyTypeEnum,
        productElements: z.array(z.string()),
      })
    )
    .min(10),
});
