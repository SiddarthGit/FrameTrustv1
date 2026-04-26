import { clerkClient } from "@clerk/express";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const { userId } = await req.auth();
    if (!userId) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    // Auto-sync user to MongoDB if they don't exist yet
    const existing = await User.findById(userId);
    if (!existing) {
      const clerkUser = await clerkClient.users.getUser(userId);
      const email = clerkUser.emailAddresses[0]?.emailAddress || "";
      let username = email.split("@")[0];

      const taken = await User.findOne({ username });
      if (taken) username = username + Math.floor(Math.random() * 1000);

      await User.create({
        _id: userId,
        email,
        full_name: `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() || username,
        username,
        profile_picture: clerkUser.imageUrl || "",
      });
      console.log(`[Auth] Auto-synced user ${userId} to MongoDB`);
    }

    next();
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
