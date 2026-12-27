import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/models/schemas/common.schema";

export type DbClient = Prisma.TransactionClient | typeof prisma;

export interface UserRecord {
  id: string;
  full_name: string;
  email: string;
  locale: string;
  created_at: Date;
}

export const userModel = {
  async findByEmail(
    email: string,
    db: DbClient = prisma
  ): Promise<UserRecord | null> {
    return db.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
  },

  async upsertByEmail(
    input: { full_name: string; email: string; locale: Locale },
    db: DbClient = prisma
  ): Promise<UserRecord> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const trimmedName = input.full_name.trim() || normalizedEmail.split("@")[0] || "Usuario";

    return db.user.upsert({
      where: { email: normalizedEmail },
      update: {
        // Keep existing display name if already set and incoming name is blank
        ...(input.full_name.trim() ? { full_name: trimmedName } : {}),
      },
      create: {
        full_name: trimmedName,
        email: normalizedEmail,
        locale: input.locale,
      },
    });
  },
};
