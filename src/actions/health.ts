"use server";

import { createAdminClient } from "@/lib/server/appwrite";

export async function getHealth() {
  try {
    const { health } = await createAdminClient();
    const result = await health.get();

    return {
      health: result.status === "pass" ? "online" : "offline",
      timestamp: new Date(),
      ping: result.ping,
    };
  } catch (err) {
    throw err;
  }
}
