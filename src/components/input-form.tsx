"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { generationInputSchema } from "@/lib/schemas";
import type { GenerationInput } from "@/types";
import { Loader2 } from "lucide-react";

interface InputFormProps {
  onSubmit: (input: GenerationInput) => void;
  isGenerating: boolean;
}

export function InputForm({ onSubmit, isGenerating }: InputFormProps) {
  const [productName, setProductName] = useState("");
  const [productDetails, setProductDetails] = useState("");
  const [targetPersona, setTargetPersona] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = generationInputSchema.safeParse({
      productName,
      productDetails,
      targetPersona,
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
