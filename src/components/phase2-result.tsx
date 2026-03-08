"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Phase2Result } from "@/types";

interface Phase2ResultViewProps {
  result: Phase2Result | null;
  isLoading: boolean;
}

const axisColors: Record<string, string> = {
  WHO: "bg-pink-100 text-pink-800",
  WHEN: "bg-amber-100 text-amber-800",
  WHERE: "bg-emerald-100 text-emerald-800",
  HOW: "bg-cyan-100 text-cyan-800",
  "WHAT FEELING": "bg-violet-100 text-violet-800",
  "WHY NOW": "bg-rose-100 text-rose-800",
};

export function Phase2ResultView({ result, isLoading }: Phase2ResultViewProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="flex items-start gap-2">
            <Skeleton className="h-6 w-20 shrink-0" />
            <Skeleton className="h-6 flex-1" />
          </div>
        ))}
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-2">
      {result.cuts.map((cut, i) => (
        <div
          key={i}
          className="flex items-start gap-3 rounded-lg border p-3"
        >
          <Badge variant="secondary" className={`shrink-0 ${axisColors[cut.axis] || ""}`}>
            {cut.axis}
          </Badge>
          <p className="text-sm">{cut.text}</p>
        </div>
      ))}
    </div>
  );
}
