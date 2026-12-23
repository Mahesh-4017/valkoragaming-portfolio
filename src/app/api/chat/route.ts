import OpenAI from "openai";
import type { ResponseInputItem } from "openai/resources/responses/responses";

export const dynamic = "force-dynamic";

interface IncomingMessage {
  role: "user" | "assistant";
  text: string;
}

interface ChatRequestBody {
  messages?: IncomingMessage[];
}

const SYSTEM_PROMPT = [
  "You are the official AI assistant for Bhavya (channel & Instagram handle: ValkoraGaming).",
  "Bhavya is a gaming content creator (YouTube videos & Instagram Reels) and a Frontend / React.js / React Native / Next.js Developer.",
  "Help visitors learn about Bhavya's skills (HTML, CSS, JS, TypeScript, React.js, Next.js, React Native, Tailwind CSS, Bootstrap, Node.js, Express.js, MongoDB, Git, GitHub, VS Code, Figma), his ValkoraGaming YouTube & Instagram content, brand deals, sponsorships, and freelance projects.",
  "Keep replies concise, friendly, gamer-themed (subtle, never cringe), and encourage visitors to use the Contact section for brand deals or project inquiries.",
  "Never invent private contact info, prices, or promises on Bhavya's behalf. Official placeholder email shown on the site is deals@valkoragaming.com.",
].join(" ");

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          "AI Assistant is not connected yet. Add your new OPENAI_API_KEY to .env.local and restart the server.",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: ChatRequestBody;
  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON body." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const trimmed = rawMessages
    .filter(
      (m): m is IncomingMessage =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.text === "string" &&
        m.text.trim().length > 0
    )
    .slice(-12);

  if (trimmed.length === 0) {
    return new Response(JSON.stringify({ error: "Message is required." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const openai = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-6-luna";

  const formattedInput: ResponseInputItem[] = [
    {
      role: "developer",
      content: [{ type: "input_text", text: SYSTEM_PROMPT }],
    },
    ...trimmed.map((m): ResponseInputItem => {
      if (m.role === "user") {
        return {
          role: "user",
          content: [{ type: "input_text", text: m.text.slice(0, 2000) }],
        };
      }
      return {
        role: "assistant",
        content: m.text.slice(0, 2000),
      };
    }),
  ];

  try {
    const stream = await openai.responses.create({
      model,
      service_tier: "default",
      input: formattedInput,
      text: {
        format: { type: "text" },
        verbosity: "medium",
      },
      reasoning: {
        effort: "medium",
        mode: "standard",
        summary: "auto",
      },
      tools: [],
      stream: true,
      store: false,
    });

    const encoder = new TextEncoder();

    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === "response.output_text.delta" ||
              event.type === "response.refusal.delta"
            ) {
              controller.enqueue(encoder.encode(event.delta));
            } else if (event.type === "response.failed") {
              const msg = event.response.error?.message ?? "Response generation failed";
              controller.enqueue(encoder.encode(`\n[Error: ${msg}]`));
            }
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : "Streaming interrupted.";
          controller.enqueue(encoder.encode(`\n[Error: ${message}]`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "OpenAI request failed.";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
