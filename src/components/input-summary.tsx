"use client";

import type { GenerationInput } from "@/types";
import { Badge } from "@/components/ui/badge";

interface InputSummaryProps {
  input: GenerationInput;
}

export function InputSummary({ input }: InputSummaryProps) {
  const hasCta = input.cta && input.cta.trim().length > 0;
  const hasExclude = input.excludeElements && input.excludeElements.trim().length > 0;
  const tones = input.tones && input.tones.length > 0 ? input.tones : ["標準"];

  return (
    <div className="rounded-lg border bg-muted/30 p-3 text-xs space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-muted-foreground">媒体:</span>
        <Badge variant="secondary">{input.medium || "汎用"}</Badge>
        <span className="font-medium text-muted-foreground ml-2">トーン:</span>
        {tones.map((t) => (
          <Badge key={t} variant="secondary">
            {t}
          </Badge>
        ))}
      </div>
      {hasCta && (
        <div>
          <span className="font-medium text-muted-foreground">CTA: </span>
          <span className="text-foreground">{input.cta}</span>
        </div>
      )}
      {hasExclude && (
        <div>
          <span className="font-medium text-muted-foreground">除外要素: </span>
          <span className="text-foreground">{input.excludeElements}</span>
        </div>
      )}
    </div>
  );
}
