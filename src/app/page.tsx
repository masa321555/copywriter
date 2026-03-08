"use client";

import { useRef } from "react";
import { InputForm } from "@/components/input-form";
import { GenerationPipeline } from "@/components/generation-pipeline";
import { useGeneration } from "@/hooks/use-generation";
import type { GenerationInput } from "@/types";

export default function Home() {
  const { state, generate, reset } = useGeneration();
  const resultRef = useRef<HTMLDivElement>(null);
  const lastInputRef = useRef<GenerationInput | null>(null);

  const handleSubmit = (input: GenerationInput) => {
    lastInputRef.current = input;
    generate(input);
    // 少し遅延してスクロール（状態更新後に結果エリアが表示されるため）
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleRetry = () => {
    if (lastInputRef.current) {
      reset();
      generate(lastInputRef.current);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          キャッチコピー生成ツール
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          商品情報を入力すると、AIが3段階の思考プロセスでエモーショナルなキャッチコピーを30案生成します
        </p>
      </div>

      <div className="space-y-8">
        <InputForm
          onSubmit={handleSubmit}
          isGenerating={state.status === "generating"}
        />

        <div ref={resultRef}>
          <GenerationPipeline state={state} input={lastInputRef.current} onRetry={handleRetry} />
        </div>
      </div>
    </main>
  );
}
