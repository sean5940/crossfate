/**
 * 판정 집계가 읽는 개인 결과·결제 시작 행·표지를 D1·파일에서 꺼내는 읽기 전용 소스다 (ADR-0036 2.8).
 *
 * 읽기 전용이라 쓰기 메서드가 없고 D1 문장은 모두 값 묶음 없는 `select` 한 문장이다
 * (운영 스크립트의 읽기 전용 D1 이 값 묶음을 받지 않는다).
 * 운영자가 Node 로 직접 읽는 파일이라 값 import 에 `@/` 별칭을 쓰지 않는다.
 * 파일 저장소 모듈은 쓸 때 늦게 불러온다.
 */
import type { D1Database } from "@/lib/db/d1";
import type { IsoDate } from "../age-gate/age.ts";

/**
 * 읽는 칸이다. 결과 표 이름은 `readings` 이고 생년월일 칸이 없어 `input` JSON 의 `$.date` 에서 꺼낸다.
 * 궁합 상대(`matches.reading_b`)와 그룹으로 들어온 사람(`work_group_members.join_request_id` 가 있는 행)을
 * 개인 결과에서 빼려고 두 표를 더 읽는다.
 */
export const JUDGMENT_TALLY_READ_COLUMNS = {
  readings: ["id", "created_at", "input"],
  purchases: ["product_id", "target_id"],
  smoke_markers: ["result_id"],
  matches: ["reading_b"],
  work_group_members: ["result_id", "join_request_id"],
} as const satisfies Readonly<
  Record<"readings" | "purchases" | "smoke_markers" | "matches" | "work_group_members", readonly string[]>
>;

/**
 * D1 에서 읽는 문장이다. 개인 결과는 궁합 상대로 만든 결과와 그룹 참여로 만든 결과를 뺀 나머지다.
 * 상품 목록은 코드 상수라서 문장에 바로 적는다(`paymentStartSql`).
 */
export const JUDGMENT_TALLY_SQL = {
  results:
    "select r.id, r.created_at, json_extract(r.input, '$.date') as birth_date from readings r " +
    "where not exists (select 1 from matches m where m.reading_b = r.id) " +
    "and not exists (select 1 from work_group_members g where g.result_id = r.id and g.join_request_id is not null)",
  markers: "select result_id from smoke_markers",
} as const;

const PRODUCT_ID_PATTERN = /^[a-z0-9-]+$/;

export function paymentStartSql(products: readonly string[]): string {
  for (const product of products) {
    if (!PRODUCT_ID_PATTERN.test(product)) throw new Error("상품 아이디 형식이 맞지 않는다.");
  }
  const list = products.map((product) => `'${product}'`).join(", ");
  return `select product_id, target_id from purchases where product_id in (${list})`;
}

export interface PersonalResultBirthRow {
  id: string;
  createdAt: Date;
  birthDate: IsoDate;
}

export interface PaymentStartRow {
  product: string;
  targetId: string;
}

export interface JudgmentTallySource {
  listPersonalResultBirths(): Promise<PersonalResultBirthRow[]>;
  listPaymentStartRows(products: readonly string[]): Promise<PaymentStartRow[]>;
  listMarkedResultIds(): Promise<ReadonlySet<string>>;
}

interface ResultSqlRow {
  id: string;
  created_at: string;
  birth_date: unknown;
}

interface PurchaseSqlRow {
  product_id: string;
  target_id: string;
}

/** 오류 문장에 아이디와 생년월일을 싣지 않는다. 운영 화면에 개인 값이 남지 않게 한다. */
function toPersonalResult(id: string, createdAt: string, birthDate: unknown): PersonalResultBirthRow {
  if (typeof birthDate !== "string") throw new Error("생년월일을 읽지 못한 결과가 있다");
  const at = new Date(createdAt);
  if (Number.isNaN(at.getTime())) throw new Error("생성 시각을 읽지 못한 결과가 있다");
  return { id, createdAt: at, birthDate };
}

export function createD1JudgmentTallySource(db: D1Database): JudgmentTallySource {
  return {
    async listPersonalResultBirths() {
      const res = await db.prepare(JUDGMENT_TALLY_SQL.results).run<ResultSqlRow>();
      return res.results.map((row) => toPersonalResult(row.id, row.created_at, row.birth_date));
    },
    async listPaymentStartRows(products) {
      const res = await db.prepare(paymentStartSql(products)).run<PurchaseSqlRow>();
      return res.results.map((row) => ({ product: row.product_id, targetId: row.target_id }));
    },
    async listMarkedResultIds() {
      const res = await db.prepare(JUDGMENT_TALLY_SQL.markers).run<{ result_id: string }>();
      return new Set(res.results.map((row) => row.result_id));
    },
  };
}

export function createFileJudgmentTallySource(dir: string): JudgmentTallySource {
  const load = async () => (await import("../../lib/db/file.ts")).loadFileDb(dir);
  return {
    async listPersonalResultBirths() {
      const db = await load();
      const { readDatabase } = await import("../groups/file-group-db.ts");
      const partnerIds = new Set(Object.values(db.matches).map((match) => match.b));
      const joinedIds = new Set(
        readDatabase(dir)
          .members.filter((member) => member.requestId !== null)
          .map((member) => member.resultId),
      );
      return Object.values(db.readings)
        .filter((reading) => !partnerIds.has(reading.id) && !joinedIds.has(reading.id))
        .map((reading) => toPersonalResult(reading.id, reading.createdAt, reading.input.date));
    },
    async listPaymentStartRows(products) {
      const db = await load();
      return Object.values(db.purchases)
        .filter((purchase) => products.includes(purchase.productId))
        .map((purchase) => ({ product: purchase.productId, targetId: purchase.targetId }));
    },
    async listMarkedResultIds() {
      const db = await load();
      return new Set(Object.keys(db.smokeMarkers ?? {}));
    },
  };
}

/** D1 바인딩이 있으면 D1 을 읽고 없으면 `DATA_DIR` 파일을 읽는다. 처음 읽을 때 한 번 고른다. */
export function getJudgmentTallySource(): JudgmentTallySource {
  let chosen: Promise<JudgmentTallySource> | null = null;
  const choose = () => {
    chosen ??= (async () => {
      const binding = (await import("../../lib/db/index.ts")).d1Binding();
      if (binding) return createD1JudgmentTallySource(binding);
      return createFileJudgmentTallySource((await import("../../lib/db/file.ts")).DATA_DIR);
    })();
    return chosen;
  };
  return {
    listPersonalResultBirths: async () => (await choose()).listPersonalResultBirths(),
    listPaymentStartRows: async (products) => (await choose()).listPaymentStartRows(products),
    listMarkedResultIds: async () => (await choose()).listMarkedResultIds(),
  };
}
