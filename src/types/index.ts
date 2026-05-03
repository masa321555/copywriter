// 媒体（用途）
export type Medium =
  | "汎用"
  | "ポスター・OOH"
  | "メルマガ"
  | "SNS投稿"
  | "Web広告バナー"
  | "店頭POP"
  | "動画CM"
  | "ラジオCM"
  | "プレスリリース"
  | "ECサイト商品ページ";

// トーン＆マナー
export type Tone =
  | "標準"
  | "丁寧・上品"
  | "親しみやすい"
  | "ワクワク・高揚感"
  | "誠実・信頼"
  | "カジュアル"
  | "高級感・ラグジュアリー"
  | "ユーモア・遊び心"
  | "情緒的・詩的"
  | "力強い・断定的";

// 入力
export interface GenerationInput {
  productName: string;
  productDetails: string;
  targetPersona: string;
  medium: Medium;
  tones: Tone[];
  cta: string;
  excludeElements: string;
}

// Phase 1: 距離の法則マップ
export interface DistanceKeywords {
  D0: string[]; // コア（商品そのもの）
  D1: string[]; // 機能・仕組み・スペック
  D2: string[]; // ベネフィット
  D3: string[]; // 情緒的価値
  D4: string[]; // 生活シーン
  D5: string[]; // 社会・文化
  D6: string[]; // 自己・主観・哲学
}

export interface Phase1Result {
  keywords: DistanceKeywords;
}

// Phase 2: 6軸クロス 20の切り口
export interface AngleCut {
  axis: "WHO" | "WHEN" | "WHERE" | "HOW" | "WHAT FEELING" | "WHY NOW";
  text: string;
}

export interface Phase2Result {
  cuts: AngleCut[];
}

// Phase 3: 30案キャッチコピー（5カテゴリ分類）
export type CopyCategory =
  | "ブランド"
  | "商品"
  | "ベネフィット"
  | "五感"
  | "アワード獲得"
  | "SNS";

export type CopyType = "抽象" | "商品訴求" | "体験";

export interface CatchCopy {
  copy: string;
  category: CopyCategory;
  copyType: CopyType;
  productElements: string[];
}

export interface Phase3Result {
  copies: CatchCopy[];
}

// SSEイベント
export type SSEEvent =
  | { type: "phase_start"; phase: 1 | 2 | 3 }
  | { type: "phase_complete"; phase: 1; data: Phase1Result }
  | { type: "phase_complete"; phase: 2; data: Phase2Result }
  | { type: "phase_complete"; phase: 3; data: Phase3Result }
  | { type: "error"; message: string }
  | { type: "done" };

// フロントエンド状態
export type GenerationStatus = "idle" | "generating" | "done" | "error";

export interface GenerationState {
  status: GenerationStatus;
  currentPhase: 0 | 1 | 2 | 3;
  phase1Result: Phase1Result | null;
  phase2Result: Phase2Result | null;
  phase3Result: Phase3Result | null;
  error: string | null;
}
