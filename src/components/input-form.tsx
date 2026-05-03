"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { generationInputSchema } from "@/lib/schemas";
import { addPreset, loadPresets, removePreset, type Preset } from "@/lib/presets";
import type { GenerationInput, Medium, Tone } from "@/types";
import { Loader2, Save, Trash2 } from "lucide-react";

interface InputFormProps {
  onSubmit: (input: GenerationInput) => void;
  isGenerating: boolean;
}

const MEDIUM_OPTIONS: { value: Medium; label: string; hint: string }[] = [
  { value: "汎用", label: "汎用（指定なし）", hint: "媒体を限定しない汎用的な30案" },
  { value: "ポスター・OOH", label: "ポスター・OOH", hint: "ブランディング・印象重視" },
  { value: "メルマガ", label: "メルマガ", hint: "件名・冒頭でクリック誘導" },
  { value: "SNS投稿", label: "SNS投稿", hint: "短文・共感・拡散性重視" },
  { value: "Web広告バナー", label: "Web広告バナー", hint: "短文・行動喚起" },
  { value: "店頭POP", label: "店頭POP", hint: "購買直前の一押し" },
  { value: "動画CM", label: "動画CM", hint: "ナレーション・キーフレーズ" },
  { value: "ラジオCM", label: "ラジオCM", hint: "音声・耳に残るリズム" },
  { value: "プレスリリース", label: "プレスリリース", hint: "報道向けの硬めトーン" },
  { value: "ECサイト商品ページ", label: "ECサイト商品ページ", hint: "購入直結の訴求" },
];

const TONE_OPTIONS: { value: Tone; label: string }[] = [
  { value: "標準", label: "標準" },
  { value: "丁寧・上品", label: "丁寧・上品" },
  { value: "親しみやすい", label: "親しみやすい" },
  { value: "ワクワク・高揚感", label: "ワクワク・高揚感" },
  { value: "誠実・信頼", label: "誠実・信頼" },
  { value: "カジュアル", label: "カジュアル" },
  { value: "高級感・ラグジュアリー", label: "高級感・ラグジュアリー" },
  { value: "ユーモア・遊び心", label: "ユーモア・遊び心" },
  { value: "情緒的・詩的", label: "情緒的・詩的" },
  { value: "力強い・断定的", label: "力強い・断定的" },
];

export function InputForm({ onSubmit, isGenerating }: InputFormProps) {
  const [productName, setProductName] = useState("");
  const [productDetails, setProductDetails] = useState("");
  const [targetPersona, setTargetPersona] = useState("");
  const [medium, setMedium] = useState<Medium>("汎用");
  const [tones, setTones] = useState<Tone[]>(["標準"]);
  const [cta, setCta] = useState("");
  const [excludeElements, setExcludeElements] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // プリセット
  const [presets, setPresets] = useState<Preset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");

  useEffect(() => {
    setPresets(loadPresets());
  }, []);

  const applyPreset = (id: string) => {
    setSelectedPresetId(id);
    if (!id) return;
    const preset = presets.find((p) => p.id === id);
    if (!preset) return;
    setProductName(preset.input.productName);
    setProductDetails(preset.input.productDetails);
    setTargetPersona(preset.input.targetPersona || "");
    setMedium(preset.input.medium || "汎用");
    setTones(preset.input.tones && preset.input.tones.length > 0 ? preset.input.tones : ["標準"]);
    setCta(preset.input.cta || "");
    setExcludeElements(preset.input.excludeElements || "");
  };

  const handleSavePreset = () => {
    const result = generationInputSchema.safeParse({
      productName,
      productDetails,
      targetPersona,
      medium,
      tones,
      cta,
      excludeElements,
    });
    if (!result.success) {
      alert("プリセット保存には、現在の入力がバリデーションを通過する必要があります。");
      return;
    }
    const name = window.prompt("プリセット名を入力してください（例: 日産メルマガ向け）");
    if (!name || name.trim().length === 0) return;
    const created = addPreset(name.trim(), result.data);
    setPresets(loadPresets());
    setSelectedPresetId(created.id);
  };

  const handleDeletePreset = () => {
    if (!selectedPresetId) return;
    const target = presets.find((p) => p.id === selectedPresetId);
    if (!target) return;
    if (!window.confirm(`プリセット「${target.name}」を削除しますか？`)) return;
    removePreset(selectedPresetId);
    setPresets(loadPresets());
    setSelectedPresetId("");
  };

  const toggleTone = (tone: Tone) => {
    // 単一選択: クリックされたトーンに切り替える
    setTones([tone]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = generationInputSchema.safeParse({
      productName,
      productDetails,
      targetPersona,
      medium,
      tones,
      cta,
      excludeElements,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string;
        fieldErrors[field] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    onSubmit(result.data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">商品情報を入力</CardTitle>
      </CardHeader>
      <CardContent>
        {/* プリセット */}
        <div className="mb-4 space-y-2 rounded-md border bg-muted/30 p-3">
          <Label className="text-xs">プリセット</Label>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedPresetId}
              onChange={(e) => applyPreset(e.target.value)}
              disabled={isGenerating}
              className="flex h-9 flex-1 min-w-[180px] rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">— プリセットを選択して入力欄に反映 —</option>
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSavePreset}
              disabled={isGenerating}
              title="現在の入力内容をプリセットとして保存"
            >
              <Save className="mr-1 h-3.5 w-3.5" />
              保存
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDeletePreset}
              disabled={isGenerating || !selectedPresetId}
              title="選択中のプリセットを削除"
            >
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              削除
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">
            よく使う媒体・トーン・除外指定をプリセットとしてブラウザに保存できます（このブラウザ内のみ）。
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="productName">
              商品名 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="productName"
              placeholder="例: 有機抹茶ラテ"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              disabled={isGenerating}
            />
            {errors.productName && (
              <p className="text-sm text-destructive">{errors.productName}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="productDetails">
              商品の特徴・詳細情報 <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="productDetails"
              placeholder="例: 京都宇治の一番茶を100%使用。オーガニック認証取得。北海道産ミルクとブレンドした、深い旨味と甘みが特徴のプレミアム抹茶ラテ。1杯500円。"
              value={productDetails}
              onChange={(e) => setProductDetails(e.target.value)}
              disabled={isGenerating}
              rows={5}
            />
            {errors.productDetails && (
              <p className="text-sm text-destructive">{errors.productDetails}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetPersona">ターゲット層 / ペルソナ（任意）</Label>
            <Input
              id="targetPersona"
              placeholder="例: 20〜30代の健康志向の都市部在住女性"
              value={targetPersona}
              onChange={(e) => setTargetPersona(e.target.value)}
              disabled={isGenerating}
            />
            {errors.targetPersona && (
              <p className="text-sm text-destructive">{errors.targetPersona}</p>
            )}
          </div>

          {/* 媒体（用途） */}
          <div className="space-y-2">
            <Label htmlFor="medium">
              媒体（用途） <span className="text-destructive">*</span>
            </Label>
            <select
              id="medium"
              value={medium}
              onChange={(e) => setMedium(e.target.value as Medium)}
              disabled={isGenerating}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {MEDIUM_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">
              {MEDIUM_OPTIONS.find((o) => o.value === medium)?.hint}
            </p>
            {errors.medium && (
              <p className="text-sm text-destructive">{errors.medium}</p>
            )}
          </div>

          {/* トーン＆マナー */}
          <div className="space-y-2">
            <Label>
              トーン＆マナー <span className="text-destructive">*</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {TONE_OPTIONS.map((opt) => {
                const selected = tones.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleTone(opt.value)}
                    disabled={isGenerating}
                    className={`rounded-full border px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-transparent hover:bg-accent"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            {errors.tones && (
              <p className="text-sm text-destructive">{errors.tones}</p>
            )}
          </div>

          {/* 詳細指定（CTA・除外）— アコーディオン */}
          <Accordion type="single" collapsible className="border-t">
            <AccordionItem value="advanced" className="border-b-0">
              <AccordionTrigger>詳細指定（CTA・除外要素）</AccordionTrigger>
              <AccordionContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="cta">読者に期待する最終アクション / CTA（任意）</Label>
                  <Textarea
                    id="cta"
                    placeholder="例: SNSの画像をクリックして詳細ページに来てほしい / 来店予約してほしい / 資料請求してほしい"
                    value={cta}
                    onChange={(e) => setCta(e.target.value)}
                    disabled={isGenerating}
                    rows={2}
                  />
                  <p className="text-xs text-muted-foreground">
                    入力するとイメージコピーではなく行動喚起寄りの案が増えます。
                  </p>
                  {errors.cta && (
                    <p className="text-sm text-destructive">{errors.cta}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="excludeElements">
                    今回はあえて触れない要素 / ネガティブプロンプト（任意）
                  </Label>
                  <Textarea
                    id="excludeElements"
                    placeholder="例: 車の機能（静かさ・コンパクトさ）への訴求は不要 / 「便利」「快適」という言葉は使わない"
                    value={excludeElements}
                    onChange={(e) => setExcludeElements(e.target.value)}
                    disabled={isGenerating}
                    rows={2}
                  />
                  <p className="text-xs text-muted-foreground">
                    AIが商品スペックに引っ張られすぎるのを防ぎます。
                  </p>
                  {errors.excludeElements && (
                    <p className="text-sm text-destructive">{errors.excludeElements}</p>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Button type="submit" className="w-full" size="lg" disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="animate-spin" />
                生成中...
              </>
            ) : (
              "キャッチコピーを生成する"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
