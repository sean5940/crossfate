// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0013 6절 그대로.
import type { D1Database } from "@/lib/db/d1";
import type { Currency, PayChannel } from "@/server/payment/channel";

export interface ChannelCount {
  channel: PayChannel;
  count: number;
  refunded: number;
  purchases: { id: string; currency: Currency; amount: number; amountMajor: string }[];
}

export async function countConfirmedByChannel(db: D1Database, channel: PayChannel): Promise<ChannelCount> {
  void db;
  return { channel, count: 0, refunded: 0, purchases: [] };
}
