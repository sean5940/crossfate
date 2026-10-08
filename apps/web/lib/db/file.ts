/**
 * 파일 저장소.
 *
 * 로컬 `next dev` 에서 쓴다. 계정 없이도 서비스를 돌려볼 수 있어야 해서
 * 남겨 둔다. Cloudflare 위에서는 D1 을 쓴다. 여러 사람이 동시에 쓰는
 * 자리에는 맞지 않으므로 로컬 개발 전용이다.
 */

import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { BirthInput } from "@crossfate/engines";
import type { ProductId } from "@crossfate/narrate";

import type { Purchase, Store, StoredMatch, StoredReading } from "./types";
import { newId } from "./types";

// 폴더 경로도 빌드가 참조로 보고 폴더를 통째로 결과물에 넣는다. 여기도 막는다.
const DATA_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "store.json");

interface Database {
  readings: Record<string, StoredReading>;
  matches: Record<string, StoredMatch>;
  purchases: Record<string, Purchase>;
}

const EMPTY: Database = { readings: {}, matches: {}, purchases: {} };

async function load(): Promise<Database> {
  for (const file of [FILE, path.join(DATA_DIR, "readings.json")]) {
    try {
      // 저장 파일은 실행 중에 쓰고 읽는 데이터라 빌드 결과물에 넣지 않는다.
      // 주석이 없으면 빌드가 경로를 알 수 없어 프로젝트 전체를 추적하고,
      // 그때 .data 아래 생년월일이 든 파일까지 결과물에 딸려 들어간다.
      const parsed = JSON.parse(
        await readFile(/*turbopackIgnore: true*/ file, "utf8"),
      ) as Partial<Database>;
      // 새 열이 생기기 전에 저장한 구매 기록은 세 값이 없어 null 로 채운다.
      const purchases: Record<string, Purchase> = {};
      for (const [key, p] of Object.entries(parsed.purchases ?? {})) {
        purchases[key] = {
          ...p,
          amount: p.amount ?? null,
          paymentId: p.paymentId ?? null,
          refundedAt: p.refundedAt ?? null,
        };
      }
      return {
        readings: parsed.readings ?? {},
        matches: parsed.matches ?? {},
        purchases,
      };
    } catch {
      // 다음 후보를 본다. 예전 이름으로 저장된 파일도 받아들인다.
    }
  }
  return { ...EMPTY };
}

async function save(db: Database): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(FILE, JSON.stringify(db, null, 2), "utf8");
}

function purchaseKey(productId: ProductId, targetId: string): string {
  return `${productId}:${targetId}`;
}

export function fileStore(): Store {
  return {
    kind: "file",

    async saveReading(input: BirthInput, nickname?: string) {
      const db = await load();
      const reading: StoredReading = {
        id: newId(randomBytes(6)),
        ...(nickname ? { nickname } : {}),
        input,
        createdAt: new Date().toISOString(),
      };
      db.readings[reading.id] = reading;
      await save(db);
      return reading;
    },

    async getReading(id: string) {
      return (await load()).readings[id] ?? null;
    },

    async deleteReading(id: string) {
      const db = await load();
      if (!db.readings[id]) return false;

      delete db.readings[id];
      // 그 결과를 쓴 궁합도 함께 지운다. 한쪽이 없으면 열리지 않는다.
      for (const [key, m] of Object.entries(db.matches)) {
        if (m.a === id || m.b === id) delete db.matches[key];
      }
      await save(db);
      return true;
    },

    async saveMatch(a: string, b: string) {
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
      payment?: { amount?: number; paymentId?: string },
    ) {
      const db = await load();
      const purchase: Purchase = {
        id: newId(randomBytes(6)),
        productId,
        targetId,
        transactionId,
        paidAt: new Date().toISOString(),
        settled,
        amount: payment?.amount ?? null,
        paymentId: payment?.paymentId ?? null,
        refundedAt: null,
      };
      db.purchases[purchaseKey(productId, targetId)] = purchase;
      await save(db);
      return purchase;
    },

    async purgeExpired(readingsBefore: string, purchasesBefore: string) {
      const db = await load();
      const expired = new Set(
        Object.values(db.readings)
          .filter((r) => r.createdAt < readingsBefore)
          .map((r) => r.id),
      );
      for (const id of expired) delete db.readings[id];
      for (const [key, m] of Object.entries(db.matches)) {
        if (expired.has(m.a) || expired.has(m.b)) delete db.matches[key];
      }
      let purchases = 0;
      for (const [key, p] of Object.entries(db.purchases)) {
        if (p.paidAt < purchasesBefore) {
          delete db.purchases[key];
          purchases += 1;
        }
      }
      await save(db);
      return { readings: expired.size, purchases };
    },
  };
}
