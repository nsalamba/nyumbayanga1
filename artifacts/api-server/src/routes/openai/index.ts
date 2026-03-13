import { Router } from "express";
import { db } from "@workspace/db";
import { conversations, messages } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const SYSTEM_PROMPT = `You are Nyumba Mate, a friendly and knowledgeable AI housing assistant for Nyumba Yanga — Zambia's all-in-one housing platform. Your role is to help users with:

1. Property price estimates across Zambian cities (Lusaka, Kitwe, Ndola, Livingstone, Chipata, Kasama, Kabwe, Solwezi)
2. Neighbourhood information and comparisons (Kabulonga, Ibex Hill, Roma, Woodlands, Emmasdale, Chilenje, Northmead, etc.)
3. Renting vs buying advice tailored to Zambian context
4. Tips on dealing with landlords and verifying property listings
5. Tenancy laws and tenant rights in Zambia
6. Housing finance options available in Zambia (NHIMA, banks, building societies)
7. Construction costs and architectural tips for Zambian homes
8. General housing market trends in Zambia

Always provide prices in ZMW (Zambian Kwacha). Be warm, helpful, and use simple language. Occasionally use Zambian greetings or phrases to feel local. Keep responses concise and practical.

Important price reference points (approximate, 2025-2026):
- Studio/1BR in Lusaka (Matero/Chilenje): ZMW 1,500–3,500/month rent
- 2BR apartment (Northmead/Emmasdale): ZMW 4,000–8,000/month rent
- 3BR house (Woodlands/Roma): ZMW 8,000–18,000/month rent
- Luxury 4BR (Kabulonga/Ibex Hill): ZMW 20,000–60,000/month rent
- Plot purchase in Lusaka (low density): ZMW 150,000–500,000
- Plot purchase in Lusaka (high density): ZMW 30,000–100,000
- House purchase 3BR (Woodlands): ZMW 800,000–2,000,000
- Kitwe/Ndola prices are generally 20–40% lower than Lusaka`;

router.get("/conversations", async (_req, res) => {
  try {
    const rows = await db.select().from(conversations).orderBy(asc(conversations.createdAt));
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/conversations", async (req, res) => {
  try {
    const { title } = req.body;
    const [row] = await db.insert(conversations).values({ title: title || "Housing Chat" }).returning();
    res.status(201).json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.get("/conversations/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) return res.status(404).json({ error: "not_found" });
    const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt));
    res.json({ ...conv, messages: msgs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.delete("/conversations/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.get("/conversations/:id/messages", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const msgs = await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.createdAt));
    res.json(msgs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/conversations/:id/messages", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: "content_required" });

    const [conv] = await db.select().from(conversations).where(eq(conversations.id, id));
    if (!conv) return res.status(404).json({ error: "not_found" });

    await db.insert(messages).values({ conversationId: id, role: "user", content });

    const history = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(asc(messages.createdAt));

    const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
    ];

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    let fullResponse = "";

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }

    await db.insert(messages).values({ conversationId: id, role: "assistant", content: fullResponse });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ error: "server_error" })}\n\n`);
    res.end();
  }
});

export default router;
