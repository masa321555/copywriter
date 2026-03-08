import { z } from "zod";

// 入力バリデーション
export const generationInputSchema = z.object({
  productName: z.string().min(1, "商品名を入力してください").max(100, "商品名は100文字以内で入力してください"),
  productDetails: z.string().min(1, "商品の特徴・詳細情報を入力してください").max(2000, "詳細情報は2000文字以内で入力してください"),
  targetPersona: z.string().max(500, "ターゲット層は500文字以内で入力してください").default(""),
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
