// 시험 도움 모듈이라 운영 코드가 import 하지 않는다 (ADR-0031 6절).
// countingD1 은 대역 D1 의 batch·run 호출을 세고 batch 를 한 트랜잭션으로 묶는다.
// createPersonalResultViaRequest 는 결과 행을 쓰는 실제 호출부를 요청 하나처럼 부른다.
import { vi } from "vitest";

import { d1Store, type D1Database, type D1PreparedStatement } from "@/lib/db/d1";
import { parseBirthFields } from "@/lib/parse";
import { RESULT_ROW_WRITERS } from "@/server/smoke-marker/result-row-writers";

const WRITE_SQL = /^\s*(insert|update|delete|replace|drop|create|alter)\b/i;

/** 세는 db 마다 감싸기 전 db 다. 어댑터의 준비·정리 SQL 을 세기에 넣지 않으려고 쓴다. */
const rawDbs = new WeakMap<D1Database, D1Database>();

function rawDb(db: D1Database): D1Database {
  return rawDbs.get(db) ?? db;
}

interface CountingD1 extends D1Database {
  /** `batch` 를 부른 수다. 안에 든 문장 수와 상관없이 한 번에 1 이다. */
  batchCalls(): number;
  /** 문장의 `run()` 을 부른 수다. select 도 센다. `first()` 와 batch 안의 문장은 세지 않는다. */
  runCalls(): number;
  /** insert·update·delete 같은 쓰기 문장을 `run()`·`first()`·batch 로 실행한 수다. 문장마다 1 이다. */
  writeCalls(): number;
}

/**
 * 대역 D1 을 감싸 batch·run 호출 수를 센다.
 *
 * `sqliteD1()` 의 batch 는 문장을 차례로 run 할 뿐 트랜잭션이 아니다. 운영 D1 의 batch 는 한 트랜잭션이라(ADR-0031 2.1)
 * 여기서 batch 를 begin·commit 으로 묶고 문장 하나가 실패하면 rollback 한 뒤 그 오류를 다시 던진다.
 * 이미 묶는 중인 batch 가 있으면 새로 begin 하지 않는다(트랜잭션 안에서 begin 은 던진다).
 */
export function countingD1(db: D1Database): CountingD1 {
  const inner = new WeakMap<D1PreparedStatement, D1PreparedStatement>();
  const sqlOf = new WeakMap<D1PreparedStatement, string>();
  let batches = 0;
  let runs = 0;
  let writes = 0;
  let inTransaction = false;

  const countWrite = (sql: string) => {
    if (WRITE_SQL.test(sql)) writes += 1;
  };

  const wrap = (sql: string, statement: D1PreparedStatement): D1PreparedStatement => {
    const outer: D1PreparedStatement = {
      bind: (...values: unknown[]) => wrap(sql, statement.bind(...values)),
      first: <T>() => {
        countWrite(sql);
        return statement.first<T>();
      },
      run: <T>() => {
        runs += 1;
        countWrite(sql);
        return statement.run<T>();
      },
    };
    inner.set(outer, statement);
    sqlOf.set(outer, sql);
    return outer;
  };

  const counting: CountingD1 = {
    prepare: (sql: string) => wrap(sql, db.prepare(sql)),
    batch: async <T>(statements: D1PreparedStatement[]) => {
      batches += 1;
      for (const s of statements) countWrite(sqlOf.get(s) ?? "");
      const unwrapped = statements.map((s) => inner.get(s) ?? s);
      if (inTransaction) return db.batch<T>(unwrapped);
      inTransaction = true;
      try {
        await db.prepare("begin").run();
        try {
          const out = await db.batch<T>(unwrapped);
          await db.prepare("commit").run();
          return out;
        } catch (error) {
          await db.prepare("rollback").run();
          throw error;
        }
      } finally {
        inTransaction = false;
      }
    },
    batchCalls: () => batches,
    runCalls: () => runs,
    writeCalls: () => writes,
  };
  rawDbs.set(counting, db);
  return counting;
}

/** 소유 쿠키 서명 열쇠다. 호출 동안만 `process.env.OWNER_SECRET` 에 둔다. */
const SUPPORT_OWNER_SECRET = "crossfate-test-support-owner-secret";
const BIRTH_DATE = "1990-05-17";
const INVITER_ID = "support-inviter";
const GENDERLESS_ID = "support-base";

interface WriterContext {
  raw: D1Database;
  cookieJar: Map<string, string>;
}
type WriterOutcome = { status: number; resultId: string | null };

function birthForm(extra: Record<string, string> = {}): FormData {
  const form = new FormData();
  form.set("locale", "ko");
  form.set("date", BIRTH_DATE);
  form.set("unknownTime", "on");
  for (const [name, value] of Object.entries(extra)) form.set(name, value);
  return form;
}

/** 성별 없는 결과 입력이다. 결과 만들기 폼과 같은 해석을 거친다. */
function genderlessInput() {
  const parsed = parseBirthFields({ date: BIRTH_DATE, time: "", unknownTime: true, calendar: "solar", locale: "ko" });
  if (!parsed.ok) throw new Error(`생년월일을 읽지 못했습니다: ${parsed.error}`);
  return parsed.input;
}

/** 준비용 결과 행을 결과 저장을 거치지 않고 넣는다. 표지 표에는 닿지 않는다. */
async function insertSupportReading(raw: D1Database, id: string): Promise<void> {
  await raw
    .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
    .bind(id, null, JSON.stringify(genderlessInput()), new Date().toISOString())
    .run();
}

async function deleteSupportReading(raw: D1Database, id: string): Promise<void> {
  await raw.prepare("delete from readings where id = ?").bind(id).run();
}

/**
 * 호출부마다 준비·호출·정리를 한다. 준비한 행은 정리에서 지우므로 결과 표는 호출부가 만든 결과 하나만 는다.
 * 모듈은 대체를 건 뒤에 읽어야 해서 모두 동적으로 import 한다.
 */
const WRITER_ADAPTERS: Record<string, (context: WriterContext) => Promise<WriterOutcome>> = {
  "apps/web/lib/birth-submit.ts#submitReading": async () => {
    const { submitReading } = await import("@/lib/birth-submit");
    const result = await submitReading(birthForm());
    return result.ok ? { status: 200, resultId: result.id } : { status: 400, resultId: null };
  },

  // 궁합 행이 초대한 사람 결과를 외래 키로 가리켜서 그 결과 행을 먼저 넣는다(0001_init.sql).
  "apps/web/lib/birth-submit.ts#submitMatch": async ({ raw }) => {
    await insertSupportReading(raw, INVITER_ID);
    const { submitMatch } = await import("@/lib/birth-submit");
    const result = await submitMatch(birthForm({ inviterId: INVITER_ID }));
    if (!result.ok) {
      await deleteSupportReading(raw, INVITER_ID);
      return { status: 400, resultId: null };
    }
    // 궁합 주소에는 상대 결과 아이디가 없어서 궁합 행의 상대 칸을 읽는다.
    const match = await raw.prepare("select reading_b from matches where id = ?").bind(result.id).first<{ reading_b: string }>();
    await raw.prepare("delete from matches where id = ?").bind(result.id).run();
    await deleteSupportReading(raw, INVITER_ID);
    return { status: 200, resultId: match?.reading_b ?? null };
  },

  // 성별 없는 결과와 그 소유 쿠키를 준비한다. 성공하면 서버 액션이 새 결과 주소로 redirect 를 던진다.
  "apps/web/app/actions.ts#pickGender": async ({ raw, cookieJar }) => {
    await insertSupportReading(raw, GENDERLESS_ID);
    const { ownerCookieHeader } = await import("@/lib/ownership");
    for (const part of (await ownerCookieHeader([GENDERLESS_ID])).split("; ")) {
      const at = part.indexOf("=");
      if (at > 0) cookieJar.set(part.slice(0, at), part.slice(at + 1));
    }
    const { pickGender } = await import("@/app/actions");
    const form = new FormData();
    form.set("readingId", GENDERLESS_ID);
    form.set("gender", "female");
    form.set("locale", "ko");
    try {
      await pickGender({}, form);
      return { status: 400, resultId: null };
    } catch (error) {
      const url = (error as { redirectUrl?: string }).redirectUrl;
      if (url === undefined) throw error;
      return { status: 200, resultId: /\/result\/([^/?#]+)/.exec(url)?.[1] ?? null };
    } finally {
      await deleteSupportReading(raw, GENDERLESS_ID);
    }
  },

  "apps/web/server/groups/result-creator.ts#getResultCreator": async () => {
    const { getResultCreator } = await import("@/server/groups/result-creator");
    const { resultId } = await getResultCreator().create(genderlessInput(), "ko");
    return { status: 200, resultId };
  },
};

