import type { D1Database } from "@/lib/db/d1";
import { formatMajorAmount, type Currency, type PayChannel } from "@/server/payment/channel";
import { parseIsoWithOffset } from "@/server/time";

export interface ChannelCount {
  channel: PayChannel;
  count: number;
  refunded: number;
  purchases: { id: string; currency: Currency; amount: number; amountMajor: string; paidAt: string }[];
}

/** KST 날짜 기준 기간. firstDay 는 1일째('YYYY-MM-DD')이고 days 는 날 수다. */
export interface KstDayWindow {
  firstDay: string;
  days: number;
}

interface ChannelRow {
  id: string;
  currency: Currency;
  amount: number | null;
  paid_at: string;
  refunded_at: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 결제가 확인된 구매를 채널별로 센다. 환불된 구매도 센다. 환불 건수는 `refunded` 에 따로 낸다.
 * `window` 를 주면 첫날 00:00 KST 이상 `days` 일 뒤 00:00 KST 미만에 결제한 구매만 센다.
 * 구간을 주면 그 채널 행 가운데 하나라도 `paid_at` 을 읽지 못할 때 던진다. 구간 밖 행이어도 읽어야 안팎을 가를 수 있어서다.
 */
export async function countConfirmedByChannel(
  db: D1Database,
  channel: PayChannel,
  window?: KstDayWindow,
): Promise<ChannelCount> {
  // paid_at 은 오프셋이 섞일 수 있어 julianday 로 정렬한다.
  const { results: all } = await db
    .prepare(
      "select id, currency, amount, paid_at, refunded_at from purchases where settled = 1 and pay_channel = ?1 order by julianday(paid_at), id",
    )
    .bind(channel)
    .run<ChannelRow>();
  const results = window ? all.filter(inWindow(window)) : all;
  return {
    channel,
    count: results.length,
    refunded: results.filter((row) => row.refunded_at !== null).length,
    purchases: results.map((row) => {
      const amount = row.amount ?? 0;
      return {
        id: row.id,
        currency: row.currency,
        amount,
        amountMajor: formatMajorAmount(row.currency, amount),
        paidAt: row.paid_at,
      };
    }),
  };
}

function inWindow(window: KstDayWindow): (row: ChannelRow) => boolean {
  const startMs = parseIsoWithOffset(`${window.firstDay}T00:00:00+09:00`).getTime();
  const endMs = startMs + window.days * DAY_MS;
  return (row) => {
    const paidMs = parseIsoWithOffset(row.paid_at).getTime();
    return startMs <= paidMs && paidMs < endMs;
  };
}
