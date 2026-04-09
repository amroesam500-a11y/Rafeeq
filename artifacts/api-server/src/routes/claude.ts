import { Router, type Request } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router = Router();

const MAX_TOKENS_ALLOWED = 800;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_MESSAGES_PER_REQUEST = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const APP_SECRET = process.env.RAFEEQ_APP_SECRET;
if (!APP_SECRET && process.env.NODE_ENV === "production") {
  console.error("[claude] RAFEEQ_APP_SECRET is not set — API endpoint is unprotected in production!");
}
const EFFECTIVE_SECRET = APP_SECRET ?? (process.env.NODE_ENV !== "production" ? "rafeeq-internal-v1" : "");

const ipRequestMap = new Map<string, { count: number; windowStart: number }>();

function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  return req.socket.remoteAddress ?? "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipRequestMap.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    ipRequestMap.set(ip, { count: 1, windowStart: now });
    return false;
  }
  entry.count += 1;
  if (entry.count > RATE_LIMIT_MAX_REQUESTS) return true;
  return false;
}

router.post("/claude/chat", async (req, res) => {
  try {
    const appKey = req.headers["x-rafeeq-key"] ?? req.body?.appKey;
    if (!EFFECTIVE_SECRET || appKey !== EFFECTIVE_SECRET) {
      res.status(401).json({ error: "غير مصرح" });
      return;
    }

    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({ error: "طلبات كثيرة. انتظر دقيقة وحاول مجدداً." });
      return;
    }

    const { messages, systemPrompt, maxTokens = 600 } = req.body as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      systemPrompt?: string;
      maxTokens?: number;
      appKey?: string;
    };

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    if (messages.length > MAX_MESSAGES_PER_REQUEST) {
      res.status(400).json({ error: "عدد الرسائل كبير جداً" });
      return;
    }

    for (const msg of messages) {
      if (
        typeof msg.role !== "string" ||
        !["user", "assistant"].includes(msg.role) ||
        typeof msg.content !== "string"
      ) {
        res.status(400).json({ error: "صيغة الرسائل غير صحيحة" });
        return;
      }
      if (msg.content.length > MAX_MESSAGE_LENGTH) {
        res.status(400).json({ error: "الرسالة طويلة جداً" });
        return;
      }
    }

    const clampedMaxTokens = Math.min(
      typeof maxTokens === "number" && maxTokens > 0 ? maxTokens : 600,
      MAX_TOKENS_ALLOWED
    );

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: clampedMaxTokens,
      system: systemPrompt && typeof systemPrompt === "string"
        ? systemPrompt.slice(0, 4000)
        : "أنت مساعد مفيد.",
      messages: messages as Array<{ role: "user" | "assistant"; content: string }>,
    });

    const content = response.content[0];
    const text = content.type === "text" ? content.text : "";

    res.json({ content: text });
  } catch (err) {
    req.log.error({ err }, "Claude API error");
    res.status(500).json({ error: "حدث خطأ في التواصل مع رفيق. حاول مرة أخرى." });
  }
});

export default router;
