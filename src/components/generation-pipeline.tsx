"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PhaseIndicator } from "@/components/phase-indicator";
import { InputSummary } from "@/components/input-summary";
import { Phase1ResultView } from "@/components/phase1-result";
import { Phase2ResultView } from "@/components/phase2-result";
import { Phase3ResultView } from "@/components/phase3-result";
import { ErrorDisplay } from "@/components/error-display";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { downloadCSV } from "@/lib/csv";
import type { GenerationInput, GenerationState } from "@/types";

interface GenerationPipelineProps {
  state: GenerationState;
  input: GenerationInput | null;
  onRetry: () => void;
}

export function GenerationPipeline({ state, input, onRetry }: GenerationPipelineProps) {
  const { status, currentPhase, phase1Result, phase2Result, phase3Result, error } = state;

  if (status === "idle") return null;

  // 完了したフェーズと現在のフェーズをアコーディオンで開く
  const openItems: string[] = [];
  if (phase1Result) openItems.push("phase1");
  if (phase2Result) openItems.push("phase2");
  if (phase3Result) openItems.push("phase3");
  // 現在進行中のフェーズも開く
  if (currentPhase === 1 && !phase1Result) openItems.push("phase1");
  if (currentPhase === 2 && !phase2Result) openItems.push("phase2");
  if (currentPhase === 3 && !phase3Result) openItems.push("phase3");

  return (
    <div className="space-y-4">
      <PhaseIndicator currentPhase={currentPhase} status={status} />

      {input && <InputSummary input={input} />}

      {error && <ErrorDisplay message={error} onRetry={onRetry} />}

      <Accordion type="multiple" value={openItems} className="space-y-2">
        {(phase1Result || currentPhase === 1) && (
          <AccordionItem value="phase1" className="border rounded-lg px-4">
            <AccordionTrigger className="text-base font-semibold">
              Step 1: 距離の法則マップ（D0〜D6）
            </AccordionTrigger>
            <AccordionContent>
              <Phase1ResultView
                result={phase1Result}
                isLoading={currentPhase === 1 && !phase1Result}
              />
            </AccordionContent>
          </AccordionItem>
        )}

        {(phase2Result || currentPhase === 2) && (
          <AccordionItem value="phase2" className="border rounded-lg px-4">
            <AccordionTrigger className="text-base font-semibold">
              Step 2: 6軸クロス 20の切り口
            </AccordionTrigger>
            <AccordionContent>
              <Phase2ResultView
                result={phase2Result}
                isLoading={currentPhase === 2 && !phase2Result}
              />
            </AccordionContent>
          </AccordionItem>
        )}

        {(phase3Result || currentPhase === 3) && (
          <AccordionItem value="phase3" className="border rounded-lg px-4">
            <AccordionTrigger className="text-base font-semibold">
              Step 3: キャッチコピー 30案
            </AccordionTrigger>
            <AccordionContent>
              <Phase3ResultView
                result={phase3Result}
                isLoading={currentPhase === 3 && !phase3Result}
              />
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>

      {status === "done" && phase1Result && phase2Result && phase3Result && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => input && downloadCSV(input, state)}
        >
          <Download className="mr-2 h-4 w-4" />
          CSVダウンロード
        </Button>
      )}
    </div>
  );
}
