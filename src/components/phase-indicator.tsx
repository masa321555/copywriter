"use client";

import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

interface PhaseIndicatorProps {
  currentPhase: 0 | 1 | 2 | 3;
  status: "idle" | "generating" | "done" | "error";
}

const phases = [
  { number: 1, label: "距離の法則マップ", description: "D0〜D6のキーワード抽出" },
  { number: 2, label: "6軸クロス", description: "20の切り口を生成" },
  { number: 3, label: "キャッチコピー", description: "30案を生成" },
];

export function PhaseIndicator({ currentPhase, status }: PhaseIndicatorProps) {
  if (status === "idle") return null;

  return (
    <div className="flex items-center justify-between gap-2 py-4">
      {phases.map((phase, index) => {
        const isActive = currentPhase === phase.number;
        const isCompleted = currentPhase > phase.number || status === "done";
        const isError = status === "error" && isActive;

        return (
          <div key={phase.number} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-all",
                  isCompleted && "border-primary bg-primary text-primary-foreground",
                  isActive && !isError && "border-primary text-primary",
                  isError && "border-destructive text-destructive",
                  !isCompleted && !isActive && "border-muted-foreground/30 text-muted-foreground/50"
                )}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : isActive && !isError ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  phase.number
                )}
              </div>
              <div className="text-center">
                <p
                  className={cn(
                    "text-xs font-medium",
                    (isActive || isCompleted) ? "text-foreground" : "text-muted-foreground/50"
                  )}
                >
                  {phase.label}
                </p>
                <p className="text-[10px] text-muted-foreground hidden sm:block">
                  {phase.description}
                </p>
              </div>
            </div>
            {index < phases.length - 1 && (
              <div
                className={cn(
                  "h-0.5 w-full max-w-[60px] mx-2 mt-[-20px]",
                  isCompleted ? "bg-primary" : "bg-muted-foreground/20"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
