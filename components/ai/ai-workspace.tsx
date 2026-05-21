"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { AIChatPanel, type AIChatPanelHandle } from "./chat-panel";
import { MemoryPanel } from "./memory-panel";
import { DailyBriefing } from "./daily-briefing";
import { QuickActionsPanel } from "./quick-actions-panel";

/**
 * AI page workspace.
 *
 * Layout:
 *   [ Daily Briefing — full width                                                  ]
 *   [ Quick Actions — full width                                                   ]
 *   [ Chat panel (1fr)                                       │  Memory panel (320) ]
 *
 * Wires a chat ref so QuickActions + Briefing can programmatically send prompts.
 * Memory writes anywhere trigger a nonce bump to refresh the panel.
 */
export function AIWorkspace() {
  const [nonce, setNonce] = useState(0);
  const [brandName, setBrandName] = useState("ONEMISSION");
  const chatRef = useRef<AIChatPanelHandle>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("os_brand_name");
    if (stored) setBrandName(stored);
  }, []);

  const bumpMemory = useCallback(() => setNonce((n) => n + 1), []);

  const sendToChat = useCallback((prompt: string) => {
    chatRef.current?.send(prompt);
    // Scroll chat into view on mobile after a beat
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      window.setTimeout(() => {
        document.getElementById("ai-chat-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    }
  }, []);

  return (
    <div className="space-y-4 lg:space-y-5">
      <DailyBriefing brandName={brandName} />
      <QuickActionsPanel onSend={sendToChat} />

      <div id="ai-chat-anchor" className="grid lg:grid-cols-[1fr_320px] gap-4 lg:gap-6">
        <AIChatPanel
          ref={chatRef}
          onMemoryChange={bumpMemory}
          brandName={brandName}
        />
        <div className="h-[640px]">
          <MemoryPanel refreshNonce={nonce} onChange={bumpMemory} />
        </div>
      </div>
    </div>
  );
}
