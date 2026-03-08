import { NextRequest } from "next/server";
import { callClaude, extractJSON } from "@/lib/anthropic";
import { generationInputSchema, phase1Schema, phase2Schema, phase3Schema } from "@/lib/schemas";
import { buildPhase1Prompt } from "@/lib/prompts/phase1-prompt";
import { buildPhase2Prompt } from "@/lib/prompts/phase2-prompt";
import { buildPhase3Prompt } from "@/lib/prompts/phase3-prompt";
import type { GenerationInput, Phase1Result, Phase2Result, Phase3Result, SSEEvent } from "@/types";
import { z } from "zod";

function sendSSE(controller: ReadableStreamDefaultController, event: SSEEvent) {
  const data = JSON.stringify(event);
  controller.enqueue(new TextEncoder().encode(`data: ${data}\n\n`));
}

async function parseWithRetry<T>(
  rawText: string,
  schema: z.ZodSchema<T>,
  retryFn: () => Promise<string>
): Promise<T> {
  const jsonStr = extractJSON(rawText);
  try {
    return schema.parse(JSON.parse(jsonStr));
  } catch {
    // 1回リトライ
    const retryText = await retryFn();
    const retryJson = extractJSON(retryText);
    return schema.parse(JSON.parse(retryJson));
  }
}

export async function POST(request: NextRequest) {
  let input: GenerationInput;
  try {
    const body = await request.json();
    input = generationInputSchema.parse(body);
  } catch {
    return new Response(JSON.stringify({ error: "入力内容が不正です" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // Phase 1: 距離の法則
        sendSSE(controller, { type: "phase_start", phase: 1 });
        const p1Prompt = buildPhase1Prompt(input);
        const p1Raw = await callClaude(p1Prompt.system, p1Prompt.user);
        const phase1: Phase1Result = await parseWithRetry(
          p1Raw,
          phase1Schema,
          () => callClaude(p1Prompt.system, p1Prompt.user)
        );
        sendSSE(controller, { type: "phase_complete", phase: 1, data: phase1 });

        // Phase 2: 6軸クロス
        sendSSE(controller, { type: "phase_start", phase: 2 });
        const p2Prompt = buildPhase2Prompt(input, phase1);
        const p2Raw = await callClaude(p2Prompt.system, p2Prompt.user);
        const phase2: Phase2Result = await parseWithRetry(
          p2Raw,
          phase2Schema,
          () => callClaude(p2Prompt.system, p2Prompt.user)
        );
        sendSSE(controller, { type: "phase_complete", phase: 2, data: phase2 });

        // Phase 3: キャッチコピー生成
        sendSSE(controller, { type: "phase_start", phase: 3 });
        const p3Prompt = buildPhase3Prompt(input, phase1, phase2);
        const p3Raw = await callClaude(p3Prompt.system, p3Prompt.user);
        const phase3: Phase3Result = await parseWithRetry(
          p3Raw,
          phase3Schema,
          () => callClaude(p3Prompt.system, p3Prompt.user)
        );
        sendSSE(controller, { type: "phase_complete", phase: 3, data: phase3 });

        sendSSE(controller, { type: "done" });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "予期しないエラーが発生しました";
        sendSSE(controller, { type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
