import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { OrderStatus } from "@/models/schemas/order.schema";
import type { DbClient } from "./user.model";

export interface OrderRecord {
  id: string;
  user_id: string;
  provider: "hotmart";
  transaction_code: string;
  status: OrderStatus;
  raw_payload: Prisma.JsonValue;
  created_at: Date;
}

export const orderModel = {
  async findByTransactionCode(
    transactionCode: string,
    db: DbClient = prisma
  ): Promise<OrderRecord | null> {
    return db.order.findUnique({
      where: { transaction_code: transactionCode },
    }) as Promise<OrderRecord | null>;
  },

  async upsertHotmartOrder(
    input: {
      user_id: string;
      transaction_code: string;
      status: OrderStatus;
      raw_payload: Prisma.InputJsonValue;
    },
    db: DbClient = prisma
  ): Promise<OrderRecord> {
    return db.order.upsert({
      where: { transaction_code: input.transaction_code },
      update: {
        status: input.status,
        raw_payload: input.raw_payload,
      },
      create: {
        user_id: input.user_id,
        provider: "hotmart",
        transaction_code: input.transaction_code,
        status: input.status,
        raw_payload: input.raw_payload,
      },
    }) as Promise<OrderRecord>;
  },

  async countApprovedByUserId(
    userId: string,
    db: DbClient = prisma
  ): Promise<number> {
    return db.order.count({
      where: { user_id: userId, status: "approved" },
    });
  },

  async findLatestByUserId(
    userId: string,
    db: DbClient = prisma
  ): Promise<OrderRecord | null> {
    return db.order.findFirst({
      where: { user_id: userId },
      orderBy: { created_at: "desc" },
    }) as Promise<OrderRecord | null>;
  },
};
