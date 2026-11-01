<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-01
last-reviewed: 2026-11-01
status: approved
epic-key: result-expectation-gap
task-id: TASK-2
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/tasks/TASK-2.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 반응 저장소 세 구현과 창작자 판정과 `POST /api/result-reactions` 를 짓고 결과를 지우는 모든 길이 그 결과의 반응을 같은 묶음에서 지우게 한다

## 판정 요약

- 만드는 것: 반응 저장소 세 구현(D1·파일·메모리)과 `getReactionStore` 를 채웁니다. `ownership.ts` 의 서명 검증을 Cookie 헤더 문자열에서도 쓰게 나눠 `CreatorCheck`·`creatorCookieHeader`·`readRequestCookieHeader` 를 채웁니다. `handleReactionRequest`·`parseReactionRequest`·`httpStatusOfReaction` 과 `POST /api/result-reactions` 를 채웁니다. 결과를 지우는 두 길(`deleteReading`과 보관 기간 지우기 `purgeExpired`)을 D1·파일 양쪽에서 반응 지우기와 한 묶음으로 만듭니다.
- 지금 판정할 것:
  - 파일 저장소는 반응을 `store.json` 의 `reactions` 칸에 둡니다(1절 A1). 인수 TC-018 이 `fileStore()` 로 만든 결과를 `createFileReactionStore(DATA_DIR)` 의 반응과 한 묶음으로 지우기 때문입니다. `lib/db/file.ts` 의 `load()` 는 모르는 칸을 버립니다. 이 칸을 통과시키지 않으면 결과 저장 한 번에 반응이 모두 사라집니다. 그래서 task 범위에 없던 `file.ts` 의 `load`·`save` 에 폴더 인자를 더하고 export 합니다. 기존 동작은 바꾸지 않습니다.
  - 인수 테스트는 `deleteResult` 대신 기존 이름 `deleteReading(id): Promise<boolean>` 을 부릅니다(`reaction-delete.test.ts` 머리 주석). 이름과 반환형을 그대로 둡니다.
  - 이관 파일 이름이 `0008_result_reactions.sql` 입니다(TASK-0a 3절은 0006 으로 적었습니다). 이미 main 에 있어 이 task 는 이관을 건드리지 않습니다.
  - 창작자 판정이나 결과 읽기에서 throw 가 나면 `store_failed`(500)로 묶습니다(1절 A5). ADR-0017 은 저장소 throw 만 말하므로 가정입니다.
- 남은 위험: 운영자가 SQL 로 결과를 직접 지우는 절차는 이 저장소에서 찾지 못했습니다(`delete from readings` 는 `d1.ts` 두 곳뿐). 그런 수동 절차가 있으면 PR 본문에 남은 길로 적습니다. 파일 저장소는 통째 덮어쓰기라 동시 요청에 약합니다(로컬 개발 전용이라 반응·지우기만 `exclusive` 로 직렬화). 소유 쿠키 SameSite 는 `lax` 로 확인했으므로 blocked 사유가 아닙니다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 (파일 저장 자리). `createFileReactionStore(dir)` 는 `lib/db/file.ts` 가 쓰는 `<dir>/store.json` 의 `reactions` 칸(`{resultId,itemKey,value,reactedAt(ISO)}` 배열)을 읽고 씁니다. AGENTS.md 는 `node:fs` 예외를 `lib/db/file.ts` 하나로 정했으므로 새 파일은 `node:fs` 를 직접 쓰지 않고 `file.ts` 가 내보내는 `loadFileDb(dir)`·`saveFileDb(db,dir)`·`exclusive` 를 씁니다. 반응이 없던 옛 파일은 `reactions ?? []` 로 읽습니다. `dir` 기본값은 `DATA_DIR` 이고 `saveFileDb` 는 `mkdir` 을 하므로 빈 임시 폴더에서도 됩니다.
- A2 (판정과 쓰기 사이 await 없음). 반응 저장·지우기는 `exclusive(async () => { const db = await loadFileDb(dir); …동기 변경…; await saveFileDb(db,dir) })` 꼴입니다. 덮어쓰기 여부와 `removed` 판정이 변경과 같은 동기 구간에 있습니다. 파일 `deleteReading`·`purgeExpired` 도 `exclusive` 로 감싸 반응 저장과 서로 끼지 않게 합니다. 외부 동작은 그대로입니다.
- A3 (시각). D1·파일 모두 `reactedAt` 을 `now.toISOString()`(UTC `Z`)로 씁니다. 이 task 의 SQL 은 시각을 비교하지 않습니다. `julianday` 는 `listReactionRows` 정렬(`order by julianday(reacted_at)`)에만 씁니다. 기간 비교는 ADR-0018(TASK-6)입니다.
- A4 (`getReactionStore`). `d1Binding()`(`lib/db/index.ts`)이 있으면 `createD1ReactionStore(db)` 입니다. 없으면 `createFileReactionStore(DATA_DIR)` 입니다. `store()` 와 같은 기준이고 `store()` 처럼 한 번 만들어 캐시합니다. 인수 테스트는 이 모듈을 `vi.mock` 으로 `getReactionStore` 만 바꿉니다. 그러므로 `handleReactionRequest` 는 요청 시점에 `getReactionStore()` 를 불러야 합니다(모듈 로드 때 부르지 않습니다).
- A5 (요청 검사). `parseReactionRequest` 는 아래를 모두 만족할 때만 값을 냅니다. 객체일 것. `resultId` 는 비지 않은 문자열 64자 이하일 것(가정: 실제 id 는 짧은 base64url). `itemKey` 는 `ITEM_KEY_PATTERN` 에 맞고 128자 이하일 것. `op` 는 `save`(이때 `value` 는 `yes`|`no`) 또는 `clear` 일 것. 아니면 null 입니다. 잘못된 JSON 도 `invalid_input` 입니다. `content-type` 은 `;` 앞 미디어 타입을 소문자로 비교해 `application/json` 이 아니면 `unsupported_media_type` 이고 본문을 읽지 않습니다. 창작자 판정이나 결과 읽기의 throw 는 `store_failed` 입니다.
- A6 (SameSite). `apps/web/lib/ownership.ts` 의 `grantOwnership` 쿠키 속성이 `httpOnly: true` `secure: true` `sameSite: "lax"` 임을 확인했습니다. `None` 이 아니므로 blocked 사유가 없습니다. 쿠키 이름·속성과 `isOwner`·`grantOwnership` 동작은 바꾸지 않습니다.
- A7 (검증 함수 공유). `ownership.ts` 안 비공개 `verifyToken(id,token)` 을 `isOwner` 와 새 export `isOwnerInCookieHeader(id,header)` 가 함께 씁니다. 헤더 파싱은 `;` 로 나눠 `own_<id>` 이름이 정확히 같은 항목의 값을 봅니다(같은 이름이 여럿이면 하나라도 맞으면 참). `ownerCookieHeader(ids)` 는 같은 `sign` 으로 `own_<id>=<서명>` 을 `; ` 로 이어 붙이고 열쇠가 없으면 빈 문자열입니다. `creatorCookieHeader` 가 이를 부릅니다.
- A8 (인수 테스트는 못 고칩니다). 구현이 맞출 기대는 아래 표입니다.

| 인수 테스트 | 기대하는 API와 꼴 |
|---|---|
| TC-012 `reaction-store.test.ts` | `createMemoryReactionStore()`·`createD1ReactionStore(sqliteD1())`·`createFileReactionStore(빈 임시 dir)` 가 같은 관측을 냅니다. 같은 키에 `saveReaction` 두 번(yes→no 시각 T1→T2) 뒤 `listReactionRows()` 1건 `{resultId,itemKey,value:'no',reactedAt:Date(T2)}`. `listReactions` 는 `{키:'no'}`. `clearReaction` 은 첫 번째 `{removed:true}` 둘째 `{removed:false}`. 지운 뒤 행 0. D1 표 칸 이름이 `RESULT_REACTION_COLUMNS` 와 같고 기본 키 `(result_id,item_key)`·색인 `result_reactions_reacted_idx`·`value='maybe'` 삽입 제약 오류는 이관 0008 이 이미 만족합니다 |
| TC-018 `reaction-delete.test.ts` | `d1Store(db).deleteReading(x)` 와 `fileStore().deleteReading(x)` 가 X 의 반응만 지웁니다. 파일 쪽은 cwd 를 임시 폴더로 바꾸고 `vi.resetModules` 뒤 동적 import 한 `DATA_DIR` 을 `createFileReactionStore` 에 넘깁니다(같은 `store.json`). 지운 뒤 `listReactions(X)` `{}`·X 행 0·Y 행 1(값과 시각 그대로)·D1 `select count(*) … where result_id=?` 가 X 0 Y 1·두 구현 정렬 뒤 같음 |
| TC-013 `reaction-api.test.ts` | `handleReactionRequest(request,{store,clock,creators:getCreatorCheck(),readings})` 가 창작자 Cookie 헤더(`own_<id>=HMAC` 열쇠는 `process.env.OWNER_SECRET`)의 `save` 요청에 `{status:'saved'…}` 를 냅니다. 저장 행 키가 `pickReactionItems` 의 `itemKey` 와 같고 한 결과 안에 중복이 없습니다 |
| TC-027 `reaction-api.test.ts` | `POST(request)`(deps 없음)가 쿠키 없음·다른 결과 쿠키·서명 한 글자 변조 세 문맥의 save·clear 모두 HTTP 403 과 본문 정확히 `{"status":"error","code":"forbidden"}` 를 냅니다. `saveReaction`·`clearReaction` 호출 0회이고 스냅샷이 불변입니다. 창작자 문맥은 같은 요청이 200 `saved`·`cleared` 입니다 |

  인수 파일이 쓰는 지원 모듈(`support/store-swap.ts`·`browser-context.ts`·`reading-fixture.ts`)과 `vi.mock("@/node_modules/server-only/index.js")` 는 QA 소유입니다. 구현은 모듈 대체 지점의 이름과 위치(`request-cookie.ts` 의 `readRequestCookieHeader`, `result-reading-source.ts` 의 `getResultReadingSource`, `reaction-store.ts` 의 `getReactionStore`)를 유지합니다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/reactions/reaction-store.ts` | 수정 | 스텁 `getReactionStore` 를 `d1Binding()` 기준 구현으로 교체합니다. 타입과 `RESULT_REACTION_COLUMNS` 는 그대로 | read |
| `apps/web/server/reactions/d1-reaction-store.ts` | 수정 | ADR-0017 2절 SQL(upsert·delete·select)을 이 파일에만 둡니다 | read |
| `apps/web/server/reactions/file-reaction-store.ts` | 수정 | `file.ts` 도우미 위에서 `reactions` 칸을 읽고 씁니다 | read |
| `apps/web/server/reactions/memory-reaction-store.ts` | 수정 | `Map` 기반으로 `snapshot`·`failNext` 를 구현합니다 | read |
| `apps/web/server/reactions/handle-reaction.ts` | 수정 | 처리 순서 1~4와 `parseReactionRequest`·`httpStatusOfReaction`·기본 deps | read |
| `apps/web/app/api/result-reactions/route.ts` | 수정(확인) | 스텁이 이미 `handleReactionRequest` 와 `httpStatusOfReaction` 을 부릅니다. 바꿀 것이 없으면 그대로 두고 단위 시험만 더합니다 | read |
| `apps/web/server/result-view/creator-check.ts` | 수정 | `getCreatorCheck`·`creatorCookieHeader` 몸체 | read |
| `apps/web/server/result-view/request-cookie.ts` | 수정 | `next/headers` 의 `headers()` 에서 `cookie` 를 읽습니다 | read |
| `apps/web/lib/ownership.ts` | 수정 | 서명 검증을 헤더 문자열에서도 쓰는 export 둘(`isOwnerInCookieHeader`·`ownerCookieHeader`)을 더합니다. 기존 함수 동작과 쿠키 속성은 불변 | read |
| `apps/web/lib/db/file.ts` | 수정 | `Database` 에 `reactions` 칸. `load`/`save` 가 칸을 통과시키고 폴더 인자를 받아 export 됩니다. `deleteReading`·`purgeExpired` 가 반응도 뺍니다 | read |
| `apps/web/lib/db/d1.ts` | 수정 | `deleteReading`·`purgeExpired` 의 `db.batch` 에 반응 지우기를 더합니다 | read |
| `apps/web/lib/__tests__/db.test.ts` | 수정 | 기존 `deleteReading` 기대값을 유지하고 반응 지우기와 보관 기간 지우기 시험을 더합니다 | read |
| `apps/web/server/reactions/__tests__/reaction-stores.test.ts` | 신규 | V2 (1)~(3): 세 구현 공통 기대값과 옛 파일 | read |
| `apps/web/server/reactions/__tests__/handle-reaction.test.ts` | 신규 | V3: 처리 순서와 저장소 호출 0회 | read |
| `apps/web/server/result-view/__tests__/creator-check.test.ts` | 신규 | 창작자 판정 4문맥과 `creatorCookieHeader` 값이 독립 계산과 같음 | read |

읽고 비교만 하는 파일(고치지 않음): `apps/web/lib/db/types.ts`(`Store` 시그니처 불변)·`apps/web/lib/db/retention.ts`와 `apps/web/worker.ts`(`purgeExpired` 가 `d1Store` 를 거치므로 D1 수정으로 닿음)·`apps/web/lib/store.ts`와 `apps/web/app/actions.ts`(`deleteReading` 호출처)·`apps/web/lib/__tests__/sqliteD1.ts`(이관 0008 을 적용하는 시험 D1)·`apps/web/migrations/0008_result_reactions.sql`·`apps/web/server/result-view/result-reading-source.ts`와 `reaction-items.ts`(TASK-1 산출).

**손대지 말 것**: `Store` 인터페이스 시그니처. `isOwner`·`grantOwnership`·`revokeOwnership` 동작과 쿠키 이름·속성. 이관 0001~0008. `retention.ts` 의 보관 기간 계산. `app/actions.ts` 의 결과 지우기 동작. 궁합 페이지의 `isOwner`. `test/acceptance` 와 `integration_test/acceptance` 전부.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 메모리·D1 반응 저장소 구현 | `memory-reaction-store.ts` `d1-reaction-store.ts` `server/reactions/__tests__/reaction-stores.test.ts`(D1·메모리: 덮어쓰기·지우기 멱등·`failNext`) | `corepack pnpm exec vitest run apps/web/server/reactions/__tests__/reaction-stores.test.ts` |
| 2 | 파일 반응 저장소와 `getReactionStore` | `lib/db/file.ts`(`reactions` 칸 통과와 도우미 export) `file-reaction-store.ts` `reaction-store.ts` `reaction-stores.test.ts`(파일 구현·옛 파일 `[]`·결과 저장 뒤 반응 보존 시험을 더함) | 위 시험 + `corepack pnpm exec vitest run integration_test/acceptance/result-expectation-gap/reaction-store.test.ts`(TC-012) + `apps/web/lib/__tests__/db.test.ts` 기존 시험 통과 |
| 3 | 결과 지우기와 보관 기간 지우기가 반응을 같은 묶음에서 지움 | `lib/db/d1.ts` `lib/db/file.ts` `lib/__tests__/db.test.ts` | `corepack pnpm exec vitest run apps/web/lib/__tests__/db.test.ts integration_test/acceptance/result-expectation-gap/reaction-delete.test.ts`(TC-018) |
| 4 | 창작자 판정과 요청 쿠키 읽기 | `lib/ownership.ts` `creator-check.ts` `request-cookie.ts` `server/result-view/__tests__/creator-check.test.ts` | `corepack pnpm exec vitest run apps/web/server/result-view/__tests__/creator-check.test.ts` |
| 5 | 반응 처리기와 `POST /api/result-reactions` | `handle-reaction.ts` `route.ts`(바뀔 때만) `server/reactions/__tests__/handle-reaction.test.ts` | 위 시험 + `corepack pnpm exec vitest run integration_test/acceptance/result-expectation-gap/reaction-api.test.ts`(TC-013·027). 마지막에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` |

batch 를 다섯으로 나눈 까닭은 한 batch 파일 5개 한도와 1 책임 1 commit 입니다. 순서는 의존 방향(저장소 → 지우기 → 판정 → 처리기)입니다.

batch 별 구현 메모(워커용):

1. 메모리는 `Map` 에 `resultId`와 `itemKey` 를 합친 키로 `ReactionRecord` 를 둡니다(삽입 순서 유지). `failNext(method,error?)` 는 다음 한 번만 그 메서드가 `error ?? new Error()` 를 던지게 하고 소진합니다. `snapshot()` 은 복사본(Date 복제)입니다. D1 저장은 `insert into result_reactions (result_id,item_key,value,reacted_at) values (?,?,?,?) on conflict (result_id,item_key) do update set value=excluded.value,reacted_at=excluded.reacted_at` 한 문장입니다. 지우기는 `delete … where result_id=? and item_key=?` 이고 `meta.changes > 0` 이 `removed` 입니다. `listReactions` 는 `select item_key,value … where result_id=?` 입니다. `listReactionRows` 는 전체 행을 `new Date(reacted_at)` 로 돌려줍니다. 이 파일 밖에서는 표 이름 문자열을 쓰지 않습니다(주석 포함 V4).
2. `file.ts` 는 `Database.reactions: StoredReaction[]` 를 두고 `load(dir=DATA_DIR)` 가 `parsed.reactions ?? []` 로 읽습니다. `save(db,dir=DATA_DIR)` 로 바꾸고 빈 DB 반환 자리에 `reactions: []` 를 넣습니다. `exclusive`·`load`·`save` 를 `loadFileDb`·`saveFileDb`·`exclusive` 이름으로 export 합니다. `getReactionStore` 는 모듈 변수에 캐시합니다.
3. D1 `deleteReading` 은 `db.batch([반응 지우기, 궁합 지우기, 결과 지우기])` 순서입니다. 반환은 인덱스 2(결과 지우기)의 `meta.changes` 로 옮깁니다. `purgeExpired` 는 반응 지우기(`delete from result_reactions where result_id in (select id from readings where created_at < ?)`)를 **결과 지우기보다 앞**에 둡니다. 반환 인덱스를 한 칸씩 밉니다. 파일은 두 메서드 모두 같은 `load`→`save` 안에서 `db.reactions` 를 거릅니다. 파일 `deleteReading` 이 `!db.readings[id]` 로 일찍 false 를 내는 분기는 그대로 둡니다(기존 "없는 id → false" 유지).
4. `creator-check.ts` 는 `ownership.ts` 의 새 export 를 부르는 얇은 모듈입니다. `request-cookie.ts` 는 `(await headers()).get("cookie")` 입니다.
5. 처리기는 A5 순서입니다. 성공 응답은 `{status:'saved',itemKey,value,reactedAt:record.reactedAt.toISOString()}` 와 `{status:'cleared',itemKey}` 입니다. 실패 응답은 `{status:'error',code}` 만 담습니다. `httpStatusOfReaction` 은 saved·cleared 200 / invalid_input·unknown_item 400 / forbidden 403 / not_found 404 / unsupported_media_type 415 / store_failed 500 입니다. 기본 deps 는 호출 시점에 `deps ?? {store:getReactionStore(),clock:systemClock,creators:getCreatorCheck(),readings:getResultReadingSource()}` 로 만듭니다. `unknown_item` 은 `readings.reading(resultId,'ko')` 의 `personality.features` 를 `pickReactionItems` 에 넣은 키 목록으로 판정합니다.

새 시험 `creator-check.test.ts`·`handle-reaction.test.ts` 는 `server-only` 를 가져오는 모듈을 값으로 import 하므로 인수 테스트와 같이 `vi.mock("@/node_modules/server-only/index.js",()=>({}))` 를 머리에 둡니다(루트에 `server-only` 패키지가 없습니다).

## 4. 검증 매핑

검증 명령은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/result-expectation-gap` 한 줄입니다. batch 확인용으로 3절의 batch 별 vitest 한 줄을 씁니다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `reaction-store.test.ts`(TC-012): 메모리·D1·파일 세 구현의 덮어쓰기와 지우기 멱등과 D1 표 모양 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-012·013·018·027 이 통과한다. TC-018 은 D1·파일 두 구현 모두에서, TC-027 은 다른 브라우저 문맥 셋 모두에서 돈다. |
| V1 | 3 | integration | `reaction-delete.test.ts`(TC-018): D1·파일 `deleteReading` 이 X 의 반응만 지움 | 위와 같음(V1 원문) |
| V1 | 5 | integration | `reaction-api.test.ts`(TC-013·027): 항목 키 대응. 다른 브라우저 셋의 403과 저장소 호출 0회. 창작자 대조군 200 | 위와 같음(V1 원문) |
| V2 | 3 | integration | `reaction-stores.test.ts`(저장 두 번 뒤 1건과 둘째 값·시각. 지우기 true→false. 옛 파일 `[]`)와 `db.test.ts`(`purgeExpired` 뒤 만료 결과 반응 0과 남은 결과 반응 그대로. `deleteReading` 이 `db.batch` 한 번으로 세 문장을 담음) | 비인수 단위 시험이 (1) 세 구현에서 같은 결과·항목 키로 저장 두 번 뒤 행 1건·값과 시각이 둘째 것, (2) 지우기 두 번이 `removed` true·false, (3) 반응 칸이 없는 옛 파일 저장소에서 `listReactionRows()` 가 `[]`, (4) `purgeExpired` 로 지운 결과의 반응이 0건이고 남은 결과의 반응이 그대로, (5) D1 `deleteReading` 이 `db.batch` 한 번으로 반응·궁합·결과를 지움을 확인하고 통과한다. |
| V3 | 5 | integration | `handle-reaction.test.ts`: 메모리 저장소에 `vi.spyOn` 을 걸고 content-type `text/plain` → 415. 본문 꼴 오류(깨진 JSON·`op` 없음·`value` 이상) → 400 `invalid_input`. 없는 결과 → 404 `not_found`. 항목에 없는 키 → 400 `unknown_item`. 모두 `saveReaction`·`clearReaction` 0회 | route 단위 시험이 `content-type` 이 `application/json` 이 아닌 요청에 415, 본문 꼴 오류에 400 `invalid_input`, 없는 결과에 404 `not_found`, 지금 반응 항목에 없는 키에 400 `unknown_item` 을 내고 그때 저장소 쓰기 호출이 0회임을 확인하고 통과한다. |
| V4 | 3 | static | `rg -n "result_reactions" apps/web --glob '!**/__tests__/**' --glob '!migrations/**'` 가 `d1-reaction-store.ts` 와 `d1.ts` 두 지우기 자리만 냅니다. 아래 V4 표를 PR 본문에 싣습니다. 이 `rg` 가 `gate_verify.sh` 에 없으면 워커가 출력을 6절에 붙입니다 | `rg -n "result_reactions" apps/web --glob '!**/__tests__/**' --glob '!migrations/**'` 결과가 `d1-reaction-store.ts`, D1 결과 지우기·보관 기간 지우기 자리뿐이다. 결과 행을 지우는 SQL 전부(`rg -n "delete from readings" apps/web`)가 같은 묶음에 반응 지우기를 담는다는 표가 PR 본문에 있다. |
| V5 | 5 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test --exclude '**/acceptance/**'` → `corepack pnpm typecheck` → `corepack pnpm --filter @crossfate/web lint` → `corepack pnpm build` 순서로 종료 코드 0 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

V4 표 초안(PR 본문용). `delete from readings` 는 `apps`·`scripts`·`docs` 를 훑어 `d1.ts` 두 곳만 나왔습니다(2026-11-01 기준 122행과 243행).

| 위치 | 지금 문장 | 같은 묶음에 더하는 반응 지우기 |
|---|---|---|
| `apps/web/lib/db/d1.ts` `deleteReading` | `db.batch([궁합 지우기, readings 지우기])` | `db.batch([delete from result_reactions where result_id = ?, 궁합 지우기, readings 지우기])` |
| `apps/web/lib/db/d1.ts` `purgeExpired` | `db.batch([궁합 지우기, delete from readings where created_at < ?, 구매 지우기])` | 결과 지우기 앞에 `delete from result_reactions where result_id in (select id from readings where created_at < ?)` |
| `apps/web/lib/db/file.ts` `deleteReading`·`purgeExpired` | SQL 없음. 한 번의 `load`→변경→`save` 안에서 `readings`·`matches` 를 뺌 | 같은 `load`→`save` 안에서 `reactions` 에서 그 결과(들)를 뺌 |
| 운영 SQL 수동 절차 | 저장소 안 문서와 스크립트에서 찾지 못함 | 있으면 PR 본문 "남은 길"에 적음 |

## 5. 리스크·트레이드오프

- 리스크 1 (반응 소실). `file.ts` 의 `load()` 가 `reactions` 를 버리면 결과 저장이나 구매 기록 한 번에 반응이 모두 사라집니다. 대응: batch 2 에서 `reaction-stores.test.ts` 에 "반응 저장 → `saveReading` → 반응이 남음" 시험을 넣습니다.
- 리스크 2 (D1 batch 인덱스 이동). `deleteReading`·`purgeExpired` 는 `res[n].meta.changes` 로 반환값을 만듭니다. 문장을 앞에 끼우면 인덱스가 어긋나 지운 수를 잘못 셉니다. 대응: `db.test.ts` 가 건수(`removed.readings`·`purchases`)와 `deleteReading` 의 true/false 를 단언합니다. 기존 시험의 기대값은 고치지 않습니다.
- 리스크 3 (시험 D1 의 비트랜잭션). `sqliteD1()` 의 `batch` 는 문장을 순서대로 돌릴 뿐 트랜잭션이 아닙니다. "하나만 되는 상태가 없다"는 운영 D1 `db.batch` 의 성질에 기댑니다. 시험은 `batch` 호출이 한 번이고 세 문장이 들었음을 확인하는 데 그칩니다(V2 (5)).
- 리스크 4 (SameSite). `lax` 로 확인했습니다. `None` 으로 바뀌면 다른 사이트 폼 전송에도 쿠키가 실립니다. 415(`application/json` 만 받음)가 1차 방어이고 SameSite 변경은 ADR-0017 로 돌립니다.
- 리스크 5 (서명 비교). 기존 `isOwner` 는 `===` 로 비교합니다. 헤더 경로도 같은 함수를 쓰므로 새 약점을 더하지 않습니다. 상수 시간 비교로 바꾸는 일은 범위 밖입니다.
- 리스크 6 (공용 심볼 fan-in). 수정하는 export 는 `ownership.ts`(신규 export 둘만 추가)와 `file.ts`(`fileStore`·`DATA_DIR` 불변에 신규 export 추가)와 `d1.ts`(`d1Store` 시그니처 불변)입니다. 기존 호출처(`app/actions.ts`·`lib/store.ts`·결과와 궁합 페이지·`worker.ts`)는 시그니처가 같아 영향이 없습니다. graphify skip 사유: 이 worktree 에 `.planning/graphify-out/graph.json` 이 없고 worktree 에서 graphify MCP 호출이 막혀 caller 수를 못 셌습니다. 변경이 기존 시그니처를 건드리지 않는 추가뿐이라 skip 합니다. 워커는 `/refresh-index` 뒤 `graphify explain "deleteReading"` 과 `"isOwner"` 로 확인합니다.
- 리스크 7 (`reaction-store.ts` 가 `lib/db/index.ts` 를 import). `@opennextjs/cloudflare` 를 끌고 들어와 시험 환경에서 로드가 실패할 수 있습니다. 대응: batch 2 에서 TC-012 를 돌려 확인합니다. 인수 테스트가 `reaction-store` 경로에서 `RESULT_REACTION_COLUMNS` 를 import 하므로 `getReactionStore` 만 다른 파일로 옮기지 않습니다. 실패하면 `d1Binding` 호출을 함수 안으로 미루는 방식으로 풀고 그래도 안 되면 blocker 로 보고합니다.
- 트레이드오프: 파일 저장소가 단일 `store.json` 에 반응을 합치면 동시 쓰기에 약합니다. 로컬 개발 전용이라 받아들이고 반응·지우기·결과 지우기를 `exclusive` 로 직렬화하는 데 그칩니다.

## 6. 자가검증 기록

<!-- batch 를 끝낸 워커가 채웁니다. 비어 있다는 것 자체가 미실행 신호입니다. -->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | 대응 V 없음(저장소 구현 batch, V1·V2 는 batch 2·3 에서 대조). 돌린 게이트: vitest reaction-stores.test.ts 5건 통과 | skip: 스텁 몸체 채우기뿐이고 export 시그니처 변경 없음 | 안 돌림 — 배정된 V 가 없고 몸체가 새로 생긴 코드라 되돌릴 이전 동작이 없음 | 테스트: apps/web/server/reactions/__tests__/reaction-stores.test.ts ← V2 — 케이스 3개(구현 둘에 같은 케이스 반복) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 0 (덮어쓰기·지우기 멱등·failNext 는 기본 키 충돌 판정이라 null 빈값 칸에 가까운 쪽으로 분류)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V1 일부(TC-012) 충족 · integration integration_test/acceptance/result-expectation-gap/reaction-store.test.ts 통과 (V1 전체 satisfied 는 batch 3·5 게이트까지 본 뒤 batch 5 에서 확정) / db.test.ts 44건 기존 시험 통과 / reaction-stores.test.ts 9건 통과 | skip: file.ts 는 export 추가뿐이다 (Database·loadFileDb·saveFileDb·exclusive·StoredReaction). 기존 export(fileStore·DATA_DIR) 시그니처는 그대로다. worktree 에 graph.json 없음 | 안 돌림 — 새 코드라 되돌릴 이전 동작이 없다. 반응 보존 시험은 load 가 reactions 를 버리게 바꾸면 실패하는 구조지만 손으로 확인하지 않았다 | 테스트: apps/web/server/reactions/__tests__/reaction-stores.test.ts ← V2 — 이번 batch 추가 케이스 2개(옛 파일 빈 배열·결과 저장 뒤 반응 보존)와 기존 케이스 2개에 파일 구현 추가 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3(옛 파일 칸 없음 포함)·화면 동작 0<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V1(TC-018) 충족 · integration integration_test/acceptance/result-expectation-gap/reaction-delete.test.ts 통과 (D1·파일 두 구현). V2(4)(5) 충족 · unit apps/web/lib/__tests__/db.test.ts 49건 통과 (기존 44건 기대값 그대로). V4 static 은 batch 5 이후 최종 보고에 출력 첨부 | skip: d1Store·fileStore 시그니처 불변이고 내부 SQL 과 파일 처리만 바꿨다. worktree 에 graph.json 없음 | 안 돌림 — 반응 지우기 문장을 빼면 새 시험이 실패하는 구조지만 손으로 확인하지 않았다 | 테스트: apps/web/lib/__tests__/db.test.ts ← V2 — 이번 batch 추가 케이스 3개(결과 지우기 시 반응 격리·보관 기간 지우기 시 반응 격리·db.batch 한 번에 세 문장) / 경계값 1(만료 기준 시각 양쪽)·단위 변환 0·판정 순서 1(반응을 결과보다 먼저 지움)·null 빈값 0·화면 동작 0 (batch 호출 수 케이스는 판정 순서와 같은 묶음으로 센다)<br>테스트 이름: 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | 매핑된 V 없음 (batch 5 의 V1 TC-027 이 이 판정을 쓴다). 돌린 게이트: unit apps/web/server/result-view/__tests__/creator-check.test.ts 6건 통과 | skip: ownership.ts 는 export 둘을 추가했고 isOwner·grantOwnership·revokeOwnership 시그니처와 동작은 그대로다. worktree 에 graph.json 없음 | 안 돌림 — 서명 비교를 항상 참으로 바꾸면 변조 시험이 실패하는 구조지만 손으로 확인하지 않았다 | 테스트: apps/web/server/result-view/__tests__/creator-check.test.ts ← V1 — 케이스 6개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2(헤더 없음·열쇠 값)·화면 동작 0 (나머지 4개는 서명 일치 판정이라 다섯 종류 밖이지만 TC-027 403 문맥의 직접 근거로 남김)<br>테스트 이름: 제목 6개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V1 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V3 충족 · unit apps/web/server/reactions/__tests__/handle-reaction.test.ts 9건 통과 (415·깨진 JSON·op 없음·value 이상→400 invalid_input·없는 결과 404·없는 키 400 unknown_item 모두 저장소 쓰기 0회). V1 TC-027 충족 · integration reaction-api.test.ts 의 TC-027 통과 (세 문맥 모두 403 forbidden 본문 일치·저장소 호출 0회·창작자 대조군 200). V1 TC-013 미충족 · 같은 파일의 TC-013 은 저장 응답과 키 꼴 검사는 통과하나 마지막 검사 "source 가 성격 설명 구획 sources 에 없다"에서 실패한다. 원인은 이 batch 밖이다. 시험은 dumpSelection 에서 PERSONALITY_SECTION_ID(assemble.ts 스텁값 "personality")로 구획을 찾는데 dumpSelection 은 구획 id 를 "personality_features" 로 낸다. assemble.ts 는 이 task 영향 파일이 아니라 건드리지 않았다 (notes 에 보고) | skip: handle-reaction.ts 의 스텁 export 시그니처(ReactionRequest·ReactionResult·ReactionDeps·parseReactionRequest·handleReactionRequest·httpStatusOfReaction)는 그대로이고 몸체만 채웠다. worktree 에 graph.json 없음 | 안 돌림 — 새 코드라 되돌릴 이전 동작이 없다. 창작자 검사를 지우면 TC-027 이 실패하는 구조지만 손으로 확인하지 않았다 | 테스트: apps/web/server/reactions/__tests__/handle-reaction.test.ts ← V3 — 케이스 9개 / 경계값 0·단위 변환 0·판정 순서 2(창작자 판정이 결과 읽기보다 먼저·형식 검사가 저장소 호출보다 먼저)·null 빈값 3(op 없음·value 이상·없는 결과)·화면 동작 0 (나머지 4개는 응답 코드와 상태 매핑)<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V3 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 TC-013 충족 · integration integration_test/acceptance/result-expectation-gap/reaction-api.test.ts 의 TC-013 통과. 대상 TC 네 개(012·013·018·027) 모두 통과. `assemble.ts` 의 `PERSONALITY_SECTION_ID` 값을 선택 골든 구획 이름 `"personality_features"` 로 맞췄다(ADR-0016 6절 스텁 값 `"personality"` 와 다름, PR 「먼저 볼 곳」에 올림). selection-golden.test.ts(TC-024) 통과 유지. page-order.test.ts 는 바꾸기 전과 같이 문구 스텁에서 실패(다른 task 몫) | skip: 상수 값 하나만 바꿨고 이 상수를 쓰는 곳은 인수 시험 둘(reaction-api·page-order)뿐이며 page-order 는 같은 상수로 양쪽을 비교한다 | 안 돌림 — 값을 `"personality"` 로 되돌리면 TC-013 이 실패하는 것을 batch 5 에서 이미 봤다 | 테스트: 새로 쓴 테스트 없음. 기존 인수 시험 integration_test/acceptance/result-expectation-gap/reaction-api.test.ts(TC-013)를 통과시킴 |
| 7 (리뷰 반영) | 리뷰 지적 둘을 고침. (1) `ownership.ts` 서명 비교를 문자열 `===` 에서 `crypto.subtle.verify` 로 바꿈 — 새 공개 엔드포인트가 같은 비교를 쓰게 되어 응답 시간으로 서명을 맞춰 볼 길이 생겼다. base64url 은 다시 인코딩해 같은 꼴만 받는다. (2) `file.ts` 의 `saveReading`·`saveMatch` 를 `exclusive` 로 감쌈 — 반응이 같은 `store.json` 에 들어가 옛 사본이 반응을 덮을 수 있었다. 단위 creator-check 7건·db 49건·reaction-stores 9건·handle-reaction 9건, 인수 TC-012·013·018·027 통과 | skip: export 시그니처 불변(`isOwner`·`isOwnerInCookieHeader`·`fileStore`), 내부 비교 방식과 직렬화만 바꿈 | 안 돌림 — 새 시험은 다시 인코딩 확인을 빼면 실패하는 구조지만 손으로 확인하지 않았다 | 테스트: apps/web/server/result-view/__tests__/creator-check.test.ts ← V1 — 이번 batch 추가 케이스 1개("맞는 서명 뒤에 base64url 밖 글자를 붙인 쿠키는 창작자가 아니다") |

## N. Notes

- 지우기가 멱등인 까닭과 404 를 쓰지 않는 까닭은 ADR-0017 4절 D 입니다. 보관 기간 지우기는 ADR-0017 이 이름을 들지 않은 결과 지우기 길이며 같은 규칙(REQ-result-expectation-gap-012)을 적용합니다.
- TASK-0a 3절의 이관 번호(0006)는 지금 main 에서 `0008_result_reactions.sql` 입니다. 이 task 는 이관을 바꾸지 않습니다.
- `ops-reaction-tally.test.ts` 도 `d1Store(db).deleteReading` 과 D1 반응 저장소를 씁니다. batch 3 이후 `gate_verify.sh` 가 함께 돌므로 집계 인수(TASK-6)에 영향이 없는지 같이 봅니다.
