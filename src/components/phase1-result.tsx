"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Phase1Result } from "@/types";

interface Phase1ResultViewProps {
  result: Phase1Result | null;
  isLoading: boolean;
}

const distanceLevels = [
  { key: "D0", label: "D0: コア（商品そのもの）", color: "bg-red-100 text-red-800" },
  { key: "D1", label: "D1: 機能・仕組み・スペック", color: "bg-orange-100 text-orange-800" },
  { key: "D2", label: "D2: ベネフィット", color: "bg-yellow-100 text-yellow-800" },
  { key: "D3", label: "D3: 情緒的価値", color: "bg-green-100 text-green-800" },
  { key: "D4", label: "D4: 生活シーン", color: "bg-blue-100 text-blue-800" },
  { key: "D5", label: "D5: 社会・文化", color: "bg-indigo-100 text-indigo-800" },
  { key: "D6", label: "D6: 自己・主観・哲学", color: "bg-purple-100 text-purple-800" },
] as const;

export function Phase1ResultView({ result, isLoading }: Phase1ResultViewProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <div className="flex gap-2 flex-wrap">
              {Array.from({ length: 4 }).map((_, j) => (
                <Skeleton key={j} className="h-6 w-16" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="space-y-3">
      {distanceLevels.map(({ key, label, color }) => {
        const keywords = result.keywords[key as keyof typeof result.keywords];
        return (
          <Card key={key} className="shadow-sm">
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3 pt-0">
              <div className="flex gap-2 flex-wrap">
                {keywords.map((word, i) => (
                  <Badge key={i} variant="secondary" className={color}>
                    {word}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
