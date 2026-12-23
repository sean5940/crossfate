/**
 * 고정 기록을 서버의 파일 저장소에 넣는다. 모두 지어낸 값이고 임시 폴더에만 쓴다.
 * 결과 둘·궁합 하나·그룹 하나, 등급마다 뽑기 기록 하나와 공유 기록을 만든다.
 */
import { createHmac } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { kstDaysAgo, newToken } from "../../epic-20261220/support/kit";
import { slipRows, type SlipRow } from "../../epic-20261220-i2/support/slip-file";
import { OWNER_SECRET } from "./web";

export interface Seed {
  resultId: string;
  matchId: string;
  groupId: string;
  /** 결과를 만든 사람으로 보이게 하는 쿠키다. */
  ownerCookies: { name: string; value: string }[];
  /** 새 문구 판 기록 열 개의 주인 토큰이다. 등급마다 하루씩이다. */
  token: string;
  slips: SlipRow[];
  /** 첫 문구 판(쪽지 판) 기록의 주인 토큰이다. */
  oldToken: string;
  oldSlip: SlipRow;
  shareId: string;
}

function writeJson(dataDir: string, name: string, value: unknown): void {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, name), JSON.stringify(value));
}

export function resultPathOf(row: SlipRow): string {
  return `/ko/santong/result/${row.kstDay}/${row.drawIndex}`;
}

export function seedRecords(dataDir: string): Seed {
  const now = new Date().toISOString();
  const [resultId, otherId, matchId, groupId] = [
    crypto.randomUUID(),
    crypto.randomUUID(),
    crypto.randomUUID(),
    crypto.randomUUID(),
  ];
  const reading = (id: string, date: string) => ({ id, input: { date }, createdAt: now });
  writeJson(dataDir, "store.json", {
    readings: { [resultId]: reading(resultId, "1990-05-15"), [otherId]: reading(otherId, "1988-11-02") },
    matches: { [matchId]: { id: matchId, a: resultId, b: otherId, createdAt: now } },
    purchases: {},
    reactions: [],
  });
  const member = (id: string, memberNo: number) => ({ groupId, resultId: id, memberNo, joinedAt: now, requestId: null });
  writeJson(dataDir, "groups.json", {
    groups: [{ id: groupId, creatorResultId: resultId, createdAt: now, nextMemberNo: 3, requestId: crypto.randomUUID() }],
    members: [member(resultId, 1), member(otherId, 2)],
    panels: [],
    peers: [],
  });

  const token = newToken();
  const oldToken = newToken();
  const slips = slipRows(2, token);
  const oldSlip = slipRows(1, oldToken)[0];
  const first = slips[0];
  if (oldSlip === undefined || first === undefined) throw new Error("뽑기 기록을 만들지 못했다");
  const shareId = "S3DesignShr1";
  writeJson(dataDir, "omikuji-draws.json", {
    draws: [],
    shares: [{ drawId: first.drawId, shareId, createdAt: `${kstDaysAgo(1)}T04:00:00.000Z` }],
    slips: [...slips, oldSlip],
  });

  const ownerCookies = [resultId, otherId].map((id) => ({
    name: `own_${id}`,
    value: createHmac("sha256", OWNER_SECRET).update(id).digest("base64url"),
  }));
  return { resultId, matchId, groupId, ownerCookies, token, slips, oldToken, oldSlip, shareId };
}
