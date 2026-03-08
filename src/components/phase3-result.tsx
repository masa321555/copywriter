"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, Check } from "lucide-react";
import type { Phase3Result, CopyCategory, CatchCopy } from "@/types";

interface Phase3ResultViewProps {
  result: Phase3Result | null;
  isLoading: boolean;
}

const categoryColors: Record<CopyCategory, string> = {
  "ブランド": "bg-purple-100 text-purple-800",
  "商品": "bg-blue-100 text-blue-800",
  "ベネフィット": "bg-green-100 text-green-800",
  "五感": "bg-orange-100 text-orange-800",
  "アワード獲得": "bg-red-100 text-red-800",
  "SNS": "bg-pink-100 text-pink-800",
};

const copyTypeColors: Record<string, string> = {
  "抽象": "bg-slate-100 text-slate-700",
  "商品訴求": "bg-sky-100 text-sky-700",
  "体験": "bg-amber-100 text-amber-700",
};

const categoryOrder: CopyCategory[] = ["ブランド", "商品", "ベネフィット", "五感", "アワード獲得", "SNS"];

const categoryLabels: Record<CopyCategory, string> = {
  "ブランド": "ブランドコピー（抽象）",
  "商品": "商品コピー（具体）",
  "ベネフィット": "ベネフィットコピー",
  "五感": "五感コピー",
  "アワード獲得": "アワード獲得コピー",
  "SNS": "SNSコピー",
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 shrink-0"
      onClick={handleCopy}
    >
      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
    </Button>
  );
}

function CopyCard({ item }: { item: CatchCopy }) {
  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <p className="text-base font-bold leading-relaxed flex-1">
            {item.copy}
          </p>
          <CopyButton text={item.copy} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className={categoryColors[item.category]}>
            {item.category}
          </Badge>
          <Badge variant="secondary" className={copyTypeColors[item.copyType] || ""}>
            {item.copyType}
          </Badge>
          {item.productElements.map((el) => (
            <Badge key={el} variant="outline" className="text-[10px]">
              {el}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function Phase3ResultView({ result, isLoading }: Phase3ResultViewProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4 space-y-2">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!result) return null;

  // カテゴリ別にグループ化
  const grouped = categoryOrder.reduce<Record<CopyCategory, CatchCopy[]>>(
    (acc, cat) => {
      acc[cat] = result.copies.filter((c) => c.category === cat);
      return acc;
    },
    {} as Record<CopyCategory, CatchCopy[]>
  );

  return (
    <div className="space-y-6">
      {categoryOrder.map((cat) => {
        const copies = grouped[cat];
        if (!copies || copies.length === 0) return null;
        return (
          <div key={cat}>
            <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
              <Badge className={categoryColors[cat]}>{cat}</Badge>
              <span className="text-muted-foreground">{categoryLabels[cat]}  ({copies.length}案)</span>
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
              {copies.map((item, i) => (
                <CopyCard key={i} item={item} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
