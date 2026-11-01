// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0018 6절).
export interface Period {
  from: Date;
  to: Date;
}

export function parsePeriod(fromRaw: string, toRaw: string): Period {
  return { from: new Date(fromRaw), to: new Date(toRaw) };
}

export function inPeriod(_at: Date, _period: Period): boolean {
  return false;
}

export function ratePercent(_numerator: number, _denominator: number): number | null {
  return null;
}
