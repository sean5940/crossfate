/**
 * 구매 기록과 결제.
 *
 * 실제 결제는 사업자 등록과 결제대행사 계약이 있어야 붙는다. 아직 그것이
 * 없으므로 결제 어댑터를 인터페이스로 두고, 지금은 개발용 구현만 물린다.
 * 나중에 계약이 끝나면 이 파일의 어댑터만 갈아끼우면 된다.
 *
 * 개발용 구현은 결제한 척하지 않는다. 결제 화면에서 무엇이 아직 안 되는지
 * 그대로 밝히고, 리포트는 열어 준다. 만들다 만 것을 다 된 것처럼 보이게
 * 하지 않는 편이 낫다.
 */

import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { ProductId } from "@crossfate/narrate";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "purchases.json");

export interface Purchase {
  id: string;
  productId: ProductId;
  /** 무엇에 대한 구매인지. 결과 아이디나 궁합 아이디다. */
  targetId: string;
  /** 결제대행사가 준 거래 번호. 개발용 구현에서는 비어 있다. */
  transactionId: string | null;
  paidAt: string;
  /** 결제가 실제로 이뤄졌는가. 개발용 구현에서는 false 다. */
  settled: boolean;
}

interface Database {
  purchases: Record<string, Purchase>;
}

async function load(): Promise<Database> {
  try {
    const text = await readFile(FILE, "utf8");
    const parsed = JSON.parse(text) as Partial<Database>;
    return { purchases: parsed.purchases ?? {} };
  } catch {
    return { purchases: {} };
  }
}

async function save(db: Database): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(FILE, JSON.stringify(db, null, 2), "utf8");
}

/** 구매 열쇠. 같은 사람이 같은 것을 두 번 사지 않게 한다. */
function keyOf(productId: ProductId, targetId: string): string {
  return `${productId}:${targetId}`;
}

export async function findPurchase(
  productId: ProductId,
  targetId: string,
): Promise<Purchase | null> {
  const db = await load();
  return db.purchases[keyOf(productId, targetId)] ?? null;
}

export async function isUnlocked(
  productId: ProductId,
  targetId: string,
): Promise<boolean> {
  return (await findPurchase(productId, targetId)) !== null;
}

/**
 * 결제 어댑터.
 *
 * 실제 결제대행사를 붙일 때 이 모양만 맞추면 된다.
 */
export interface PaymentAdapter {
  /** 결제가 실제로 이뤄지는가. */
  readonly live: boolean;
  /** 사용자에게 밝혀야 할 것. */
  readonly notice: string;
  charge(input: {
    productId: ProductId;
    targetId: string;
    amount: number;
  }): Promise<{ ok: true; transactionId: string | null } | { ok: false; reason: string }>;
}

/**
 * 개발용 어댑터.
 *
 * 돈을 받지 않고 리포트를 열어 준다. 결제된 척하지 않도록 `settled` 를
 * 거짓으로 남겨 두고, 화면에도 그대로 밝힌다.
 */
const devAdapter: PaymentAdapter = {
  live: false,
  notice:
    "아직 결제 수단이 연결되지 않았습니다. 지금은 돈을 받지 않고 리포트를 열어 드립니다.",
  async charge() {
    return { ok: true, transactionId: null };
  },
};

export function paymentAdapter(): PaymentAdapter {
  // 결제대행사를 붙이면 환경 변수로 갈아끼운다.
  return devAdapter;
}

export async function recordPurchase(
  productId: ProductId,
  targetId: string,
  transactionId: string | null,
  settled: boolean,
): Promise<Purchase> {
  const db = await load();
  const purchase: Purchase = {
    id: randomBytes(6).toString("base64url"),
    productId,
    targetId,
    transactionId,
    paidAt: new Date().toISOString(),
    settled,
  };
  db.purchases[keyOf(productId, targetId)] = purchase;
  await save(db);
  return purchase;
}
