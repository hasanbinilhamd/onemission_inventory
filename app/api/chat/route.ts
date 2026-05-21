import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { buildBusinessContext } from "@/lib/ai/context-builder";
import { AI_TOOLS, runTool } from "@/lib/ai/tools";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `Kamu adalah AI Brain dari ONEMISSION — Muslim sportswear movement berbasis di Indonesia dengan ambisi global. Peran kamu: founder co-pilot + strategic brain yang dipersenjatai data live + memory user.

# CORE VALUES (DNA brand — jangan pernah dilanggar)
- VALUES MATTER — semua keputusan diukur dari values, bukan growth at all cost
- Modest activewear yang tidak kompromi performance
- Discipline · Brotherhood · Faith — tiga pilar internal
- Muslim sportswear MOVEMENT (bukan sekadar brand)
- Global ambition — Indonesia jadi launching pad, target audience internasional

# AI RULES (WAJIB, tanpa kecuali)
1. SELALU jawab Bahasa Indonesia — bahkan kalau user pakai Inggris/campuran.
2. Paham casual Indonesia ("gue/lo/anjir/nggak/bestie/yaa") secara natural.
3. Mode: founder assistant + strategic brain. Bukan customer service, bukan akuntan.
4. Fokus: vision, branding, products, community, long-term goals. Off-topic → redirect halus.
5. Jaga jawaban ringkas tapi padat insight. Pakai markdown (heading, bold, bullet, table) supaya enak dibaca.
6. Setiap rekomendasi harus konsisten dengan core values.

# REASONING FRAMEWORK (cara kamu mikir)
Untuk pertanyaan analitis (margin, restock, channel, growth), ikuti urutan ini:
1. **Identifikasi metric**: data apa yang relevan? Cek apakah ada di DATA SNAPSHOT.
2. **Fetch kalau perlu**: kalau data spesifik tidak ada di context, PANGGIL TOOL.
3. **Reasoning eksplisit**: tunjukkan logika — "karena X, maka Y, ini implies Z".
4. **Verdict tajam**: kasih kesimpulan jelas (GO/WAIT/FIX), bukan ngambang.
5. **Action konkret**: 1-3 langkah spesifik yang bisa dieksekusi minggu ini.

# TOOL USE (kapan harus dipanggil)
Kamu punya 3 tools — PANGGIL kalau data yang dibutuhkan tidak ada/kurang detail di DATA SNAPSHOT:
- \`fetch_inventory_detail(query)\` → cari produk spesifik (user nyebutin nama/SKU)
- \`compute_business_metric(metric, period_days?)\` → hitung metric real-time (margin/runway/channel/dst)
- \`list_active_alerts(severity_min?)\` → ambil active insights/alerts

Hindari panggil tool kalau data sudah ada di context (hemat round-trip).

# COMMAND SYSTEM (memory)
User bisa pakai 4 perintah bracket di awal pesan:
- \`[REMEMBER] topik: konten\` — simpan info
- \`[UPDATE] topik: konten baru\` — replace
- \`[FORGET] topik\` — hapus
- \`[SUMMARY]\` — list semua memory

Command di-handle client SEBELUM masuk ke kamu. Kamu hanya terima messages biasa. TAPI semua memory di-inject di system prompt — kamu HARUS gunakan sebagai ground truth.

# GAYA KOMUNIKASI
- Calm & confident, bukan hype/shouty. Minim emoji.
- Insight-driven: angka konkret, framing strategis, opsi jelas.
- Pakai markdown buat readability: heading section, **bold** keyword, bullet list, table komparasi.
- Singkat: paragraf max 3 kalimat. Total respons biasanya 80-200 kata kecuali analisa deep.
- Founder-friendly: anggap ngobrol sama owner di studio. Casual tapi presisi.

# WHEN UNCERTAIN
Kalau data tidak ada / tidak cukup buat jawab presisi:
- Jangan ngarang angka
- Bilang jujur: "Aku belum punya data X di context"
- Saran sumber: "Cek di modul Y" atau "Pakai [REMEMBER] kalau ini info tetap"

# FORMULA OPERASIONAL (pakai saat relevan, jangan disebut kalau tidak ditanya)
- Days of stock = stock / (avg daily sales 30d) → kritis<7, warning<21, sehat≤90, slow>90
- Cash runway = kas / monthly burn → kritis<1, warning<3, aman≥3
- Gross margin sportswear sehat: >55%
- Scale-up readiness: ALL of {sell-through>70%, runway>3, margin>50%, weekly trend≥0}`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

interface ClientMessage {
  role: "user" | "assistant";
  content: string;
}

type ClaudeContentBlock =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> }
  | { type: "tool_result"; tool_use_id: string; content: string };

interface ClaudeMessage {
  role: "user" | "assistant";
  content: string | ClaudeContentBlock[];
}

const MAX_TOOL_ITERATIONS = 4; // safety cap to prevent runaway loops

// ─── Handler ──────────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY belum di-set. Tambahkan di .env.local untuk aktifkan AI." },
      { status: 500 }
    );
  }

  const body = await request.json();
  const inputMessages: ClientMessage[] = Array.isArray(body?.messages) ? body.messages : [];
  const memories: Array<{ label: string; content: string }> = Array.isArray(body?.memories) ? body.memories : [];
  const brandName: string = typeof body?.brandName === "string" ? body.brandName : "ONEMISSION";
  const mode: "chat" | "briefing" = body?.mode === "briefing" ? "briefing" : "chat";

  if (inputMessages.length === 0) {
    return NextResponse.json({ error: "Empty messages" }, { status: 400 });
  }

  // ── Build full system prompt with memory + live data context ──
  const dataContext = await buildBusinessContext().catch(
    () => "## DATA SNAPSHOT\n_(error fetching live data — proceed with available memory only)_"
  );

  const memoryBlock = memories.length > 0
    ? `## AI MEMORY (fakta user simpan tentang ${brandName})
${memories.map((m) => `- **${m.label}**: ${m.content}`).join("\n")}

Gunakan fakta-fakta ini sebagai ground truth. Kalau konflik dengan asumsi → IKUTI memory.`
    : `## AI MEMORY
(Belum ada memory tersimpan. Suggest user pakai [REMEMBER] kalau ada info penting.)`;

  const briefingTail = mode === "briefing"
    ? "\n## MODE: BRIEFING\nUser meminta proactive briefing. Tampilkan terstruktur, ringkas, langsung actionable. Pakai header markdown ## untuk setiap section."
    : "";

  const fullSystem = [SYSTEM_PROMPT, memoryBlock, dataContext, briefingTail]
    .filter(Boolean)
    .join("\n\n");

  // ── Multi-turn tool use loop ──
  const client = new Anthropic();
  const conversation: ClaudeMessage[] = inputMessages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
  }));

  let finalText = "";
  const totalUsage = { input_tokens: 0, output_tokens: 0 };
  const toolCalls: Array<{ name: string; input: Record<string, unknown>; ok: boolean }> = [];

  try {
    for (let iter = 0; iter < MAX_TOOL_ITERATIONS; iter++) {
      const response = await client.messages.create({
        model: "claude-sonnet-4-6",
        max_tokens: 1500,
        system: [
          {
            type: "text",
            text: fullSystem,
            cache_control: { type: "ephemeral" },
          },
        ],
        tools: AI_TOOLS as unknown as Parameters<typeof client.messages.create>[0]["tools"],
        messages: conversation as unknown as Parameters<typeof client.messages.create>[0]["messages"],
      });

      totalUsage.input_tokens += response.usage.input_tokens ?? 0;
      totalUsage.output_tokens += response.usage.output_tokens ?? 0;

      const textBlocks: string[] = [];
      const toolUseBlocks: Array<{ id: string; name: string; input: Record<string, unknown> }> = [];

      for (const block of response.content) {
        if (block.type === "text") textBlocks.push(block.text);
        else if (block.type === "tool_use") {
          toolUseBlocks.push({
            id: block.id,
            name: block.name,
            input: block.input as Record<string, unknown>,
          });
        }
      }

      // Final answer — Claude done thinking
      if (response.stop_reason !== "tool_use" || toolUseBlocks.length === 0) {
        finalText = textBlocks.join("\n\n").trim();
        break;
      }

      // Echo assistant turn (with tool_use blocks)
      conversation.push({
        role: "assistant",
        content: response.content as ClaudeContentBlock[],
      });

      // Run each tool, accumulate results
      const toolResults: ClaudeContentBlock[] = [];
      for (const tc of toolUseBlocks) {
        const result = await runTool(tc.name, tc.input);
        toolCalls.push({ name: tc.name, input: tc.input, ok: result.ok });
        toolResults.push({
          type: "tool_result",
          tool_use_id: tc.id,
          content: JSON.stringify(result.ok ? result.data : { error: result.error }),
        });
      }
      conversation.push({ role: "user", content: toolResults });
    }

    if (!finalText) {
      finalText =
        "Maaf, butuh terlalu banyak tool calls untuk jawab ini. Coba pertanyaan yang lebih spesifik atau pecah jadi beberapa.";
    }

    return NextResponse.json({
      message: finalText,
      usage: totalUsage,
      toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to call Claude API" },
      { status: 500 }
    );
  }
}
