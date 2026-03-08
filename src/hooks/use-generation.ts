"use client";

import { useState, useCallback } from "react";
import type { GenerationInput, GenerationState, SSEEvent } from "@/types";

const initialState: GenerationState = {
  status: "idle",
  currentPhase: 0,
  phase1Result: null,
  phase2Result: null,
  phase3Result: null,
  error: null,
};

export function useGeneration() {
  const [state, setState] = useState<GenerationState>(initialState);

  const generate = useCallback(async (input: GenerationInput) => {
    setState({
      ...initialState,
      status: "generating",
    });

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "通信エラーが発生しました" }));
        setState((prev) => ({
          ...prev,
          status: "error",
          error: err.error || "通信エラーが発生しました",
        }));
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        setState((prev) => ({
          ...prev,
          status: "error",
          error: "レスポンスストリームを取得できませんでした",
        }));
        return;
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6);

          try {
            const event: SSEEvent = JSON.parse(jsonStr);
            handleEvent(event, setState);
          } catch {
            // パースエラーは無視
          }
        }
      }

      // 残りのバッファを処理
      if (buffer.startsWith("data: ")) {
        try {
          const event: SSEEvent = JSON.parse(buffer.slice(6));
          handleEvent(event, setState);
        } catch {
          // パースエラーは無視
        }
      }
    } catch {
      setState((prev) => ({
        ...prev,
        status: "error",
        error: "ネットワークエラーが発生しました",
      }));
    }
  }, []);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  return { state, generate, reset };
}

function handleEvent(
  event: SSEEvent,
  setState: React.Dispatch<React.SetStateAction<GenerationState>>
) {
  switch (event.type) {
    case "phase_start":
      setState((prev) => ({
        ...prev,
        currentPhase: event.phase,
      }));
      break;
    case "phase_complete":
      setState((prev) => {
        const updates: Partial<GenerationState> = {};
        if (event.phase === 1) updates.phase1Result = event.data;
        if (event.phase === 2) updates.phase2Result = event.data;
        if (event.phase === 3) updates.phase3Result = event.data;
        return { ...prev, ...updates };
      });
      break;
    case "done":
      setState((prev) => ({
        ...prev,
        status: "done",
      }));
      break;
    case "error":
      setState((prev) => ({
        ...prev,
        status: "error",
        error: event.message,
      }));
      break;
  }
}
