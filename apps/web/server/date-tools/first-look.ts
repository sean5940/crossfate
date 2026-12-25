// 생년월일을 넣기 전에 서버가 그리는 오늘의 일진과 택일 보기의 값이다. 요청마다 한국 날짜로 다시 만든다.
import { computeManseTable, pickTaekil, solarToLunar, type DateKey, type TaekilMonth, type YearMonth } from "@crossfate/engines/date-tools";

import type { Branch, Stem } from "@/content/date-tools/codes";
import { EXAMPLE_BIRTH } from "@/lib/date-tools/manse-example";
import { monthOptions, todayInKorea } from "@/lib/date-tools/today";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface IljinDay {
  date: DateKey;
  pillar: { stem: Stem; branch: Branch };
  lunar: NonNullable<ReturnType<typeof solarToLunar>>;
}

export function nowInKorea(): DateKey {
  return todayInKorea(Date.now());
}

export function iljinOf(date: DateKey): IljinDay {
  // 시각을 비우면 날짜만으로 일주를 낸다.
  const table = computeManseTable({ date });
  const lunar = solarToLunar(date);
  if (!table.ok || lunar === null) throw new Error(`${date} 의 일진을 얻지 못했다`);
  return { date, pillar: table.day.pillar, lunar };
}

/** 그날이 든 한 주다. 다른 주간 화면과 같이 월요일에 시작한다. */
export function iljinWeek(today: DateKey): readonly IljinDay[] {
  const at = Date.parse(`${today}T00:00:00Z`);
  const monday = at - ((new Date(at).getUTCDay() + 6) % 7) * DAY_MS;
  return Array.from({ length: 7 }, (_, index) => iljinOf(new Date(monday + index * DAY_MS).toISOString().slice(0, 10)));
}

/**
 * 만세력 보기와 같은 일간으로 고른 이사 날이다. 이사는 두 규칙을 함께 채우는 날만 골라 빈 달이 있다.
 * 다음 달부터 차례로 보아 고른 날이 있는 첫 달을 보인다.
 */
export function taekilSample(today: DateKey): { stem: Stem; month: YearMonth; picked: TaekilMonth } {
  const birth = computeManseTable({ date: EXAMPLE_BIRTH.date });
  if (!birth.ok) throw new Error(`보기 날짜를 계산하지 못했다: ${birth.error}`);
  for (const month of monthOptions(today).slice(1)) {
    const picked = pickTaekil({ date: EXAMPLE_BIRTH.date }, "move", month);
    if (picked.ok && picked.picks.length > 0) return { stem: birth.dayMaster, month, picked };
  }
  throw new Error(`${today} 뒤 한 해 안에 보기로 쓸 달이 없다`);
}
