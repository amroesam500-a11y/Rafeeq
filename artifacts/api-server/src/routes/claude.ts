import { Router } from "express";
import { anthropic } from "@workspace/integrations-anthropic-ai";

const router = Router();

router.post("/claude/chat", async (req, res) => {
  try {
    const { messages, systemPrompt, maxTokens = 600 } = req.body as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      systemPrompt: string;
      maxTokens?: number;
    };

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: maxTokens,
      system: systemPrompt || "أنت مساعد مفيد.",
      messages,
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
