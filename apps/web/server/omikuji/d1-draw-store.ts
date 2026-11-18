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

// share_id 칸 유일 제약에 걸린 오류만 가린다. draw_id 는 on conflict do nothing 이 먼저 받는다.
const INSERT_SHARE = `insert into omikuji_draw_shares (draw_id, share_id, created_at)
  values (?, ?, ?)
  on conflict (draw_id) do nothing`;

function isShareIdCollision(error: unknown): boolean {
  const text = String(error);
  return text.includes("UNIQUE constraint failed") && text.includes("omikuji_draw_shares.share_id");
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
      // 처음 한 번 + 겹쳤을 때 두 번까지 다시
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          await db.prepare(INSERT_SHARE).bind(drawId, newId(), new Date().toISOString()).run();
        } catch (error) {
          // 다른 뽑기가 이미 쓴 공유 ID 와 겹친 우연만 다시 한다. 다른 오류는 그대로 던진다.
          if (!isShareIdCollision(error)) throw error;
          continue;
        }
        // 동시에 다른 렌더가 먼저 넣었으면 on conflict 로 넘어가고 그 값을 읽는다
        const stored = await readShareId();
        if (stored !== null) return stored;
      }
      throw new Error("공유 ID 가 세 번 모두 다른 뽑기와 겹쳤습니다");
    },

    async findByShareId(shareId) {
      if (!SHARE_ID_PATTERN.test(shareId)) return null;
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
      const cutoffText = cutoff.toISOString();
      const [, draws] = await db.batch([
        db
          .prepare("delete from omikuji_draw_shares where draw_id in (select draw_id from omikuji_draws where issued_at < ?)")
          .bind(cutoffText),
        db.prepare("delete from omikuji_draws where issued_at < ?").bind(cutoffText),
      ]);
      return draws?.meta.changes ?? 0;
    },

    async listDrawRows() {
      const res = await db
        .prepare(`select ${SELECT_COLUMNS} from omikuji_draws order by rowid`)
        .run<DrawRow>();
      return res.results.map(toRecord);
    },
  };
}
