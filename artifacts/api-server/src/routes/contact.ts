import { Router, type IRouter, type Response } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import { SendContactMessageBody } from "@workspace/api-zod";
import { type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

router.post("/contact", async (req: AuthRequest, res: Response): Promise<void> => {
  const parsed = SendContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(contactMessagesTable)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      userId: req.userId ?? null,
    })
    .returning();
  res.status(201).json(row);
});

export default router;
