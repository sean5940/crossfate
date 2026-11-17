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

import type { DrawRecord, DrawStore } from "./draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex, type OmikujiGrade } from "./grades";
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
  return {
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
      const row = await db
        .prepare("select count(*) as n from omikuji_draws where draw_token = ? and kst_day = ?")
        .bind(token, kstDay)
        .first<{ n: number }>();
      return row?.n ?? 0;
    },

    async listTokenDraws(token) {
      const res = await db
        .prepare("select kst_day, draw_index from omikuji_draws where draw_token = ?")
        .bind(token)
        .run<Pick<DrawRow, "kst_day" | "draw_index">>();
      return res.results.map((row): DrawKey => ({ kstDay: row.kst_day, drawIndex: row.draw_index }));
    },

    async purgeIssuedBefore(cutoff) {
      // issued_at 은 늘 toISOString() 의 같은 길이 UTC 글이라 글자 비교가 시각 비교와 같다.
      // 함수로 감싸지 않아야 omikuji_draws_issued_idx 를 타 발급마다 표 전체를 훑지 않는다.
      const res = await db
        .prepare("delete from omikuji_draws where issued_at < ?")
        .bind(cutoff.toISOString())
        .run();
      return res.meta.changes;
    },

    async listDrawRows() {
      const res = await db
        .prepare(`select ${SELECT_COLUMNS} from omikuji_draws order by rowid`)
        .run<DrawRow>();
      return res.results.map(toRecord);
    },
  };
}
