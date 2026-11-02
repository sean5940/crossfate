import type { D1Database } from "@/lib/db/d1";
import { formatMajorAmount, type Currency, type PayChannel } from "@/server/payment/channel";

export interface ChannelCount {
  channel: PayChannel;
  count: number;
  refunded: number;
  purchases: { id: string; currency: Currency; amount: number; amountMajor: string }[];
}

interface ChannelRow {
  id: string;
  currency: Currency;
  amount: number | null;
  refunded_at: string | null;
}

/** 결제가 확인된 구매를 채널별로 센다. 환불된 구매도 센다. 환불 건수는 `refunded` 에 따로 낸다. */
export async function countConfirmedByChannel(db: D1Database, channel: PayChannel): Promise<ChannelCount> {
  // paid_at 은 오프셋이 섞일 수 있어 julianday 로 정렬한다.
  const { results } = await db
    .prepare(
      "select id, currency, amount, refunded_at from purchases where settled = 1 and pay_channel = ?1 order by julianday(paid_at), id",
    )
    .bind(channel)
    .run<ChannelRow>();
  return {
    channel,
    count: results.length,
    refunded: results.filter((row) => row.refunded_at !== null).length,
    purchases: results.map((row) => {
      const amount = row.amount ?? 0;
      return { id: row.id, currency: row.currency, amount, amountMajor: formatMajorAmount(row.currency, amount) };
    }),
  };
}
