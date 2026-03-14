import { Router } from "express";
import { db } from "@workspace/db";
import { chatRooms, chatMessages } from "@workspace/db/schema";
import { eq, asc, desc } from "drizzle-orm";

const router = Router();

const LANDLORD_REPLIES: Record<string, string[]> = {
  default: [
    "Hello! Thanks for reaching out. The property is still available. When would you like to view it?",
    "Yes, the property is available. I can arrange a viewing this weekend — does Saturday work for you?",
    "Thank you for your interest! Utilities (water & electricity) are included in the monthly rent.",
    "The lease is flexible — I can do 6 months or a year. What suits you best?",
    "I'm available to show the property tomorrow afternoon. What time works for you?",
    "The deposit is equal to one month's rent. I accept mobile money (Airtel/MTN) or bank transfer.",
    "Yes, the property has a borehole so water supply is not an issue.",
    "Security is good — the compound has a 24-hour guard and CCTV.",
    "The property allows tenants with small pets. Please confirm what you have.",
    "I can hold the property for you for 48 hours while you arrange the deposit.",
  ],
};

function getLandlordReply(): string {
  const replies = LANDLORD_REPLIES.default;
  return replies[Math.floor(Math.random() * replies.length)];
}

router.get("/rooms", async (_req, res) => {
  try {
    const rooms = await db.select().from(chatRooms).orderBy(desc(chatRooms.lastMessageAt));
    res.json(rooms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/rooms", async (req, res) => {
  try {
    const { propertyId, serviceId, contactName, contactRole, contactAvatar } = req.body;

    if (propertyId) {
      const existing = await db
        .select()
        .from(chatRooms)
        .where(eq(chatRooms.propertyId, Number(propertyId)));
      if (existing.length > 0) return res.json(existing[0]);
    }

    if (serviceId) {
      const existing = await db
        .select()
        .from(chatRooms)
        .where(eq(chatRooms.serviceId, Number(serviceId)));
      if (existing.length > 0) return res.json(existing[0]);
    }

    const [room] = await db
      .insert(chatRooms)
      .values({
        propertyId: propertyId ? Number(propertyId) : null,
        serviceId: serviceId ? Number(serviceId) : null,
        contactName: contactName || "Landlord",
        contactRole: contactRole || "Landlord",
        contactAvatar: contactAvatar || null,
        lastMessage: null,
        unreadCount: 0,
      })
      .returning();

    res.status(201).json(room);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.get("/rooms/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [room] = await db.select().from(chatRooms).where(eq(chatRooms.id, id));
    if (!room) return res.status(404).json({ error: "not_found" });

    const msgs = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.roomId, id))
      .orderBy(asc(chatMessages.createdAt));

    await db.update(chatRooms).set({ unreadCount: 0 }).where(eq(chatRooms.id, id));

    res.json({ ...room, messages: msgs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.get("/rooms/:id/messages", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const since = req.query.since ? new Date(req.query.since as string) : null;

    let msgs = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.roomId, id))
      .orderBy(asc(chatMessages.createdAt));

    if (since) {
      msgs = msgs.filter((m) => m.createdAt > since);
    }

    res.json(msgs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/rooms/:id/messages", async (req, res) => {
  try {
    const roomId = Number(req.params.id);
    const { content, senderName = "You" } = req.body;

    if (!content) return res.status(400).json({ error: "content_required" });

    const [room] = await db.select().from(chatRooms).where(eq(chatRooms.id, roomId));
    if (!room) return res.status(404).json({ error: "not_found" });

    const [msg] = await db
      .insert(chatMessages)
      .values({ roomId, senderName, isOwn: true, content, type: "text" })
      .returning();

    await db
      .update(chatRooms)
      .set({ lastMessage: content, lastMessageAt: new Date() })
      .where(eq(chatRooms.id, roomId));

    setTimeout(async () => {
      try {
        const reply = getLandlordReply();
        await db
          .insert(chatMessages)
          .values({
            roomId,
            senderName: room.contactName,
            isOwn: false,
            content: reply,
            type: "text",
          });
        await db
          .update(chatRooms)
          .set({
            lastMessage: reply,
            lastMessageAt: new Date(),
            unreadCount: 1,
          })
          .where(eq(chatRooms.id, roomId));
      } catch (e) {
        console.error("Auto-reply error:", e);
      }
    }, 1500 + Math.random() * 1500);

    res.status(201).json(msg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error" });
  }
});

export default router;
