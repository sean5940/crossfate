/**
 * 파일 저장소.
 *
 * 로컬 `next dev` 에서 쓴다. 계정 없이도 서비스를 돌려볼 수 있어야 해서
 * 남겨 둔다. Cloudflare 위에서는 D1 을 쓴다. 여러 사람이 동시에 쓰는
 * 자리에는 맞지 않으므로 로컬 개발 전용이다.
 */

import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import type { BirthInput } from "@crossfate/engines";
import type { ProductId } from "@crossfate/narrate";

import { createFileGroupStore } from "../../server/groups/file-group-store";
import type { SmokeMarker } from "../../server/smoke-marker/marker";

import type { Purchase, Store, StoredMatch, StoredReading } from "./types";
import { newId } from "./types";

// 폴더 경로도 빌드가 참조로 보고 폴더를 통째로 결과물에 넣는다. 여기도 막는다.
export const DATA_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");

/** 결과 화면 반응 한 건. 시각은 ISO 문자열(UTC)로 둔다. */
export interface StoredReaction {
  resultId: string;
  itemKey: string;
  value: "yes" | "no";
  reactedAt: string;
}

export interface Database {
  readings: Record<string, StoredReading>;
  matches: Record<string, StoredMatch>;
  purchases: Record<string, Purchase>;
  reactions: StoredReaction[];
  /** 연기 테스트 표지(결과 아이디별). 표지를 쓰기 전에 저장한 파일에는 없다. 칸이 있을 때만 되쓰므로 기존 출력은 그대로다. */
  smokeMarkers?: Record<string, { markedAt: string; runId: string }>;
  /** 초대 제출 지문 행(D1 `invite_submissions`). 이 칸이 생기기 전 파일에는 없고 있을 때만 되쓴다. */
  inviteSubmissions?: StoredInviteSubmission[];
}

/** 같은 초대·같은 입력 지문으로 만든 궁합 하나를 가리킨다. 원문 값은 담지 않는다. */
export interface StoredInviteSubmission {
  inviteId: string;
  inputKey: string;
  matchId: string;
  createdAt: string;
}

/** 지운 궁합을 가리키는 지문 행을 뗀다. 칸이 없던 파일이면 그대로 둔다. */
function dropInviteSubmissions(db: Database, removedMatchIds: Set<string>): void {
  if (!db.inviteSubmissions || removedMatchIds.size === 0) return;
  db.inviteSubmissions = db.inviteSubmissions.filter((s) => !removedMatchIds.has(s.matchId));
}

/** 반응 저장소도 같은 파일을 읽고 쓰므로 폴더를 받아 내보낸다. */
export async function loadFileDb(dir: string = DATA_DIR): Promise<Database> {
  for (const file of [path.join(dir, "store.json"), path.join(dir, "readings.json")]) {
    try {
      // 저장 파일은 실행 중에 쓰고 읽는 데이터라 빌드 결과물에 넣지 않는다.
      // 주석이 없으면 빌드가 경로를 알 수 없어 프로젝트 전체를 추적하고,
      // 그때 .data 아래 생년월일이 든 파일까지 결과물에 딸려 들어간다.
      const parsed = JSON.parse(
        await readFile(/*turbopackIgnore: true*/ file, "utf8"),
      ) as Partial<Database>;
      // 새 열이 생기기 전에 저장한 구매 기록은 네 값이 없어 null 로 채운다.
      const purchases: Record<string, Purchase> = {};
      for (const [key, p] of Object.entries(parsed.purchases ?? {})) {
        purchases[key] = {
          ...p,
          amount: p.amount ?? null,
          // 엑심베이 구매 저장소(`server/purchases/file-purchase-store.ts`)가 같은 객체에 통화를 쓴다.
          currency: p.currency === "USD" ? "USD" : "KRW",
          paymentId: p.paymentId ?? null,
          refundedAt: p.refundedAt ?? null,
          consentedAt: p.consentedAt ?? null,
        };
      }
      return {
        readings: parsed.readings ?? {},
        matches: parsed.matches ?? {},
        purchases,
        // 반응 칸이 생기기 전에 저장한 파일에는 없다.
        reactions: parsed.reactions ?? [],
        // 표지 칸은 있을 때만 담는다. 옛 파일을 되써도 키가 새로 생기지 않는다.
        ...(parsed.smokeMarkers ? { smokeMarkers: parsed.smokeMarkers } : {}),
        ...(parsed.inviteSubmissions ? { inviteSubmissions: parsed.inviteSubmissions } : {}),
      };
    } catch {
      // 다음 후보를 본다. 예전 이름으로 저장된 파일도 받아들인다.
    }
  }
  // 호출마다 새 객체를 준다. 공유하면 이전 호출이 넣은 기록이 파일이 없는 동안 남는다.
  return { readings: {}, matches: {}, purchases: {}, reactions: [] };
}

/**
 * 임시 파일에 다 쓴 뒤 이름을 바꿔 덮는다. 구매·표지 저장소도 같은 `store.json` 을 읽어서
 * 그대로 덮어쓰면 쓰는 도중에 읽은 쪽이 빈 파일을 보고 JSON 해석에서 던진다
 * (`server/purchases/file-purchase-store.ts` 는 이미 이렇게 쓴다).
 */
export async function saveFileDb(db: Database, dir: string = DATA_DIR): Promise<void> {
  await mkdir(dir, { recursive: true });
  const target = path.join(dir, "store.json");
  const temp = `${target}.${randomBytes(6).toString("hex")}.tmp`;
  await writeFile(/*turbopackIgnore: true*/ temp, JSON.stringify(db, null, 2), "utf8");
  await rename(/*turbopackIgnore: true*/ temp, /*turbopackIgnore: true*/ target);
}

const load = loadFileDb;
const save = saveFileDb;

let writing: Promise<unknown> = Promise.resolve();

/** 앞선 호출이 끝난 뒤에 실행한다. 앞선 호출이 실패해도 이어서 돈다. */
export function exclusive<T>(job: () => Promise<T>): Promise<T> {
  const run = writing.then(job, job);
  writing = run.catch(() => undefined);
  return run;
}

function purchaseKey(productId: ProductId, targetId: string): string {
  return `${productId}:${targetId}`;
}

export function fileStore(): Store {
  return {
    kind: "file",

    saveReading(input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
      // 반응 저장·지우기와 같은 파일을 쓰므로 한 번에 하나씩 돈다. 끼면 옛 사본이 방금 쓴 반응을 덮는다.
      return exclusive(async () => {
        const db = await load();
        const reading: StoredReading = {
          id: newId(randomBytes(6)),
          ...(nickname ? { nickname } : {}),
          input,
          createdAt: new Date().toISOString(),
        };
        db.readings[reading.id] = reading;
        // 결과와 표지를 한 번의 저장으로 쓴다. 표지가 없으면 smokeMarkers 칸을 건드리지 않는다.
        if (marker) {
          db.smokeMarkers = {
            ...db.smokeMarkers,
            [reading.id]: { markedAt: reading.createdAt, runId: marker.runId },
          };
        }
        await save(db);
        return reading;
      });
    },

    async getReading(id: string) {
      return (await load()).readings[id] ?? null;
    },

    deleteReading(id: string) {
      // 반응 저장과 서로 끼지 않게 한 번에 하나씩 돈다.
      return exclusive(async () => {
        const db = await load();
        if (!db.readings[id]) return false;

        delete db.readings[id];
        // 그 결과를 쓴 궁합도 함께 지운다. 한쪽이 없으면 열리지 않는다.
        const removed = new Set<string>();
        for (const [key, m] of Object.entries(db.matches)) {
          if (m.a === id || m.b === id) {
            delete db.matches[key];
            removed.add(m.id);
          }
        }
        dropInviteSubmissions(db, removed);
        db.reactions = db.reactions.filter((r) => r.resultId !== id);
        await save(db);
        return true;
      });
    },

    saveMatch(a: string, b: string) {
      // saveReading 과 같은 까닭으로 한 번에 하나씩 돈다.
      return exclusive(async () => {
        const db = await load();
        const match: StoredMatch = {
          id: newId(randomBytes(6)),
          a,
          b,
          createdAt: new Date().toISOString(),
        };
        db.matches[match.id] = match;
        await save(db);
        return match;
      });
    },

    saveInviteMatch(inviteId: string, inputKey: string, input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
      // 지문 확인과 쓰기가 한 번의 읽기·저장 안에서 끝나야 두 제출이 같은 빈자리를 보지 않는다.
      return exclusive(async () => {
        const db = await load();
        const submissions = db.inviteSubmissions ?? [];
        const claimed = submissions.find((s) => s.inviteId === inviteId && s.inputKey === inputKey);
        if (claimed && db.matches[claimed.matchId]) return { kind: "existing", matchId: claimed.matchId } as const;

        const createdAt = new Date().toISOString();
        const reading: StoredReading = { id: newId(randomBytes(6)), ...(nickname ? { nickname } : {}), input, createdAt };
        const match: StoredMatch = { id: newId(randomBytes(6)), a: inviteId, b: reading.id, createdAt };
        db.readings[reading.id] = reading;
        if (marker) db.smokeMarkers = { ...db.smokeMarkers, [reading.id]: { markedAt: createdAt, runId: marker.runId } };
        db.matches[match.id] = match;
        // 궁합이 지워진 낡은 지문 행은 새 행으로 바꾼다.
        db.inviteSubmissions = [
          ...submissions.filter((s) => s !== claimed),
          { inviteId, inputKey, matchId: match.id, createdAt },
        ];
        await save(db);
        return { kind: "created", matchId: match.id, partnerId: reading.id } as const;
      });
    },

    async getMatch(id: string) {
      return (await load()).matches[id] ?? null;
    },

    async findPurchase(productId: ProductId, targetId: string) {
      return (await load()).purchases[purchaseKey(productId, targetId)] ?? null;
    },

    async recordPurchase(
      productId: ProductId,
      targetId: string,
      transactionId: string | null,
      settled: boolean,
      payment?: { amount?: number; paymentId?: string; consentedAt?: string },
    ) {
      // 읽고 쓰는 사이에 다른 호출이 끼면 한쪽 기록이 사라진다. 한 번에 하나씩 돈다.
      return exclusive(async () => {
        const db = await load();
        const key = purchaseKey(productId, targetId);
        const existing = db.purchases[key];
        const paymentId = payment?.paymentId ?? null;

        // D1 의 부분 unique 인덱스와 같은 약속: 같은 결제 아이디는 한 대상에만 붙는다.
        if (
          paymentId &&
          Object.entries(db.purchases).some(([k, p]) => k !== key && p.paymentId === paymentId)
        ) {
          return null;
        }
        // 이미 결제가 붙은 행은 덮지 않고 그 행을 돌려준다.
        if (existing?.paymentId) return existing;

        const purchase: Purchase = {
          id: existing?.id ?? newId(randomBytes(6)),
          productId,
          targetId,
          transactionId,
          paidAt: new Date().toISOString(),
          settled,
          amount: payment?.amount ?? null,
          // D1 의 갱신·삽입처럼 통화 칸은 건드리지 않는다. 새 행이면 칸 기본값인 원화다.
          currency: existing?.currency === "USD" ? "USD" : "KRW",
          paymentId,
          refundedAt: null,
          consentedAt: payment?.consentedAt ?? null,
        };
        db.purchases[key] = purchase;
        await save(db);
        return purchase;
      });
    },

    async markPurchaseRefunded(paymentId: string, at: string) {
      return exclusive(async () => {
        const db = await load();
        const entry = Object.entries(db.purchases).find(([, p]) => p.paymentId === paymentId);
        if (!entry) return null;

        // 이미 환불 시각이 있으면 덮어쓰지 않고 처음 시각의 행을 돌려준다.
        const [key, existing] = entry;
        if (existing.refundedAt) return existing;

        const refunded: Purchase = { ...existing, refundedAt: at };
        db.purchases[key] = refunded;
        await save(db);
        return refunded;
      });
    },

    purgeExpired(readingsBefore: string, purchasesBefore: string) {
      return exclusive(async () => {
        const db = await load();
        const expired = new Set(
          Object.values(db.readings)
            .filter((r) => r.createdAt < readingsBefore)
            .map((r) => r.id),
        );
        for (const id of expired) delete db.readings[id];
        const removed = new Set<string>();
        for (const [key, m] of Object.entries(db.matches)) {
          if (expired.has(m.a) || expired.has(m.b)) {
            delete db.matches[key];
            removed.add(m.id);
          }
        }
        dropInviteSubmissions(db, removed);
        db.reactions = db.reactions.filter((r) => !expired.has(r.resultId));
        let purchases = 0;
        for (const [key, p] of Object.entries(db.purchases)) {
          if (p.paidAt < purchasesBefore) {
            delete db.purchases[key];
            purchases += 1;
          }
        }
        await save(db);
        // 결과를 지울 때와 같은 그룹 정리(멤버 자리·남은 그룹 상세·빈 그룹)를 지운 결과마다 친다.
        // 그룹은 같은 폴더의 `groups.json` 에 따로 있다. 폴더는 위 save 가 만든다.
        const groups = createFileGroupStore(DATA_DIR);
        for (const id of [...expired].sort()) await groups.removeResultEverywhere(id);
        return { readings: expired.size, purchases };
      });
    },
  };
}
