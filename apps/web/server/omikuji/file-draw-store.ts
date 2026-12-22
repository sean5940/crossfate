/**
 * 로컬 파일 발급 기록 저장소다 (ADR-0035 2.3·6절). 판정과 쓰기 사이에 await 를 두지 않는다.
 *
 * 기록은 `store.json` 이 아니라 같은 디렉터리의 `omikuji-draws.json` 에 쓴다. `loadFileDb` 는 모르는 칸을 버리므로
 * `store.json` 에 얹으면 결과·구매 저장소의 다음 쓰기가 발급 기록을 지운다.
 * 읽기·판정·쓰기를 동기 `node:fs` 로 한 번에 끝내서 같은 프로세스의 동시 요청 둘이 같은 회차를 잡지 못한다.
 * 파일은 임시 파일에 쓴 뒤 `rename` 으로 바꿔 쓰다 만 파일을 남기지 않는다.
 * 파일이 없거나 JSON 이 깨졌으면 빈 기록으로 시작한다.
 */

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";

import { SHARE_ID_MAX_ATTEMPTS, ShareIdConflictError, type DrawRecord, type DrawStore, type SlipRecord } from "./draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex } from "./grades";
import { SHARE_ID_PATTERN, newShareId } from "./share-id";
import type { DrawKey } from "./visit";

export const DRAW_FILE_NAME = "omikuji-draws.json";

interface StoredDraw extends Omit<DrawRecord, "issuedAt"> {
  issuedAt: string;
}

interface StoredShare {
  drawId: string;
  shareId: string;
  createdAt: string;
}

const toRecord = (row: StoredDraw): DrawRecord => ({ ...row, issuedAt: new Date(row.issuedAt) });

export function createFileDrawStore(dir: string): DrawStore {
  const file = path.join(/*turbopackIgnore: true*/ dir, DRAW_FILE_NAME);

  function loadFile(): { draws: StoredDraw[]; shares: StoredShare[]; slips: SlipRecord[] } {
    try {
      const parsed: unknown = JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8"));
      const { draws, shares, slips } = (parsed ?? {}) as { draws?: unknown; shares?: unknown; slips?: unknown };
      return {
        draws: Array.isArray(draws) ? (draws as StoredDraw[]) : [],
        shares: Array.isArray(shares) ? (shares as StoredShare[]) : [],
        slips: Array.isArray(slips) ? (slips as SlipRecord[]) : [],
      };
    } catch {
      return { draws: [], shares: [], slips: [] };
    }
  }

  const load = (): StoredDraw[] => loadFile().draws;

  /** 쪽지 행을 건드리지 않는 옛 쓰기는 `slips` 를 넘기지 않는다. 그때는 파일의 쪽지 행을 그대로 둔다. */
  function save(draws: readonly StoredDraw[], shares: readonly StoredShare[], slips: readonly SlipRecord[] = loadFile().slips): void {
    mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
    const temp = `${file}.${crypto.randomUUID()}.tmp`;
    writeFileSync(/*turbopackIgnore: true*/ temp, JSON.stringify({ draws, shares, slips }, null, 2), "utf8");
    renameSync(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ file);
  }

  const slipsOfDay = (slips: readonly SlipRecord[], token: string, kstDay: string): SlipRecord[] =>
    slips.filter((slip) => slip.drawToken === token && slip.kstDay === kstDay);

  return {
    issueSlip: async (input) => {
      const { draws, shares, slips } = loadFile();
      const earlier = slips.find((slip) => slip.drawToken === input.drawToken && slip.requestKey === input.requestKey);
      if (earlier !== undefined) return earlier;
      const used =
        draws.filter((row) => row.token === input.drawToken && row.kstDay === input.kstDay).length +
        slipsOfDay(slips, input.drawToken, input.kstDay).length;
      if (used >= OMIKUJI_DAILY_LIMIT) return { status: "exhausted" };
      const record: SlipRecord = {
        grade: input.outcome.grade,
        stickNo: input.outcome.stickNo,
        poemNo: input.outcome.poemNo,
        artNo: input.outcome.artNo,
        itemLines: [...input.outcome.itemLines],
        drawId: crypto.randomUUID(),
        requestKey: input.requestKey,
        drawToken: input.drawToken,
        kstDay: input.kstDay,
        drawIndex: (used + 1) as OmikujiDrawIndex,
        issuedAt: input.issuedAt,
        ...("copyEdition" in input.outcome && { copyEdition: 2, extraItemLines: [...input.outcome.extraItemLines] }),
      };
      save(draws, shares, [...slips, record]);
      return record;
    },
    findSlipByDay: async (token, kstDay, drawIndex) =>
      slipsOfDay(loadFile().slips, token, kstDay).find((slip) => slip.drawIndex === drawIndex) ?? null,
    findSlipByRequestKey: async (token, requestKey) =>
      loadFile().slips.find((slip) => slip.drawToken === token && slip.requestKey === requestKey) ?? null,
    findDrawByRequestKey: async (token, requestKey) => {
      const found = load().find((row) => row.token === token && row.requestKey === requestKey);
      return found === undefined ? null : toRecord(found);
    },
    issueDraw: async (input) => {
      const { draws: rows, shares } = loadFile();
      const earlier = rows.find((row) => row.token === input.token && row.requestKey === input.requestKey);
      if (earlier !== undefined) return { kind: "issued", record: toRecord(earlier), fresh: false };
      const used = rows.filter((row) => row.token === input.token && row.kstDay === input.kstDay).length;
      if (used >= OMIKUJI_DAILY_LIMIT) return { kind: "exhausted" };
      const stored: StoredDraw = {
        drawId: input.drawId,
        requestKey: input.requestKey,
        token: input.token,
        kstDay: input.kstDay,
        drawIndex: (used + 1) as OmikujiDrawIndex,
        grade: input.grade,
        verseNo: input.verseNo,
        issuedAt: input.issuedAt.toISOString(),
      };
      save([...rows, stored], shares);
      return { kind: "issued", record: toRecord(stored), fresh: true };
    },

    findDraw: async (token, kstDay, drawIndex) => {
      const found = load().find((row) => row.token === token && row.kstDay === kstDay && row.drawIndex === drawIndex);
      return found === undefined ? null : toRecord(found);
    },

    countDraws: async (token, kstDay) => {
      const { draws, slips } = loadFile();
      return draws.filter((row) => row.token === token && row.kstDay === kstDay).length + slipsOfDay(slips, token, kstDay).length;
    },

    listTokenDraws: async (token) => {
      const { draws, slips } = loadFile();
      return [
        ...draws.filter((row) => row.token === token).map((row): DrawKey => ({ kstDay: row.kstDay, drawIndex: row.drawIndex })),
        ...slips.filter((slip) => slip.drawToken === token).map((slip): DrawKey => ({ kstDay: slip.kstDay, drawIndex: slip.drawIndex })),
      ];
    },

    ensureShareId: async (drawId, newId = newShareId) => {
      const { draws, shares } = loadFile();
      const earlier = shares.find((share) => share.drawId === drawId);
      if (earlier !== undefined) return earlier.shareId;
      for (let attempt = 0; attempt < SHARE_ID_MAX_ATTEMPTS; attempt++) {
        const shareId = newId();
        if (shares.some((share) => share.shareId === shareId)) continue;
        save(draws, [...shares, { drawId, shareId, createdAt: new Date().toISOString() }]);
        return shareId;
      }
      throw new ShareIdConflictError();
    },

    findByShareId: async (shareId) => {
      if (!SHARE_ID_PATTERN.test(shareId)) return null;
      const { draws, shares, slips } = loadFile();
      const share = shares.find((row) => row.shareId === shareId);
      if (share === undefined) return null;
      const slip = slips.find((row) => row.drawId === share.drawId);
      if (slip !== undefined) return slip;
      const found = draws.find((row) => row.drawId === share.drawId);
      return found === undefined ? null : toRecord(found);
    },

    listShareRows: async () =>
      loadFile().shares.map((share) => ({ ...share, createdAt: new Date(share.createdAt) })),

    purgeIssuedBefore: async (cutoff) => {
      const { draws: rows, shares, slips } = loadFile();
      const kept = rows.filter((row) => new Date(row.issuedAt).getTime() >= cutoff.getTime());
      const keptSlips = slips.filter((slip) => Date.parse(slip.issuedAt) >= cutoff.getTime());
      const purgedIds = new Set([
        ...rows.filter((row) => !kept.includes(row)).map((row) => row.drawId),
        ...slips.filter((slip) => !keptSlips.includes(slip)).map((slip) => slip.drawId),
      ]);
      if (purgedIds.size > 0) {
        save(kept, shares.filter((share) => !purgedIds.has(share.drawId)), keptSlips);
      }
      return rows.length - kept.length + slips.length - keptSlips.length;
    },

    listDrawRows: async () => load().map(toRecord),
  };
}
