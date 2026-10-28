<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-28
last-reviewed: 2026-10-28
status: active
epic-key: fortune-calendar
task-id: TASK-9
input-docs:
  - .planning/epics/fortune-calendar/brief.md
  - .planning/epics/fortune-calendar/tasks/TASK-9.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-9 궁합·결과 페이지가 주간 첫 열람을 주소·주마다 한 행으로 남기고 운영 스크립트가 주간·해 단위 재열람 비율과 빠진 월요일을 낸다

## 판정 요약

- 만드는 것: TASK-0a 가 깔아 둔 스텁 여섯 파일을 채우고 궁합·결과 페이지 두 곳에 열람 기록 호출을 한 번씩 더한다. 스텁은 `weekly-views.ts`·`revisit.ts`·`revisit-store.ts`·`result-created-source.ts`와 운영 스크립트 셋이다. 표 `weekly_views`·`revisit_reports` 는 이관 0006 에 이미 있어 새 이관은 없다. 결과 표의 만든 시각 칸은 `readings.created_at`(`text not null` 에 UTC `Z` ISO 문자열)이고 TASK-0a 대응표 16행에 확인돼 있어 blocked 사유가 없다. 이 task 는 UI task 가 아니다. 기록 호출은 HTML 을 바꾸지 않는다. 새 화면·문구·컴포넌트가 없어 brief 「UX 요지」와 배치 대조는 하지 않았다.
- 지금 판정할 것: 아래 J1~J6. 모두 비워진 곳을 가장 관습적인 쪽으로 정한 것이다. task 문구와 다르게 가는 것은 J1(호출 모양)과 J5(V3 게이트 이름) 둘이다.
  - J1. 페이지는 `recordWeeklyView({ kind, targetId: id, now, headers: await headers() }, { store: getWeeklyViewStore() })` 로 저장소를 두 번째 인자로 넘긴다. task 2절은 두 번째 인자 없는 호출 모양을 적었다. 인수 시험이 `vi.mock` 으로 바꾸는 것은 모듈의 `getWeeklyViewStore` 내보내기뿐이다. `recordWeeklyView` 가 모듈 안에서 직접 부르는 `getWeeklyViewStore` 는 대체되지 않는다. 페이지가 저장소를 명시로 넘겨야 TC-045 가 메모리 저장소의 행을 본다.
  - J2. 페이지는 `getNow()` 를 요청당 한 번만 읽는다. 열람 기록과 기존 뷰 호출이 같은 값을 쓴다. 기록은 로캘과 상관없으므로 영어 로캘에서도 단계가 열리면 `getNow()` 가 한 번 불린다. 기존 시험 `match-page-week-gate.test.ts`·`result-page-year-gate.test.ts` 의 영어 케이스(`nowSpy` 0회 기대)가 이 task 로 틀어진다. 그래서 이 task 가 두 파일을 고친다(뷰는 0회 유지 시각은 1회).
  - J3. 운영 스크립트의 대상 저장소. 인수 시험은 `--local`·`--remote` 없이 `main([...], { now })` 를 부른다. 그리고 `getWeeklyViewStore`·`getRevisitReportStore`·`getResultCreatedSource` 를 `vi.mock` 으로 바꾼다. 그래서 대상 인자가 없으면 이 세 getter 를 쓴다. 대상 인자를 주면(`--local`·`--remote`·`--env` 는 기존 스크립트와 같은 규칙) wrangler 로 부르는 D1 위의 어댑터를 쓴다. 기존 세 스크립트처럼 "정확히 하나를 꼭 준다"로 강제하면 인수 시험이 깨진다. 그래서 그 규칙을 이 세 스크립트에는 적용하지 않는다. 운영자는 늘 대상 인자를 준다는 전제다. 대상 인자 없이 Node 로 직접 돌리면 getter 의 비 D1 길(J4)이 열려 빈 결과가 나온다. 사용법 줄과 Notes 에 적는다.
  - J4. D1 바인딩이 없을 때(로컬 `next dev`) 열람 기록 저장소는 프로세스 안 메모리 싱글턴이다. 파일 구현은 새로 만들지 않는다. 지표는 운영 전용이라 로컬에서 남길 이유가 없다. 결과 만든 시각의 비 D1 길은 `.data/store.json` 의 `readings` 를 읽는다.
  - J5. task V3 의 게이트는 `[static]` 이지만 내용은 `sqliteD1()` 위에서 도는 vitest 단위 시험이다. `verification-gates.md` 의 `static` 은 소스·규칙 검사라서 V3 를 `unit` 으로 배정한다(TASK-8 J7 과 같은 처리). V4 의 `rg` 줄은 `static` 으로 두고 같은 줄을 시험으로 굳히는 파일을 batch 6 에 더한다.
  - J6. 봇 판정 목록은 ADR-0008 이 든 이름을 대소문자 구분 없는 정규식으로 적는다. 이름은 카카오톡 스크랩·facebookexternalhit·Twitterbot·Slackbot·Discordbot·TelegramBot·LinkedInBot·WhatsApp·Line 미리보기·Googlebot·bingbot 이다. User-Agent 가 없는 요청은 봇으로 보지 않는다(ADR 3절: 목록 밖 봇은 섞일 수 있다). 기록은 `week` 단계가 열렸을 때만 한다. 결과·궁합이 없어 404 인 요청에는 하지 않는다.
- 남은 위험: (1) 이 세션은 Bash 가 막혀 `verify_gate_mapping.py` 를 돌리지 못했다. V1~V5 누락과 게이트 값은 손으로 확인했다. 오케스트레이터가 `python3 ~/.ai-config/scripts/verify_gate_mapping.py fortune-calendar TASK-9` 를 한 번 돌려야 한다. (2) worktree 에 `node_modules` 가 없어 `apps/web/node_modules/next/dist/docs/` 를 읽지 못했다. `await headers()` 는 `app/[locale]/legal/[slug]/page.tsx` 가 이미 쓰는 꼴이라 그것을 선례로 삼았다. 워커는 설치 뒤 docs 의 `headers` 안내를 한 번 읽는다. (3) 기록을 렌더 앞에서 `await` 하므로 페이지 응답에 D1 쓰기 한 번(`on conflict do nothing`)이 더해진다. 실패는 삼키지만 느린 쓰기는 응답을 늦춘다. (4) 지워진 결과는 해 단위 분모에 들지 않는다(ADR N절). 출력 머리말에 그 읽기를 적는다. (5) wrangler 어댑터(J3)의 SQL 은 실물 D1 로 확인하지 못한다. 기존 `ops-store.ts` 와 같은 한계다. (6) 배포 순서: 열람 기록 코드는 이관 0006 이 운영에 적용된 뒤에 나가야 한다(AGENTS.md 배포 절). `week` 단계가 닫혀 있으면 기록 호출이 일어나지 않으므로 단계를 여는 TASK-10 순서가 지킨다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 선행 코드는 이 worktree 에 있다. 읽어 확인한 것은 다음과 같다. `kst-period.ts` 에 `kstWeekKey`·`kstYear`·`kstDateKey`·`previousWeekKey`·`nextWeekKey`·`weekStartsAt`·`isWeekKey` 가 있다. `release.ts` 의 `isPhaseReleased` 와 `now-source.ts` 의 `getNow` 와 `products.ts` 의 `isKoreanLocale` 이 있다. 두 페이지는 TASK-6·TASK-8 로 이미 `week`·`year` 단계 게이트가 들어가 있다.
- A2: 표는 이미 있다. `apps/web/migrations/0006_fortune_calendar.sql` 65~68행이 `weekly_views(kind, target_id, week_start, first_viewed_at)`(기본 키 셋)과 색인 `weekly_views_week_idx` 와 `revisit_reports(report, target, kind, denominator, numerator, rate_percent, ran_at)` 를 만든다. 새 이관을 더하지 않는다.
- A3: 결과 표의 만든 시각은 `readings.created_at text not null` 이고 값은 `new Date().toISOString()`(UTC `Z`)이다(`lib/db/d1.ts` 93~103행. 파일 저장소는 `lib/db/file.ts` 90행의 `createdAt`). `Store` 에 결과 목록을 내는 메서드가 없다. 그래서 `select id, created_at from readings` 읽기를 `result-created-source.ts` 가 새로 둔다. 파일·D1 두 구현이 함께 지키는 `Store` 계약은 건드리지 않는다.
- A4: 컨테이너 판단: 새 화면·뷰를 띄우지 않는 task 라 라우트·모달·시트 대안을 따질 대상이 없다.
- A5: 운영 스크립트는 Node 로 직접 읽는다(`node apps/web/scripts/ops/<이름>.ts`). 스크립트가 닿는 파일은 `weekly-views.ts`·`revisit.ts`·`revisit-store.ts`·`result-created-source.ts` 와 이들이 부르는 `kst-period.ts`·`time.ts` 다. 이 파일들은 값 import 를 상대 경로 `.ts` 로 쓰고 `@/` 별칭을 값으로 가져오지 않는다. 타입만 `import type` 으로 가져온다. 스텁이 이미 `import type` 으로 `@/` 를 쓰므로 그것은 그대로 둔다. `@/lib/db` 는 getter 안에서 동적 `import()` 로만 부른다. Node 직접 실행에서는 그 길이 열리지 않는다.
- A6: 세 getter 는 부르는 순간 던지지 않는다. 저장소 고르기(`d1Binding()`)는 메서드를 부를 때 한다. 그래야 페이지가 `{ store: getWeeklyViewStore() }` 를 만드는 줄에서 터지지 않는다. 실패는 `recordWeeklyView` 의 try 안에서 `failed` 가 된다.
- A7: 주 키는 요청의 `getNow()` 로 정한다(`kstWeekKey(now)`). `firstViewedAt` 은 같은 `now` 이고 D1 에는 `toISOString()` 으로 쓴다.
- A8: 개인정보. 행에는 종류·주소 아이디·주·시각 넷뿐이다. 서버 로그 한 줄(`console.error`)에는 오류 메시지만 쓰고 User-Agent 와 아이디를 싣지 않는다. 서버 코드에 `node:fs` 를 쓰지 않는다. 단 비 D1 길의 `store.json` 읽기는 로컬 전용 동적 import 로 둔다(`lib/db/file.ts` 와 같은 예외 범위).

## 2. 영향 파일

기존 경로는 모두 worktree 안에서 Read 나 Glob 으로 실재를 확인했다. qmd 인덱스가 메인 저장소 기준이라 worktree 파일은 Glob 과 단일 파일 Read 로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/metrics/weekly-views.ts` | 수정 | 스텁 채움: `WeeklyViewStore` 의 D1·메모리 구현과 지연 getter와 봇·prefetch 판정과 `recordWeeklyView`(throw 안 함) | read, qmd |
| `apps/web/server/metrics/__tests__/weekly-views.test.ts` | 신규 | V3: `sqliteD1()` 위 세 번 기록과 칸 넷. 봇·prefetch·UA null 케이스. 메모리 저장소 `failNext` | read |
| `apps/web/server/metrics/revisit.ts` | 수정 | 스텁 채움: 주간·해 단위 순수 계산과 `toReportRows` 와 `missingRevisitMondays` 와 출력 틀 둘. 값 import 를 상대 `.ts` 로 | read, qmd |
| `apps/web/server/metrics/__tests__/revisit.test.ts` | 신규 | 경계: KST 연말 1초·반올림·분모 0·월요일 아님 throw·빠진 월요일의 KST 날짜 경계 | read |
| `apps/web/server/metrics/revisit-store.ts` | 수정 | 스텁 채움: `revisit_reports` 의 D1 구현(append·list)과 행 변환 함수 공용 내보내기와 지연 getter | read, qmd |
| `apps/web/server/metrics/result-created-source.ts` | 수정 | 스텁 채움: D1 `select id, created_at from readings` 와 비 D1 길의 `store.json` 읽기 | read, qmd |
| `apps/web/server/metrics/__tests__/revisit-store.test.ts` | 신규 | `sqliteD1()` 위 `revisit_reports` 왕복과 `readings` 만든 시각 읽기(UTC `Z` 를 `Date` 로. 깨진 값은 건너뜀) | read |
| `apps/web/scripts/ops/ops-cli.ts` | 수정 | `OpsResult.exitCode` 를 `0 \| 1` 에서 `0 \| 1 \| 2` 로 넓힌다(`revisit-mondays` 의 종료 코드 2). 타입 한 줄 | read |
| `apps/web/scripts/ops/revisit-cli.ts` | 신규 | 세 스크립트가 같이 쓰는 인자 해석(`parseArgs` strict)과 저장소 열기(대상 인자가 있으면 wrangler 어댑터 없으면 getter) | read |
| `apps/web/scripts/ops/revisit-wrangler.ts` | 신규 | `createWranglerD1` 의 `query(sql)` 위 읽기·쓰기 어댑터 셋(열람 목록·보고 append/list·결과 만든 시각) | read |
| `apps/web/scripts/ops/__tests__/revisit-wrangler.test.ts` | 신규 | 가짜 `query` 로 SQL 문장 모양과 값 이스케이프와 행 변환을 단언 | read |
| `apps/web/scripts/ops/weekly-revisit.ts` | 수정 | 스텁 채움: `--week`·`--record` 와 계산·출력·기록과 종료 코드 0·1 | read, qmd |
| `apps/web/scripts/ops/yearly-revisit.ts` | 수정 | 스텁 채움: `--record` 와 해 단위 계산·출력·기록 | read, qmd |
| `apps/web/scripts/ops/revisit-mondays.ts` | 수정 | 스텁 채움: `--since`·`--until` 과 빠진 월요일 목록·수·JSON 과 종료 코드 0·1·2 | read, qmd |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 궁합이 있고 `week` 단계가 열렸으면 `recordWeeklyView({ kind: "match", ... })` 한 번. `getNow()` 를 공유(J1·J2) | read, qmd |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | 같은 꼴로 `kind: "result"`. `week` 또는 한국어 `year` 가 열렸을 때 `getNow()` 한 번 | read, qmd |
| `apps/web/server/fortune-calendar/match-page-week-gate.test.ts` | 수정 | 영어·단계 열림 케이스의 `nowSpy` 기대를 0 에서 1 로 고치고 기록 호출 케이스를 추가(J2) | read |
| `apps/web/server/fortune-calendar/result-page-year-gate.test.ts` | 수정 | 같은 이유로 영어·단계 열림 케이스 기대를 고치고 기록 호출 케이스를 추가 | read |
| `apps/web/server/metrics/__tests__/record-call-sites.test.ts` | 신규 | V4: 앱 소스를 읽어 `recordWeeklyView` 호출이 두 페이지와 정의 파일뿐이고 opengraph·route handler 에 없음을 센다 | read |

읽기만 하는 파일(수정 금지): `apps/web/server/fortune-calendar/` 의 `kst-period.ts`·`now-source.ts`·`release.ts`·`products.ts`. `apps/web/migrations/0006_fortune_calendar.sql`. `apps/web/lib/db/` 의 `index.ts`·`d1.ts`·`file.ts`·`types.ts`. `apps/web/lib/__tests__/sqliteD1.ts`. `apps/web/server/time.ts`. `scripts/ops/refund-adapters.mjs`(`createWranglerD1`). `apps/web/scripts/ops/ops-store.ts`·`unopened-rate.ts`. `integration_test/acceptance/fortune-calendar/` 아래 전부(QA 소유 경로). `apps/web/app/[locale]/group/[id]/` 아래(TASK-15 몫).

**손대지 말 것**: 궁합·결과 페이지의 렌더 결과(기록 호출은 HTML 을 바꾸지 않는다. TC-025·050 골든). 기존 운영 스크립트(`unopened-rate`·`refunded-after-open`·`backfill-opened-at`)의 인자와 종료 코드. `ops-cli.ts` 는 `exitCode` 타입을 넓히는 한 줄 말고는 고치지 않는다. opengraph 이미지·route handler·들어오기 주소·그룹 페이지에는 호출을 더하지 않는다.

## 3. Commit 로드맵

한 batch 는 한 책임이다. 파일 5개와 diff 200줄을 넘기지 않게 나눴다. batch 1~4 는 화면에 닿지 않는 모듈이라 단위 시험이 검증이다. 인수 시험(TC-045·046·047·054)은 해당 batch 가 끝나면 그 파일만 좁혀 돌린다. 결함 종류 중 경계값(KST 연도·주 경계·반올림)과 판정 순서(봇·prefetch·기록)와 null 빈값(분모 0·UA 없음)을 새로 쓰는 batch 는 검증 칸에 새 시험 파일을 두고 포함 파일에도 넣었다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 열람 기록 저장소와 봇·prefetch 거르기와 `recordWeeklyView` | `apps/web/server/metrics/weekly-views.ts`, `apps/web/server/metrics/__tests__/weekly-views.test.ts` | 새 시험 `weekly-views.test.ts`(unit). TC-045 인수 시험은 페이지 배선(batch 6) 뒤에야 통과한다. 여기서는 `recordWeeklyView` 직접 호출 부분을 단위 시험이 덮는다. |
| 2 | 재열람 순수 계산과 출력 틀과 빠진 월요일 판정 | `apps/web/server/metrics/revisit.ts`, `apps/web/server/metrics/__tests__/revisit.test.ts` | 새 시험 `revisit.test.ts`(unit). TC-046·047·054 의 순수 함수 부분을 덮는다. |
| 3 | 재열람 기록 저장소와 결과 만든 시각 읽기 | `apps/web/server/metrics/revisit-store.ts`, `apps/web/server/metrics/result-created-source.ts`, `apps/web/server/metrics/__tests__/revisit-store.test.ts` | 새 시험 `revisit-store.test.ts`(unit, `sqliteD1()`). |
| 4 | 운영 스크립트 공용부: 인자 해석과 저장소 열기와 wrangler 어댑터 | `apps/web/scripts/ops/ops-cli.ts`, `apps/web/scripts/ops/revisit-cli.ts`, `apps/web/scripts/ops/revisit-wrangler.ts`, `apps/web/scripts/ops/__tests__/revisit-wrangler.test.ts` | 새 시험 `revisit-wrangler.test.ts`(unit). `corepack pnpm typecheck` 로 `exitCode` 확장이 기존 스크립트를 깨지 않는지 본다. |
| 5 | 스크립트 셋: weekly-revisit·yearly-revisit·revisit-mondays | `apps/web/scripts/ops/weekly-revisit.ts`, `apps/web/scripts/ops/yearly-revisit.ts`, `apps/web/scripts/ops/revisit-mondays.ts` | 인수: `corepack pnpm test integration_test/acceptance/fortune-calendar/weekly-revisit.test.ts integration_test/acceptance/fortune-calendar/yearly-revisit.test.ts integration_test/acceptance/fortune-calendar/revisit-mondays.test.ts`(TC-046·047·054). |
| 6 | 페이지 배선과 호출 위치 고정 | `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx`, `apps/web/server/fortune-calendar/match-page-week-gate.test.ts`, `apps/web/server/fortune-calendar/result-page-year-gate.test.ts`, `apps/web/server/metrics/__tests__/record-call-sites.test.ts` | 수정한 게이트 시험 둘과 새 `record-call-sites.test.ts`. 인수: `corepack pnpm test integration_test/acceptance/fortune-calendar/weekly-view-skip.test.ts`(TC-045). 끝에 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/fortune-calendar` 한 줄과 `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002). |

### batch 별 구현 메모

**batch 1 (`weekly-views.ts`)**
- 값 import 는 `import { kstWeekKey } from "../fortune-calendar/kst-period.ts"`. 타입 `D1Database`·`WeekKey` 는 `import type` 그대로 둔다.
- D1 쓰기: `insert into weekly_views (kind, target_id, week_start, first_viewed_at) values (?1, ?2, ?3, ?4) on conflict (kind, target_id, week_start) do nothing` 을 `run()` 한다. `meta.changes === 1` 이면 `inserted: true`. 이 `?NNN` 꼴은 `purchase-store.ts` 머리 주석의 저장 규칙과 같다.
- D1 읽기: `listViews(weeks)` 는 `select kind, target_id, week_start, first_viewed_at from weekly_views where week_start in (?1, ?2, ...)`. `weeks` 가 비면 질의 없이 `[]`. 읽은 `kind` 가 셋 밖이면 그 행을 건너뛴다.
- 메모리: 키 `kind|targetId|week` 로 중복을 막는다. `failNext(error?)` 는 다음 `recordFirstView` 한 번을 거절시키고 그 뒤로는 정상이다. `rows()` 는 복사본이다. 시드의 중복 행은 하나로 합친다.
- `getWeeklyViewStore()`(A6): 메서드마다 `await import("@/lib/db")` 로 `d1Binding()` 을 읽는 객체를 낸다. 바인딩이 있으면 `createD1WeeklyViewStore(db)` 를 쓰고 없으면 모듈 수준 메모리 싱글턴을 쓴다(J4). D1 객체는 상태가 없어 캐시하지 않는다.
- 봇: `LINK_PREVIEW_BOT_PATTERNS` 는 `/kakaotalk-scrap/i` `/facebookexternalhit/i` `/twitterbot/i` `/slackbot/i` `/discordbot/i` `/telegrambot/i` `/linkedinbot/i` `/whatsapp/i` `/line-poker/i` `/googlebot/i` `/bingbot/i`. `isLinkPreviewBot(null)` 은 거짓이다.
- prefetch: `next-router-prefetch` 가 `"1"` 이거나 `purpose` 가 `prefetch` 이거나 `sec-purpose` 를 `;`·`,` 로 나눈 낱말 중에 `prefetch` 가 있으면 참이다. 헤더 이름은 `Headers` 가 대소문자를 무시한다.
- `recordWeeklyView` 순서: 봇 먼저(`skipped_bot`) 다음 prefetch(`skipped_prefetch`) 다음 `kstWeekKey(now)` 로 주를 정해 `recordFirstView`. 저장소는 `deps?.store ?? getWeeklyViewStore()`. 예외는 모두 잡아 `console.error("[weekly-view] 기록 실패: " + 메시지)` 한 줄을 남기고 `failed` 를 낸다.

**batch 2 (`revisit.ts`)**
- 값 import 를 상대 경로로 바꾼다. `../fortune-calendar/kst-period.ts` 에서 `kstYear`·`kstDateKey`·`previousWeekKey`·`nextWeekKey`·`weekStartsAt`·`kstWeekKey`·`isWeekKey` 를 가져오고 `../time.ts` 에서 `formatKst` 를 가져온다. 타입은 `import type` 이다.
- `computeWeeklyRevisit(rows, targetWeek)`: `isWeekKey(targetWeek)` 가 거짓이면 `Error("대상 주는 월요일의 YYYY-MM-DD 여야 한다: ...")` 를 던진다. 종류 셋(`match`·`result`·`group` 순서)마다 분모는 앞 주 행의 아이디 집합 크기이고 분자는 그 아이디 중 대상 주 행에도 있는 수다. `ratePercent` 는 분모 0 이면 `null` 이고 아니면 `Math.round(numerator / denominator * 10000) / 100` 이다.
- `computeYearlyRevisit(results, rows)`: 분모는 `kstYear(createdAt) === 2026` 인 결과의 아이디 집합이다. 분자는 그 아이디 가운데 `kind === "result"` 이고 `week` 가 `YEARLY_REVISIT_WEEKS` 에 드는 행이 하나라도 있는 수다. 코호트 밖 결과의 기록은 분자에 세지 않는다. 분자는 분모 집합과의 교집합이다. 같은 아이디가 `results` 에 두 번 오면 한 번으로 센다.
- `toReportRows`: 주간은 `lines` 마다 `{ report: "weekly", target: targetWeek, ... }` 를 낸다. 해 단위는 `{ report: "yearly", target: String(cohortYear + 1), kind: "result", ... }` 한 행이다. 둘은 `"lines" in result` 로 가른다.
- `missingRevisitMondays(reports, since, until)`: `since` 를 `weekStartsAt` 으로 시각으로 옮기고 `kstWeekKey` 로 그 주 월요일을 얻는다. 그 값이 `since` 보다 앞이면 `nextWeekKey` 로 한 주 뒤로 간다. `until` 이하인 월요일마다 목표 `previousWeekKey(월요일)` 을 정한다. `report === "weekly"` 이고 `target` 이 그 값이고 `kstDateKey(ranAt)` 이 그 월요일인 행이 하나도 없으면 빠졌다고 모은다. 날짜 열쇠는 사전순으로 견준다.
- `formatWeeklyRevisit`: `["실행 시각: " + formatKst(ranAt)]` 다음 종류별 한 줄 셋 다음 JSON 한 줄로 모두 5줄이다(TC-046 이 길이 5를 본다). JSON 은 `{ report, targetWeek, previousWeek, ranAt, lines: [{kind, denominator, numerator, ratePercent}] }` 이다. `formatYearlyRevisit` 는 실행 시각 줄과 머리말 한 줄(지워진 결과는 분모에 들지 않는다. ADR N절)과 분모·분자·비율 줄과 JSON 한 줄이다. 비율이 `null` 이면 `없음` 으로 적는다.

**batch 3 (`revisit-store.ts`, `result-created-source.ts`)**
- `createD1RevisitReportStore(db)`: `append` 는 행마다 `insert into revisit_reports (report, target, kind, denominator, numerator, rate_percent, ran_at) values (?1..?7)` 를 `db.batch` 로 한 번에 보낸다. `rate_percent` 가 `null` 이면 SQL null 이다. `list` 는 `select ... from revisit_reports order by rowid` 다. 같은 대상을 다시 돌리면 행이 더 쌓인다(실행 기록. ADR 2절).
- 행 변환은 `reportRowFromDb(row)` 로 내보내 wrangler 어댑터(batch 4)가 같이 쓴다. `report`·`kind` 가 허용값 밖이면 던진다. 깨진 기록을 조용히 세지 않기 위해서다.
- `createD1ResultCreatedSource(db)`: `select id, created_at from readings` 를 읽는다. `new Date(created_at)` 이 `NaN` 이면 그 행을 건너뛴다. 지워진 결과는 표에 없으니 분모에 들지 않는다.
- 비 D1 길: `await import("node:fs")` 와 `await import("@/lib/db/file")` 로 `DATA_DIR/store.json` 의 `readings` 를 읽는다. 파일이 없으면 `[]` 이다. 이 분기는 로컬 `next dev` 전용이다(J4).

**batch 4 (스크립트 공용부)**
- `ops-cli.ts`: `exitCode: 0 | 1 | 2`. 다른 줄은 건드리지 않는다.
- `revisit-cli.ts`: `parseArgs({ strict: true })` 로 옵션 `week`·`since`·`until`(문자열) 과 `record`·`local`·`remote`(불리언) 과 `env`(문자열)를 받는다. `--local` 과 `--remote` 를 함께 주면 오류다. 둘 다 없으면 getter 길이다. `--env` 는 기존과 같은 `/^[a-z][a-z0-9_-]{0,31}$/` 를 쓴다. 날짜 인자는 정규식 `^\d{4}-\d{2}-\d{2}$` 를 통과하고 `kstDateKey(weekStartsAt(raw)) === raw`(존재하는 날짜)여야 한다. `--week` 는 `isWeekKey` 까지 본다. 오류는 `{ exitCode: 1, lines: [메시지, 사용법] }` 이다.
- `openRevisitStores(args, deps)`: `deps.openStores` 가 있으면 그것을 쓴다(시험용 훅). 대상 인자가 있으면 `createWranglerD1({ target, wranglerEnv })` 위 어댑터(`revisit-wrangler.ts`)를 쓴다. 없으면 세 getter 를 쓴다.
- `revisit-wrangler.ts`: `createWranglerD1` 이 돌려주는 `query(sql)` 만 쓴다. `listViews(weeks)` 는 `where week_start in ('...')` 에 `isWeekKey` 를 통과한 값만 넣는다. 보고 `append` 는 문자열 칸의 작은따옴표를 두 개로 겹치고 숫자 칸은 `Number.isFinite` 를 확인한 뒤 SQL 에 직접 쓴다. wrangler 는 `?NNN` 묶음을 받지 못하기 때문이다(`ops-store.ts` 머리 주석). `recordFirstView` 는 이 어댑터에서 지원하지 않아 던진다. 스크립트는 읽기만 한다.

**batch 5 (스크립트 셋)**
- `weekly-revisit`: `--week` 필수. `views.listViews([previousWeekKey(week), week])` 다음 `computeWeeklyRevisit` 다음 `formatWeeklyRevisit(result, now())`. `--record` 면 `reports.append(toReportRows(result, ranAt))` 를 부른다. `computeWeeklyRevisit` 이 던지거나 인자가 틀리면 종료 코드 1 이고 `reports` 를 건드리지 않는다.
- `yearly-revisit`: `results.listResultsCreated()` 와 `views.listViews(YEARLY_REVISIT_WEEKS)` 로 `computeYearlyRevisit` 를 부르고 `formatYearlyRevisit` 로 낸다. `--record` 면 한 행을 남긴다.
- `revisit-mondays`: `--since` 필수. `--until` 기본은 `kstDateKey(now())`. `since > until` 이면 종료 코드 1 이다. `reports.list()` 를 `missingRevisitMondays` 에 넣는다. 출력은 빠진 월요일마다 한 줄 다음 수 한 줄 다음 JSON `{ since, until, missing: [...], count }` 이다. 종료 코드는 빠진 날이 있으면 2 없으면 0 이다.
- 세 파일 모두 `main(argv, deps)` 와 `runAsEntry(import.meta.url, main)` 꼴과 `.ts` 상대 import 를 유지한다. 머리 주석의 "스텁" 문구는 실제 설명으로 고친다.

**batch 6 (페이지 배선)**
- 궁합 페이지: `if (!a || !b) notFound();` 바로 뒤에 `const weekOpen = isPhaseReleased("week"); const now = weekOpen ? getNow() : null;` 를 둔다. 이어서 `if (now !== null) await recordWeeklyView({ kind: "match", targetId: id, now, headers: await headers() }, { store: getWeeklyViewStore() });`. 기존 `getMatchWeekView(id, getNow(), ...)` 는 `now` 를 쓰게 바꾼다(`isKoreanLocale(locale) && now !== null`). `import { headers } from "next/headers"` 와 `recordWeeklyView`·`getWeeklyViewStore` import 를 더한다.
- 결과 페이지: `notFound()` 뒤에 `const weekOpen = isPhaseReleased("week"); const yearOpen = isKoreanLocale(locale) && isPhaseReleased("year"); const now = weekOpen || yearOpen ? getNow() : null;` 를 둔다. 기록은 `weekOpen` 일 때 하고 올해 뷰는 `yearOpen` 일 때 같은 `now` 로 만든다.
- 기존 시험 수정(J2): 영어 로캘에서 단계가 열린 케이스는 `weekViewSpy`·`yearViewSpy` 0회 그리고 `nowSpy` 1회다. 단계 닫힘 케이스는 둘 다 0회 그대로다. 한국어 열림은 `nowSpy` 1회 그대로다. 기록 호출 케이스는 메모리 저장소 `rows()` 에 `match|m-fc-x|2026-10-12` 한 행이 생김을 본다(영어 로캘도 같다).
- `record-call-sites.test.ts`: `apps/web` 아래 `*.ts`·`*.tsx` 를 `readdirSync` 재귀로 걷는다(시험 파일과 `node_modules`·`.next`·`.open-next`·`.worktrees` 는 뺀다). `recordWeeklyView` 가 든 파일 경로를 모아 두 페이지와 `server/metrics/weekly-views.ts` 와 같은 집합인지 단언한다. opengraph·`route.ts` 파일에 낱말이 0건임도 따로 단언한다. 대조군으로 임의 문자열 소스에서 낱말을 센 함수가 1 이상을 돌려주는지 본다.

## 4. 검증 매핑

V 문구는 task 원문 그대로 옮겼다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1, 6 | integration | `weekly-view-skip.test.ts`(TC-045): 봇 UA 셋과 prefetch 헤더 둘의 렌더 뒤 행 0개. `failNext` 렌더는 HTML 정상에 `failed`. 이어 `recorded`·`already` | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-fortune-calendar-045 가 통과한다. 봇 User-Agent 셋과 prefetch 헤더 둘의 렌더 뒤 행 0개, 쓰기 실패 렌더도 HTML 이 정상이고 `failed`, 이어 `recorded`·`already` 다. <!-- style-exempt: V 원문 인용 --> |
| V2 | 2, 3, 4, 5 | integration | `weekly-revisit.test.ts`(TC-046: 10·4·40 / 5·1·20 / 2·2·100 과 월요일 아님 종료 코드 1). `yearly-revisit.test.ts`(TC-047: 10·3·30). `revisit-mondays.test.ts`(TC-054: 빠진 월요일 셋과 종료 코드 2) | 같은 명령에서 TC-fortune-calendar-046·047·054 가 통과한다. 주간 `match` 10·4·40, `result` 5·1·20, `group` 2·2·100, 해 단위 10·3·30, 빠진 월요일 `['2026-11-09', '2026-11-16', '2026-11-30']` 과 종료 코드 2, 월요일이 아닌 주의 종료 코드 1 이다. <!-- style-exempt: V 원문 인용 --> |
| V3 | 1 | unit | `weekly-views.test.ts`: `sqliteD1()` 위 `createD1WeeklyViewStore` 로 같은 `(kind, targetId, week)` 를 세 번 기록하면 `inserted` 가 참·거짓·거짓이고 행이 하나. `tableColumns` 로 `weekly_views` 칸이 `WEEKLY_VIEW_COLUMNS` 넷과 같음(J5: 게이트 이름을 static 에서 unit 으로) | 새 비인수 단위 테스트가 `sqliteD1()` 위 `createD1WeeklyViewStore` 로 같은 `(kind, targetId, week)` 를 세 번 기록하면 `inserted` 가 참·거짓·거짓이고 행이 하나이며, `pragma table_info(weekly_views)` 칸이 `WEEKLY_VIEW_COLUMNS` 넷과 같음을 확인하고 통과한다. <!-- style-exempt: V 원문 인용 --> |
| V4 | 6 | static | `rg -n "recordWeeklyView" apps/web --glob '!**/*.test.*'` 의 파일 집합을 `record-call-sites.test.ts` 가 같은 규칙으로 센다 | `rg -n "recordWeeklyView" apps/web --glob '!**/*.test.*'` 의 호출 위치가 궁합·결과 페이지(이 task)와 `weekly-views.ts`(정의)뿐이다. opengraph 이미지와 route handler 에 호출이 없다. |
| V5 | 1~6 | static | `corepack pnpm install --frozen-lockfile --prefer-offline` → `corepack pnpm test --exclude '**/acceptance/**'` → `corepack pnpm typecheck` → `corepack pnpm --filter @crossfate/web lint` → `corepack pnpm build` 순서. 모든 batch 끝에 typecheck. batch 6 끝에 다섯 모두 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

주 경계·KST 연도·반올림 판정은 순수 함수(`computeWeeklyRevisit`·`computeYearlyRevisit`·`missingRevisitMondays`)로 뽑아 `unit` 이 받는다. 인수 시험(`integration`)은 그 값이 스크립트 출력·종료 코드·저장까지 닿았는지 본다. 두 게이트는 서로 다른 것을 확인하므로 batch 2 의 `unit` 시험과 V2 의 `integration` 행은 따로 둔다.

## 5. 리스크·트레이드오프

- 리스크: 호출 모양 J1 이 task 2절 문구와 다르다. 대응: 인수 시험이 모듈 대체를 `getWeeklyViewStore` 에만 거는 사실이 근거다. 워커가 두 번째 인자를 빼면 TC-045 가 행을 못 본다.
- 리스크: J2 로 기존 게이트 시험 둘의 기대가 바뀐다. 대응: 영어·단계 열림 케이스만 `nowSpy` 0 을 1 로 고친다. 뷰 호출 0회 기대는 그대로 둔다. 닫힘 케이스는 고치지 않고 통과해야 한다.
- 리스크: 페이지의 기록 `await` 가 응답에 D1 쓰기 한 번을 더한다. 대응: `on conflict do nothing` 한 문장이고 실패는 삼킨다. Workers 의 `waitUntil` 로 미루면 응답은 빨라진다. 하지만 인수 시험이 렌더 직후 행을 보므로(TC-045) 기다린다.
- 리스크: 봇 목록 밖 크롤러가 행을 만든다. 대응: ADR-0008 3절이 받아들인 한계다. 비율이 부푸는 문제는 주간 지표를 해석할 때 본다.
- 리스크: 대상 인자 없이 Node 로 직접 돌리면 getter 길(비 D1)이 열려 빈 결과가 난다(J3·J4). 대응: 사용법 줄과 Notes 에 운영은 늘 `--remote` 라고 적는다. 배포 체크리스트 운영 항목의 명령 모양은 TASK-10 이 적는다.
- 리스크: wrangler 어댑터(batch 4)가 SQL 문자열을 직접 만든다. 대응: 넣는 값은 `isWeekKey` 를 통과한 주 키와 `Number.isFinite` 숫자와 허용값 검사를 거친 `report`·`kind` 와 `toISOString()` 시각과 작은따옴표를 겹친 `target` 뿐이다. 사용자 입력 문자열이 그대로 들어가는 곳이 없다.
- 리스크: `OpsResult.exitCode` 타입 확장은 공용 타입 수정이다. fan-in: `OpsResult` 를 쓰는 파일을 Grep 으로 세면 `ops-cli.ts` 와 스크립트 여섯(`backfill-opened-at`·`unopened-rate`·`refunded-after-open`·이 task 의 셋)과 `__tests__/ops-cli.test.ts` 로 8파일이다. 값 집합을 넓히는 호환 변경이라 기존 호출부는 고치지 않고 `corepack pnpm typecheck` 로 확인한다. graphify skip 사유: 이 세션에서 Bash 가 막혀 `graphify explain` CLI 를 못 돌렸고 worktree 의 graphify MCP 도 막혀 있다. 대신 Grep 으로 호출 파일을 센 값이다. 대조군으로 `exitCode:` 도 같은 파일 집합에서 잡혀 질의가 비어 있지 않음을 확인했다.
- 리스크: 스크립트 경로의 값 import 를 `.ts` 상대 경로로 써야 한다. Next 번들러가 `.ts` 확장자를 푸는지는 `allowImportingTsExtensions: true` 와 이미 `.ts` 로 가져오는 `server/metrics/unopened-rate.ts`·`ops-store.ts` 선례로 본다. 막히면 `corepack pnpm build` 가 V5 에서 잡는다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3 충족 · unit apps/web/server/metrics/__tests__/weekly-views.test.ts (재조정: static → unit, J5). V1 은 batch 6 의 integration 몫이라 여기서는 `recordWeeklyView` 직접 호출 부분만 unit 으로 덮음(satisfied: not-yet). `corepack pnpm typecheck` 통과 | skip: 공용 심볼의 signature·이름 변경 없음(스텁 시그니처 그대로 채움) | `recordWeeklyView` 의 봇 검사 줄을 지우고 돌림 → 2건 실패: `링크 미리보기 봇이 열면 ...` (expected 'recorded' to be 'skipped_bot'), `봇 검사가 prefetch 검사보다 먼저라 ...` (expected 'skipped_prefetch' to be 'skipped_bot'). 원복 후 12건 통과 | 테스트: apps/web/server/metrics/__tests__/weekly-views.test.ts ← V3·V1(부분) — 케이스 12개 / 경계값 1·단위 변환 0·판정 순서 3·null 빈값 2·화면 동작 0 (나머지 6개는 저장소 계약: 중복 방지·칸 넷·주 필터·실패 삼킴)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 의 순수 함수 부분(주간 10·4·40 형식 계산, 월요일 아님 throw, 해 단위 분모·분자, 빠진 월요일 KST 경계) 충족 · unit apps/web/server/metrics/__tests__/revisit.test.ts. V2 integration(TC-046·047·054)은 스크립트가 있는 batch 5 몫(satisfied: not-yet). typecheck 통과 | skip: 공용 심볼의 signature·이름 변경 없음(스텁 시그니처 그대로 채움) | `computeYearlyRevisit` 의 `kstYear(createdAt)` 를 `createdAt.getUTCFullYear()` 로 되돌려 돌림 → 1건 실패: `KST 2026년의 마지막 1초에 만든 결과만 분모에 들고 ...` (expected 2 to be 1). 원복 후 14건 통과 | 테스트: apps/web/server/metrics/__tests__/revisit.test.ts ← V2 — 케이스 14개 / 경계값 4·단위 변환 0·판정 순서 0·null 빈값 3·화면 동작 0 (나머지 7개는 계산 정의·출력 틀·행 변환·월요일 보정)<br>테스트 이름: 제목 14개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 14개 = 케이스 14개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 의 저장소 부분(보고 행 왕복·결과 만든 시각 읽기) 충족 · unit apps/web/server/metrics/__tests__/revisit-store.test.ts (`numberedD1` 위. `sqliteD1` 은 `?NNN` 을 묶지 못해 감싼 하네스를 씀). V2 integration 은 batch 5 몫(satisfied: not-yet). typecheck 통과 | skip: 공용 심볼의 signature·이름 변경 없음(스텁 시그니처 그대로 채움. `reportRowFromDb`·`createD1ResultCreatedSource`·`RevisitReportDbRow` 는 새 내보내기) | `createD1ResultCreatedSource` 변환의 NaN 건너뛰기 줄을 지우고 돌림 → 1건 실패: `만든 시각이 깨진 결과는 건너뛰고 ...` (expected [ 'bad', 'good' ] to deeply equal [ 'good' ]). 원복 후 5건 통과 | 테스트: apps/web/server/metrics/__tests__/revisit-store.test.ts ← V2 — 케이스 5개 / 경계값 0·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 2개는 왕복·행 추가 계약)<br>테스트 이름: 제목 5개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 6개 = 케이스 5개, 1개 삭제 — 빈 목록 append 는 가드를 지워도 다른 케이스와 무관하게 통과해 역변이를 물지 못함<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 의 wrangler 어댑터·인자 해석 부분 충족 · unit apps/web/scripts/ops/__tests__/revisit-wrangler.test.ts(가짜 `query` 로 SQL 문장 모양·이스케이프·행 변환, `parseRevisitArgs` 의 월요일·날짜·필수·받지 않는 인자). V2 integration(TC-046·047·054)은 스크립트가 있는 batch 5 몫(satisfied: not-yet). `corepack pnpm typecheck` 통과, 기존 `ops-cli.test.ts` 16건 통과(`exitCode` 확장이 기존 스크립트를 깨지 않음) | `OpsResult.exitCode` 타입 확장(공용 심볼 변경, Grep 으로 센 fan-in 8파일, 값 집합을 넓히는 호환 변경). graphify skip: 이 worktree 에 graphify-out/graph.json 이 없어 get_neighbors 가 "graph.json not found" 를 냄 | `listViews` 의 `isWeekKey` 검사를 지우고 돌림 → 1건 실패: `월요일이 아닌 주 키를 주면 문장을 보내지 않고 던진다` (promise resolved "[]" instead of rejecting). 원복 후 12건 통과 | 테스트: apps/web/scripts/ops/__tests__/revisit-wrangler.test.ts ← V2 — 케이스 12개 / 경계값 3·단위 변환 1·판정 순서 0·null 빈값 2·화면 동작 0 (나머지 6개는 SQL 문장 모양·이스케이프·인자 읽기 계약)<br>테스트 이름: 제목 12개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 12개 = 케이스 12개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 5 | V2 충족 · integration integration_test/acceptance/fortune-calendar/weekly-revisit.test.ts·yearly-revisit.test.ts·revisit-mondays.test.ts (TC-046·047·054 3건 통과: 주간 10·4·40 / 5·1·20 / 2·2·100, 월요일 아님 종료 코드 1 과 기록 0행, 해 단위 10·3·30, 빠진 월요일 셋과 종료 코드 2). V5 중 이 batch 몫: `gate_verify.sh --base origin/epic/fortune-calendar` 다섯 단계(install·test·typecheck·lint·build) green. Node 직접 실행(`node apps/web/scripts/ops/*.ts`)은 워커 Bash 권한이 막혀 못 돌림 | skip: 스크립트 셋은 export 가 `main` 뿐이고 새 파일의 내용을 채운 것이라 공용 심볼의 signature·이름 변경 없음(ops-cli 확장은 batch 4 에 기록) | `revisit-mondays.ts` 의 종료 코드 `missing.length > 0 ? 2 : 0` 을 `? 1 : 0` 으로 되돌려 돌림 → TC-054 1건 실패: `expected 1 to be 2`. 원복 후 3건 통과 | 테스트: 새 시험 파일 없음 — 스크립트 셋은 batch 2·4 의 단위 시험이 판정(경계값·null 빈값)을 이미 소유하고 이 batch 의 몫은 인수 시험 셋(TC-046·047·054)이 본다. 이 batch 에 새 판정(경계·변환·순서·빈값)은 `since > until` 종료 코드 1 하나이고 V 줄이 없어 쓰지 않음<br>테스트 이름: 해당 없음(새 제목 0개)<br>케이스 판단: 시나리오 0개 = 케이스 0개<br>주석 문체: 직역·의인화·자리 0건 |
| 6 | V1 충족 · integration integration_test/acceptance/fortune-calendar/weekly-view-skip.test.ts (TC-045 통과). V4 충족 · static `rg` 줄을 굳힌 unit apps/web/server/metrics/__tests__/record-call-sites.test.ts (호출 파일 집합이 두 페이지와 weekly-views.ts 뿐, opengraph·route 0건). V5 충족 · static `gate_verify.sh --base origin/epic/fortune-calendar` 다섯 단계 green(install·test·typecheck·lint·build). V2·V3 는 batch 1~5 에서 충족. CIC-0002 전체는 405건 중 356 통과 49 실패이고 실패는 모두 그룹(TASK-15 몫) 시험 47건과 env 상수 대조 2건이며 TC-045·046·047·054 는 통과 | 페이지 두 곳은 export 된 심볼의 signature 를 바꾸지 않음(기본 export 페이지 본문에 호출 추가). graphify skip: 공용 심볼 변경 없음 | 궁합 페이지의 기록 호출을 지우고 돌림 → TC-045 실패(`대조군(일반 요청) 렌더 뒤 행: expected { rows: [] ... } to deeply equal rows: [match-m-fc-x-2026-10-12]`)와 match-page-week-gate 1건 실패(`한국어가 아닌 로캘에서도 ... 한 행 남는다`: expected [] to deeply equal ['match\|m-fc-x\|2026-10-12']). record-call-sites 는 기대 집합에서 결과 페이지를 빼고 돌림 → 1건 실패(`호출은 궁합 페이지와 결과 페이지와 정의 파일에만 있다`: 받은 집합에 result 페이지가 더 있음). 모두 원복 | 테스트: apps/web/server/fortune-calendar/match-page-week-gate.test.ts·result-page-year-gate.test.ts·apps/web/server/metrics/__tests__/record-call-sites.test.ts ← V1·V4 — 케이스 신규 7개(게이트 시험 둘에 각 2개, call-sites 3개) + 영어 케이스 기대 둘 수정 / 경계값 0·단위 변환 0·판정 순서 2(단계 열림 때만 기록·로캘과 무관)·null 빈값 0·화면 동작 2(단계 닫히면 기록 없음)·나머지 3개는 호출 위치 정적 계약과 대조군<br>테스트 이름: 제목 9개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 9개 = 케이스 9개, 모두 V·결함 종류 또는 정적 계약 대응<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- TC-fortune-calendar-044·084 는 그룹 주소의 기록까지 보므로 그룹 페이지를 조립하는 TASK-15 의 V 다. 이 task 는 그룹 페이지에 호출을 더하지 않는다.
- 지워진 결과는 해 단위 분모에 들지 않는다(ADR-0008 N절). `formatYearlyRevisit` 머리말에 그 읽기를 적는다.
- 운영 사용: 세 스크립트 모두 운영에서는 `--remote` 를 준다(개발 서버는 `--remote --env dev`). 예: `node apps/web/scripts/ops/weekly-revisit.ts --week 2026-10-19 --record --remote`. 대상 인자 없이 돌리면 앱 getter 길이라 시험 전용으로 본다(J3).
- 월요일(KST)마다 지난주 월요일을 `--week` 로 돌리는 운영 절차와 `revisit-mondays --since` 값은 배포 체크리스트 운영 항목이 소유한다(TASK-10).
- 표 이름과 칸 이름은 `0006_fortune_calendar.sql` 이 정본이다. `WEEKLY_VIEW_COLUMNS` 는 그 칸과 같아야 하고 TC-084(TASK-15)가 같은 상수를 쓴다.
- `revisit_reports` 에는 `unique` 가 없다. 같은 대상을 다시 돌리면 행이 쌓이는 것이 설계다(실행 기록).
- 착수 지점: e8e0b00
