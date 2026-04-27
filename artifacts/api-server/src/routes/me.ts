import { Router, type IRouter, type Response } from "express";
import { clerkClient } from "@clerk/express";
import { GetMeResponse } from "@workspace/api-zod";
import { type AuthRequest, requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get(
  "/me",
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.userId!;
    let firstName: string | null = null;
    let lastName: string | null = null;
    let imageUrl: string | null = null;
    try {
      const u = await clerkClient.users.getUser(userId);
      firstName = u.firstName ?? null;
      lastName = u.lastName ?? null;
      imageUrl = u.imageUrl ?? null;
    } catch {
      // ignore
    }
    res.json(
      GetMeResponse.parse({
        userId,
        email: req.userEmail ?? null,
        firstName,
        lastName,
        imageUrl,
        isAdmin: !!req.isAdmin,
      }),
    );
  },
);

export default router;
