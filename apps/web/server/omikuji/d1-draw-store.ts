/**
 * D1 발급 기록 저장소다 (ADR-0035 2.3·6절). 넣기 한 문장과 다시 읽기 SQL 은 여기에만 둔다.
 *
 * 발급은 문장 둘이다. 그날 행이 3개 미만일 때만 다음 회차로 넣고(그날 행이 없으면 집계가 한 줄 0 이라 회차 1)
 * 같은 요청 키나 같은 회차와 겹치면 `on conflict do nothing` 으로 넣지 않는다. 그다음 요청 키로 다시 읽어
 * 행의 `draw_id` 가 이번에 만든 것이면 새 발급이고 다르면 앞 발급이며 행이 없으면 소진이다.
 * 자리표시는 익명 `?` 다. 로컬 Node 22.19 의 `node:sqlite` 는 `?1` 꼴을 묶지 못한다.
 */

import type { D1Database } from "@/lib/db/d1";
import type { DateKey } from "@/server/fortune-calendar/kst-period";

import type { OmikujiSlipGrade } from "@/content/omikuji/slips.ko";

import {
  SHARE_ID_MAX_ATTEMPTS,
  ShareIdConflictError,
  type DrawRecord,
  type DrawStore,
  type SlipRecord,
} from "./draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex, type OmikujiGrade } from "./grades";
import { SHARE_ID_PATTERN, newShareId } from "./share-id";
import type { DrawKey } from "./visit";

interface DrawRow {
  draw_id: string;
  request_key: string;
  draw_token: string;
  kst_day: DateKey;
  draw_index: OmikujiDrawIndex;
  grade: OmikujiGrade;
  verse_no: number;
  issued_at: string;
}

const SELECT_COLUMNS = "draw_id, request_key, draw_token, kst_day, draw_index, grade, verse_no, issued_at";

const INSERT_DRAW = `insert into omikuji_draws (${SELECT_COLUMNS})
  select ?, ?, ?, ?, count(*) + 1, ?, ?, ?
  from omikuji_draws where draw_token = ? and kst_day = ?
  having count(*) < ${OMIKUJI_DAILY_LIMIT}
  on conflict do nothing`;

const JOINED_COLUMNS = SELECT_COLUMNS.split(", ")
  .map((column) => `d.${column}`)
  .join(", ");

// 대상 없는 on conflict do nothing 은 draw_id 와 share_id 어느 유일 제약에 걸려도 넣지 않고 넘어간다.
// 어느 쪽에 걸렸는지는 오류 글이 아니라 insert 뒤 draw_id 로 다시 읽어 가린다.
const INSERT_SHARE = `insert into omikuji_draw_shares (draw_id, share_id, created_at)
  values (?, ?, ?)
  on conflict do nothing`;

interface SlipRow {
  draw_id: string;
  request_key: string;
  draw_token: string;
  kst_day: DateKey;
  draw_index: OmikujiDrawIndex;
  grade: OmikujiSlipGrade;
  stick_no: number;
  poem_no: number;
  art_no: number;
  item_lines: string;
  issued_at: string;
  copy_edition: 1 | 2;
  extra_item_lines: string | null;
}

// draw-store.ts 와 이 파일은 서로 import 한다. 모듈을 읽는 순간 OMIKUJI_SLIP_COLUMNS 를 쓰면 순서에 따라 TDZ 로 던지므로 글로 적어 둔다.
// 시험(d1-draw-store.test.ts)이 OMIKUJI_SLIP_COLUMNS 와 같은지 본다.
export const SLIP_COLUMNS =
  "draw_id, request_key, draw_token, kst_day, draw_index, grade, stick_no, poem_no, art_no, item_lines, issued_at, copy_edition, extra_item_lines";

// 회차는 그날 옛 표 행 수 + 쪽지 표 행 수 + 1 이다(ADR-0069 2.3). 합이 한도 이상이면 having 이 한 줄도 내지 않아 넣지 않는다.
// 같은 요청 키나 같은 회차와 겹치면 대상 없는 on conflict do nothing 으로 넘어가고 요청 키로 다시 읽어 가린다.
const LEGACY_COUNT = "(select count(*) from omikuji_draws where draw_token = ? and kst_day = ?)";
// 끝의 두 칸은 문구 판과 더한 항목 줄이다. 1판이면 1 과 null, 2판이면 2 와 JSON 배열을 묶는다(이관 0014 의 check).
const INSERT_SLIP = `insert into omikuji_slips (${SLIP_COLUMNS})
  select ?, ?, ?, ?, ${LEGACY_COUNT} + count(*) + 1, ?, ?, ?, ?, ?, ?, ?, ?
  from omikuji_slips where draw_token = ? and kst_day = ?
  having ${LEGACY_COUNT} + count(*) < ${OMIKUJI_DAILY_LIMIT}
  on conflict do nothing`;

/** 같은 회차를 동시에 잡아 넣지 못했을 때 다시 해 보는 최대 횟수(처음 한 번 포함) */
const ISSUE_SLIP_ATTEMPTS = 3;

function toSlip(row: SlipRow): SlipRecord {
  return {
    drawId: row.draw_id,
    requestKey: row.request_key,
    drawToken: row.draw_token,
    kstDay: row.kst_day,
    drawIndex: row.draw_index,
    grade: row.grade,
    stickNo: row.stick_no,
    poemNo: row.poem_no,
    artNo: row.art_no,
    itemLines: JSON.parse(row.item_lines) as number[],
    issuedAt: row.issued_at,
    ...(row.copy_edition === 2 && { copyEdition: 2, extraItemLines: JSON.parse(row.extra_item_lines ?? "[]") as number[] }),
  };
}

function toRecord(row: DrawRow): DrawRecord {
  return {
    drawId: row.draw_id,
    requestKey: row.request_key,
    token: row.draw_token,
    kstDay: row.kst_day,
    drawIndex: row.draw_index,
    grade: row.grade,
    verseNo: row.verse_no,
    issuedAt: new Date(row.issued_at),
  };
}

export function createD1DrawStore(db: D1Database): DrawStore {
  const readSlipByRequestKey = async (token: string, requestKey: string) => {
    const row = await db
      .prepare(`select ${SLIP_COLUMNS} from omikuji_slips where draw_token = ? and request_key = ?`)
      .bind(token, requestKey)
      .first<SlipRow>();
    return row === null ? null : toSlip(row);
  };
  const countAll = async (token: string, kstDay: DateKey) => {
    const row = await db
      .prepare(
        "select (select count(*) from omikuji_draws where draw_token = ? and kst_day = ?) + (select count(*) from omikuji_slips where draw_token = ? and kst_day = ?) as n",
      )
      .bind(token, kstDay, token, kstDay)
      .first<{ n: number }>();
    return row?.n ?? 0;
  };

  return {
    async issueSlip(input) {
      const { outcome } = input;
      for (let attempt = 0; attempt < ISSUE_SLIP_ATTEMPTS; attempt++) {
        await db
          .prepare(INSERT_SLIP)
          .bind(
            crypto.randomUUID(),
            input.requestKey,
            input.drawToken,
            input.kstDay,
            input.drawToken,
            input.kstDay,
            outcome.grade,
            outcome.stickNo,
            outcome.poemNo,
            outcome.artNo,
            JSON.stringify(outcome.itemLines),
            input.issuedAt,
            "copyEdition" in outcome ? 2 : 1,
            "copyEdition" in outcome ? JSON.stringify(outcome.extraItemLines) : null,
            input.drawToken,
            input.kstDay,
            input.drawToken,
            input.kstDay,
          )
          .run();
        const stored = await readSlipByRequestKey(input.drawToken, input.requestKey);
        if (stored !== null) return stored;
        // 행이 없으면 한도에 닿았거나 다른 요청이 같은 회차를 먼저 넣은 것이다. 한도면 멈추고 아니면 다음 회차로 다시 넣는다.
        if ((await countAll(input.drawToken, input.kstDay)) >= OMIKUJI_DAILY_LIMIT) return { status: "exhausted" };
      }
      return { status: "exhausted" };
    },
    async findSlipByDay(token, kstDay, drawIndex) {
      const row = await db
        .prepare(`select ${SLIP_COLUMNS} from omikuji_slips where draw_token = ? and kst_day = ? and draw_index = ?`)
        .bind(token, kstDay, drawIndex)
        .first<SlipRow>();
      return row === null ? null : toSlip(row);
    },
    async findSlipByRequestKey(token, requestKey) {
      return readSlipByRequestKey(token, requestKey);
    },
    async findDrawByRequestKey(token, requestKey) {
      const row = await db
        .prepare(`select ${SELECT_COLUMNS} from omikuji_draws where draw_token = ? and request_key = ?`)
        .bind(token, requestKey)
        .first<DrawRow>();
      return row === null ? null : toRecord(row);
    },
    async issueDraw(input) {
      await db
        .prepare(INSERT_DRAW)
        .bind(
          input.drawId,
          input.requestKey,
          input.token,
          input.kstDay,
          input.grade,
          input.verseNo,
          input.issuedAt.toISOString(),
          input.token,
          input.kstDay,
        )
        .run();
      const row = await db
        .prepare(`select ${SELECT_COLUMNS} from omikuji_draws where draw_token = ? and request_key = ?`)
        .bind(input.token, input.requestKey)
        .first<DrawRow>();
      if (row === null) return { kind: "exhausted" };
      return { kind: "issued", record: toRecord(row), fresh: row.draw_id === input.drawId };
    },

    async findDraw(token, kstDay, drawIndex) {
      const row = await db
        .prepare(
          `select ${SELECT_COLUMNS} from omikuji_draws where draw_token = ? and kst_day = ? and draw_index = ?`,
        )
        .bind(token, kstDay, drawIndex)
        .first<DrawRow>();
      return row === null ? null : toRecord(row);
    },

    async countDraws(token, kstDay) {
      return countAll(token, kstDay);
    },

    async listTokenDraws(token) {
      const res = await db
        .prepare(
          "select kst_day, draw_index from omikuji_draws where draw_token = ? union all select kst_day, draw_index from omikuji_slips where draw_token = ?",
        )
        .bind(token, token)
        .run<Pick<DrawRow, "kst_day" | "draw_index">>();
      return res.results.map((row): DrawKey => ({ kstDay: row.kst_day, drawIndex: row.draw_index }));
    },

    async ensureShareId(drawId, newId = newShareId) {
      const readShareId = async () =>
        (
          await db
            .prepare("select share_id from omikuji_draw_shares where draw_id = ?")
            .bind(drawId)
            .first<{ share_id: string }>()
        )?.share_id ?? null;
      // 이미 붙인 뽑기는 쓰기 없이 그 값을 낸다(파일·메모리 저장소와 같은 의미)
      const existing = await readShareId();
      if (existing !== null) return existing;
      for (let attempt = 0; attempt < SHARE_ID_MAX_ATTEMPTS; attempt++) {
        await db.prepare(INSERT_SHARE).bind(drawId, newId(), new Date().toISOString()).run();
        // 방금 넣은 행이거나 동시에 다른 렌더가 먼저 넣은 행이면 값이 있다. 없으면 share_id 가 겹쳐 넣지 못한 것이다.
        const stored = await readShareId();
        if (stored !== null) return stored;
      }
      throw new ShareIdConflictError();
    },

    async findByShareId(shareId) {
      if (!SHARE_ID_PATTERN.test(shareId)) return null;
      const slip = await db
        .prepare(
          `select ${SLIP_COLUMNS.split(", ").map((column) => `d.${column}`).join(", ")} from omikuji_draw_shares s join omikuji_slips d on d.draw_id = s.draw_id where s.share_id = ?`,
        )
        .bind(shareId)
        .first<SlipRow>();
      if (slip !== null) return toSlip(slip);
      const row = await db
        .prepare(
          `select ${JOINED_COLUMNS} from omikuji_draw_shares s join omikuji_draws d on d.draw_id = s.draw_id where s.share_id = ?`,
        )
        .bind(shareId)
        .first<DrawRow>();
      return row === null ? null : toRecord(row);
    },

    async listShareRows() {
      const res = await db
        .prepare("select draw_id, share_id, created_at from omikuji_draw_shares order by rowid")
        .run<{ draw_id: string; share_id: string; created_at: string }>();
      return res.results.map((row) => ({
        drawId: row.draw_id,
        shareId: row.share_id,
        createdAt: new Date(row.created_at),
      }));
    },

    async purgeIssuedBefore(cutoff) {
      // issued_at 은 늘 toISOString() 의 같은 길이 UTC 글이라 글자 비교가 시각 비교와 같다.
      // 함수로 감싸지 않아야 omikuji_draws_issued_idx 를 타 발급마다 표 전체를 훑지 않는다.
      // 공유 행을 먼저 지워야 지울 뽑기를 찾을 수 있다. 한 batch 라 둘 중 하나만 지워지지 않는다.
      // 쪽지 표의 issued_at 도 같은 꼴의 ISO 글이다(handle-draw 가 toISOString() 으로 넣는다).
      const cutoffText = cutoff.toISOString();
      const [, , draws, slips] = await db.batch([
        db
          .prepare("delete from omikuji_draw_shares where draw_id in (select draw_id from omikuji_draws where issued_at < ?)")
          .bind(cutoffText),
        db
          .prepare("delete from omikuji_draw_shares where draw_id in (select draw_id from omikuji_slips where issued_at < ?)")
          .bind(cutoffText),
        db.prepare("delete from omikuji_draws where issued_at < ?").bind(cutoffText),
        db.prepare("delete from omikuji_slips where issued_at < ?").bind(cutoffText),
      ]);
      return (draws?.meta.changes ?? 0) + (slips?.meta.changes ?? 0);
    },

    async listDrawRows() {
      const res = await db
        .prepare(`select ${SELECT_COLUMNS} from omikuji_draws order by rowid`)
        .run<DrawRow>();
      return res.results.map(toRecord);
    },
  };
}
