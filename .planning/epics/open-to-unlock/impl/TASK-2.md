<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-12
last-reviewed: 2026-10-12
status: active
epic-key: open-to-unlock
task-id: TASK-2
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-2.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-2 서버가 구매 기록으로 리포트 표시를 판정하고 열어보기 요청에 열람 시각을 저장한 뒤에만 본문을 돌려준다

## 판정 요약

- 만드는 것: 스텁 여섯 개를 실제 구현으로 채운다. 제목·목차·본문 읽기(`report-content.ts`). 리포트 영역의 세 갈래 판정 `getReportView`(`report-view.ts`). 열어보기 서비스 `openReport`·`httpStatusOf`(`open-report.ts`). 요청을 받는 `POST /api/open-step/open`(`route.ts`). 지금 결과·궁합 페이지가 쓰는 narrate 호출을 감싼 리포트 원천(`report-content-source.ts`). 기존 페이지와 같은 접근 규칙(`report-access.ts`). 구조화된 리포트를 `{ title, sections }` 로 펴는 순수 함수 모듈 `report-sections.ts` 와 시험 일곱 파일을 새로 둔다. 영향 파일은 14개(수정 6·신규 8)이고 batch 는 9개다. 페이지·opengraph·서버 액션 연결은 TASK-4 몫이라 건드리지 않는다.
- 지금 판정할 것:
  1. 리포트 언어를 `ko` 로 고정한다. 원문은 ADR-0001 6절 `ReportContentSource.report(product, subjectId)` 와 task 2절이다. 이 시그니처에는 locale 이 없다. `getReportView`·`openReport` 와 요청 본문 `{ product, subjectId }` 에도 없다. 그런데 지금 페이지는 `buildLuckReport(readings, locale)`·`buildMatchReport(…, locale)` 로 언어별 본문을 만든다. ADR 이 비워 둔 곳이라 시그니처를 그대로 두고 `DEFAULT_LOCALE`(`ko`)로 만든다. 운영에서 켜진 locale 은 `ko` 하나뿐이다(`apps/web/i18n/config.ts` 의 `LOCALE_SETTINGS` 에서 나머지는 `enabled: false`). 그래서 지금은 보이는 회귀가 없다. 다른 locale 을 켜기 전에 포트를 고쳐야 한다(미결 사안 표).
  2. 구조화된 리포트를 섹션 문자열로 펴는 규칙을 새로 정한다. 원문은 ADR-0001 2절 "섹션 데이터는 `ReportContentSource` 포트로 읽는다"이고 `ReportSection` 은 `title`·`body` 문자열 둘이다. 기존 `LuckReport`(구간·전환점·`now`)와 `MatchReport`(축·타이밍·공통 색)는 그 모양이 아니다. 정한 규칙은 다음과 같다.
     - 새 문구를 만들지 않는다. 라벨은 지금 카드가 쓰는 `ui.premium.*` 와 `ui.fortune.ageRange` 문자열만 쓴다.
     - luck-deep: 제목은 `ui.premium.luckTitle`. 섹션은 열 해 구간마다 하나이고 제목은 `ageRange`(`{from}~{to}세`)뿐이다. 본문은 `overview` 다음에 `관계: …`·`일: …`·`재물: …`·`이 구간에 할 것: …`·`피할 것: …` 줄을 `\n` 으로 잇는다. 전환점이 있으면 마지막에 `운이 크게 바뀌는 나이` 섹션을 더한다.
     - match-deep: 제목은 `ui.premium.matchTitle`. 섹션 순서는 타이밍(값이 있을 때만)·축마다 하나·공통 색과 방향(값이 있을 때만)이다. 축 섹션의 제목은 `label` 이고 본문은 두 사람의 자리 줄과 `daily` 와 `이럴 때 할 말: …` 이다.
     - 시각에 따라 달라지는 값은 제목에 넣지 않는다. 구간의 `current` 표시와 `report.now` 는 현재 구간 본문의 첫 줄로 보낸다. 목차(`pre_open.toc`)와 연 뒤 제목이 같아야 해서다(AC-open-to-unlock-003). 궁합 타이밍 섹션은 아직 시각의 영향을 받는다(5절 R4).
     - 카드 장식인 `kind`·`tier` 와 영수증·`PaidBadge` 는 본문에 넣지 않는다. 연 뒤 표시는 `OpenedReport` 가 맡아 지금 카드 화면과 모양이 달라진다. UX 명세(UX-open-to-unlock-01·02 의 `opened`)가 정한 모양이라 여기서 되묻지 않는다.
  3. `openReport` 에 ADR-0001 2절 흐름에 없는 단계를 하나 더한다. 구매를 찾은 뒤 열람 시각을 저장하기 전에 `loadReportOutline` 으로 리포트가 있는지 본다. 없으면 `not_found`(404)이고 열람 시각을 저장하지 않는다. 이 단계가 없으면 결과를 지운 틈에 누른 구매자가 환불 기회만 잃고 볼 본문이 없다. 제목·목차만 읽으므로 본문 읽기 감시(`loadReportSections` 호출 수)에는 잡히지 않는다. 대신 리포트를 한 번 더 만드는 비용이 든다(5절 R3).
  4. 오류 매핑의 기본값을 정한다. 입력이 어긋나면 `invalid_input`(400). `canView` 가 false 면 `forbidden`(403). 구매가 없으면 `not_found`(404). `markOpened` 가 `not_openable` 이면 409. 접근 판정·구매 읽기·`markOpened`·본문 읽기가 던지면 모두 `store_failed`(500)로 답하고 서버 로그에 오류 메시지 한 줄만 남긴다. 본문은 로그에 싣지 않는다. 본문 읽기가 열람 시각 저장 뒤에 던지면 열람 시각은 남은 채 500 이 난다. 다시 누르면 `already_opened` 로 본문을 받는다. ADR 은 `store_failed` 를 저장 실패로만 적었고 나머지 던짐의 행선지를 비워 두었다.
  5. `getReportView` 는 저장소와 본문 읽기 오류를 삼키지 않고 그대로 던진다. `unchanged` 로 물러서면 기존 렌더가 본문을 내보낼 수 있어서다. 리포트가 없을 때만 `unchanged` 로 돌린다. 기존 페이지도 리포트가 없으면 아무것도 그리지 않는다.
  6. `getReportAccess` 는 스텁 머리 주석대로 채운다. 그 리포트의 대상(결과 또는 궁합과 두 결과)이 저장소에 있으면 true 다. 쿠키·소유자·구매 여부는 보지 않는다(TASK-0a 4절 대응표 · ADR-0001 2절 · 2026-10-11 사람 결정).
  7. task 2절 영향 모듈 목록 밖의 것을 더한다. 새 모듈 `report-sections.ts`(위 2)와 덧붙이는 export 셋 `ReportUnavailableError`(`report-content.ts`)·`viewKindOf`(`report-view.ts`)·`isOpenInput`(`open-report.ts`)이다. 기존 심볼의 이름·인자·반환 꼴은 바꾸지 않는다.
  8. 이 worktree 에는 TASK-7(약관 절)이 없다. 어느 batch 도 TASK-7 산출물에 기대지 않는다. 약관 절이 main 에 먼저 들어가야 한다는 순서(task 3절 · ADR-0003 배포 순서 2)는 머지 순서의 일이라 오케스트레이터가 지킨다.
- 남은 위험:
  - 다른 locale 을 켜는 순간 유료 본문이 한국어로 나간다(지금 판정할 것 1).
  - 실제 D1·Workers 에는 돌리지 않는다. 시험은 메모리 저장소와 모듈 대체로 본다. `node:fs` 동기 API 를 쓰는 파일 구현이 Worker 번들에 처음 실리는 시점이 이 task 다(TASK-1 문서 R5). 게이트 래퍼의 build 는 `next build` 뿐이라 batch 9 끝에서 `cf:build` 를 선택으로 돌린다. 샌드박스가 막으면 6절에 확인하지 못했다고 적고 TASK-8 체크리스트의 workerd 연기 테스트로 넘긴다.
  - V1~V3 인수 명령은 이 task 밖 TC 의 실패도 함께 낸다(화면 컴포넌트·페이지·환불·채우기·지표). 판정 대상은 TC-open-to-unlock-003·004·007·009·010·012·017 일곱 개다.
  - 페이지가 인라인으로 만드는 유료 본문과 원천이 만드는 본문은 같은 narrate 함수를 같은 인자로 부르는 복제다(5절 R2).
  - 연 뒤 `getReportView` 는 제목과 본문을 따로 읽어 리포트를 두 번 만든다(5절 R3).
  - V4 는 일회성 글자 검색이다. 영구 방어는 TASK-4 이후의 렌더 시험(TC-open-to-unlock-016·040)이 맡는다.
  - `verify_gate_mapping.py` 가 `GATE_MAPPING=skipped`(`skipped_format=1`)로 끝났다. task V 줄이 `V1 [integration]:` 꼴이라 스크립트가 V 항목을 읽지 못한 것이 사유다. 판정을 하지 않은 것이라 통과로 세지 않고 손으로 확인했다. 4절의 게이트 값은 unit·integration·static 뿐이고 V1~V5 가 모두 한 행 이상에 배정돼 있다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 켜는 locale 이 늘 때 유료 본문의 언어 | ADR-0001 6절 포트를 고치는 설계 단계(PO·설계) | `ReportContentSource.report`·`loadReport*`·`getReportView`·열어보기 요청 본문에 locale 을 더하고 요청이 locale 을 전하는 방식(본문 필드인지 경로인지)을 정한다. 정하기 전에는 `ko` 밖 locale 을 켜지 않는다 |

## 1. 가정·전제

- A1: UI task 도 결함 수정 task 도 아니다. 새 화면·뷰가 없어 컨테이너 대안 비교와 화면 명세 표와 근본 원인 표는 해당 없다. 스텁이 정한 심볼 이름·인자·반환 꼴(ADR-0001 6절)은 바꾸지 않는다. 더하는 것은 판정 요약 7 의 셋과 새 모듈 하나뿐이다.
- A2: 인수 시험이 모듈을 통째로 바꾸는 모양에 맞춘다. 시험 파일 머리가 `purchase-store` 모듈을 `getPurchaseStore` 하나만 든 객체로 바꾼다. `report-access` 는 `getReportAccess` 하나만 든 객체로 바꾸고 리포트 원천 모듈(`report-content-source`)은 `getReportContentSource` 하나만 든 객체로 바꾼다. 그래서 새 구현은 이 세 모듈에서 그 함수 하나만 런타임으로 가져온다. 나머지는 `import type` 으로만 가져온다. 열기 판정 규칙(`explainOpenMiss`)과 상품 판별(`isPremiumProduct`)은 대체되지 않는 `purchase-rules.ts` 에서 가져온다.
- A3: V4 는 글자 검색이다. `loadReportSections` 라는 낱말은 `report-content.ts`·`report-view.ts`·`open-report.ts` 세 파일(주석 포함)에만 쓴다. `report-content-source` 라는 낱말은 `report-content.ts` 에만 쓴다. 나머지 새 파일과 주석에는 이 두 낱말을 쓰지 않는다. `route.ts`·`report-access.ts`·`report-sections.ts`와 리포트 원천 모듈 자신의 머리 주석이 여기 든다. 시험 파일(`*.test.*`)은 검색에서 빠진다.
- A4: `openReport` 의 판정 순서는 입력 검증 → 접근 판정 → 구매 찾기 → 리포트 존재 확인 → 열람 시각 저장 → 본문 읽기다. 접근이 막힌 요청은 저장소를 읽지 않는다. 본문 읽기는 `markOpened` 가 `opened` 나 `already_opened` 를 돌려준 뒤에만 한다. 동시에 온 두 요청이 `opened` 와 `already_opened` 를 하나씩 받아도 둘 다 본문을 받는다(TC-open-to-unlock-010).
- A5: `getReportView` 의 세 갈래는 TASK-1 의 `explainOpenMiss` 순서 위에 얹는다. 열 수 있는 상태와 환불 처리 중(`refund_in_progress`)은 `pre_open` 이다. 열람 시각만 있는 상태(`already_opened`)는 `opened` 다. 결제 확인 전·구매 없음·환불됨은 `unchanged` 다. 이렇게 하면 `pre_open` 인 구매를 눌러 409 가 나는 경우가 환불 처리 중뿐이다. 환불 처리 중 표시와 열람 시각이 함께 있는 행(정상 경로에서는 생기지 않는다)도 보이는 쪽과 누르는 쪽이 같은 답을 낸다. 무료 기간 기록(`settled = 0`)은 결제 확인 전이라 `unchanged` 이고 기존 렌더가 지금처럼 본문을 낸다(PRD 5절).
- A6: 원천 `report(product, subjectId)` 는 지금 페이지가 하는 계산을 그대로 따른다. luck-deep 은 `getReading(id)` → `computeAll(input)` → `buildLuckReport(readings, 'ko')` 순서다. match-deep 은 `getMatch(id)` → 두 `getReading` → `computeAll` 둘 → `crossRead` 둘 → `matchRead` → `buildMatchProfile`(두 `buildProfile` 포함) → `buildMatchReport([...strengths, ...ordinary, ...frictions, ...neutral], crossA, crossB, readingsA, readingsB, nameA, nameB, 'ko')` 순서다. 이름은 `nickname ?? fallbackNames('ko').first` 와 `.second` 다. 결과나 궁합이 없거나 `buildLuckReport` 가 null(성별 없음)이면 null 이다. 페이지 코드는 건드리지 않는다.
- A7: 시험은 `apps/web/server/open-step/__tests__/<대상>.test.ts` 에 둔다(`docs/conventions.md` 2절). 인수 시험 파일(`test/acceptance/**`·`integration_test/acceptance/**`)은 고치지 않는다. `server-only` 대체는 인수 시험과 같은 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 로 건다. 원문 형은 대체 키가 어긋나 실패한다. 모듈 대체가 쓰는 변수는 `vi.hoisted` 로 만든다. 불러오기 사슬이 `@/lib/db`(→ `@opennextjs/cloudflare`)까지 닿는 시험은 닿는 모듈(`purchase-store`·`report-access`·리포트 원천 모듈·`@/lib/store`)을 인수 시험처럼 대체해 사슬을 끊는다. 기존 시험이 `../db` 를 통째로 대체하는 것과 같은 방식이다.
- A8: 게이트 칸. 이 프로젝트의 `integration` 은 Node 프로세스 안에서 서버 모듈을 메모리 저장소나 모듈 대체와 함께 부르는 시험이다(`context/TASK-0b.md` 1절 oracle 표 · TASK-1 문서 A10). 모킹 0개인 순수 함수 시험만 `unit` 으로 적는다.
- A9: 게이트와 테스트는 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base af64800` 한 줄로만 돌린다. 이 래퍼가 install·단위 테스트(acceptance 제외)·typecheck·lint·build 를 순서대로 돌리고 마지막 줄에 `GATE_VERIFY_RESULT=green|red` 를 낸다. 테스트 러너와 `tsc` 를 직접 부르지 않는다. 서브셸·파이프·리다이렉트로 감싸지도 않는다. 시험 파일을 골라 따로 돌리지 않는다. V1~V3 의 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 는 감싸지 않고 맨 그대로 부른다.
- A10: route handler 는 Next 16 문서(`apps/web/node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/route.md`)를 읽고 정했다. `route.ts` 는 HTTP 메서드(`POST`)와 segment config 만 내보낸다. 그래서 도우미 함수는 `route.ts` 에서 내보내지 않고 `isOpenInput` 을 `open-report.ts` 에 둔다. `POST` 핸들러는 기본이 동적이라 `dynamic` 설정을 더하지 않는다. 기존 route(`api/payment/return/...`)처럼 `Response` 만 쓴다.
- A11: 열어보기 요청의 접근은 기존에 그 리포트 본문을 볼 수 있던 사람과 같다. 링크를 가진 누구나 누를 수 있다(ADR-0001 2절·3절 둘째 행 · 2026-10-11 사람 결정). 이 task 는 접근 규칙을 바꾸지 않는다.

## 2. 영향 파일

3단계에서 Read 로 확인한 경로다. 수정 대상 여섯 개는 모두 실재하는 스텁이다. 신규 파일의 상위 폴더 `apps/web/server/open-step/` 는 실재하고 `__tests__/` 는 처음 만드는 폴더다. 이 저장소의 qmd 인덱스는 메인 체크아웃 기준이라 스텁 이후 파일이 잡히지 않아 Glob 과 Read 로 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/open-step/report-content.ts` | 수정 | `loadReportOutline`·`loadReportSectionTitles`·`loadReportSections` 몸체. 원천이 null 이면 던지는 `ReportUnavailableError` 추가. 개요에는 제목과 목차 두 칸만 남긴다 | read |
| `apps/web/server/open-step/__tests__/report-content.test.ts` | 신규 | 개요가 본문을 담지 않는 것. 제목 읽기가 목차와 같은 것. 리포트 없음의 null 빈값 처리 | read |
| `apps/web/server/open-step/report-view.ts` | 수정 | `getReportView` 세 갈래. 판정 함수 `viewKindOf` 추가 | read |
| `apps/web/server/open-step/__tests__/report-view.test.ts` | 신규 | 판정 순서 표(`viewKindOf`)와 `pre_open` 이 본문을 읽지 않는 것 | read |
| `apps/web/server/open-step/open-report.ts` | 수정 | `openReport`·`httpStatusOf` 몸체. 입력 검사 `isOpenInput` 추가 | read |
| `apps/web/server/open-step/__tests__/open-report.test.ts` | 신규 | 입력·접근·구매 판정 순서. 저장 실패 때 본문 읽기 0회. 리포트 없음과 본문 읽기 실패 | read |
| `apps/web/app/api/open-step/open/route.ts` | 수정 | 요청 본문을 읽어 `openReport`·`httpStatusOf` 에 잇는다. `POST` 하나만 내보낸다 | read |
| `apps/web/server/open-step/__tests__/open-route.test.ts` | 신규 | 본문이 JSON 객체가 아니거나 필드가 모자란 요청의 400 | read |
| `apps/web/server/open-step/report-sections.ts` | 신규 | `luckReportToContent`·`matchReportToContent` 순수 함수. 구조화된 리포트를 `ReportContent` 로 편다 | read |
| `apps/web/server/open-step/__tests__/report-sections.test.ts` | 신규 | 제목이 시각과 무관한 것. 값이 없을 때 섹션이 빠지는 것. 섹션 순서 | read |
| `apps/web/server/open-step/report-content-source.ts` | 수정 | `getReportContentSource()` 몸체. 저장된 결과·궁합을 읽어 narrate 의 기존 함수에 잇고 `report-sections.ts` 로 편다 | read |
| `apps/web/server/open-step/__tests__/report-content-source.test.ts` | 신규 | 결과·궁합·성별이 없으면 null 이고 있으면 제목과 섹션이 나오는 것 | read |
| `apps/web/server/open-step/report-access.ts` | 수정 | `getReportAccess()` 몸체. 대상이 저장소에 있는지만 본다 | read |
| `apps/web/server/open-step/__tests__/report-access.test.ts` | 신규 | 결과 없음·궁합 없음·궁합의 두 결과 중 하나 없음이 false | read |

**손대지 말 것**:

- `apps/web/app/[locale]/result/[id]/page.tsx`·`apps/web/app/[locale]/match/[id]/page.tsx`·두 `opengraph-image.tsx`·`apps/web/app/actions.ts`·`apps/web/app/api/payment/return/**`: 본문을 만드는 현재 호출부다. 연결은 TASK-4 몫이다. 이 task 는 그 호출이 쓰는 narrate 함수의 출력을 바꾸지 않고 감싸기만 한다.
- `packages/narrate/**`·`packages/axes/**`·`packages/match/**`·`packages/engines/**`: `buildLuckReport`·`buildMatchReport` 등의 출력이 바뀌면 지금 화면이 바뀐다.
- `apps/web/lib/purchase.ts`·`apps/web/lib/store.ts`·`apps/web/lib/db/**`: 결제 확인 전·환불됨·구매 없음의 `unchanged` 가 기대는 기존 규칙이다(PRD 5절).
- `apps/web/server/purchases/**`·`apps/web/server/time.ts`: TASK-1 산출이다. `PurchaseStore` 인터페이스를 바꾸지 않는다.
- `apps/web/server/open-step/guarded-routes.ts`: 목록에 `open-step-open` route handler 가 이미 들어 있다.
- `test/acceptance/**`·`integration_test/acceptance/**`: QA 소유 인수 시험이다. 고치지 않는다.

## 3. Commit 로드맵

크기 어림은 `생산 줄 / 시험 줄` 이다. 시험을 받는 batch 는 그 판정을 바꾼 batch 이고 시험 파일이 같은 batch 의 포함 파일에 들어 있다. 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base af64800` 이 `GATE_VERIFY_RESULT=green` 이어야 한다. 새 시험은 모두 `__tests__/*.test.ts` 라 이 래퍼의 단위 테스트 단계가 돈다. 래퍼는 acceptance 를 뺀다. 인수 명령은 batch 2·3·4·5 끝에서만 따로 돌린다.

순서는 안쪽 서비스(batch 1~5)를 먼저 채워 V1~V3 을 닫는 쪽으로 잡았다. 실제 원천(batch 6~8)과 접근 규칙(batch 9)은 뒤에 둔다. 그때까지 `getReportContentSource` 는 null 만 돌려주고 `getReportAccess` 는 늘 false 를 돌려준다. route 가 실수로 연결돼도 모든 요청이 거절되는 쪽으로 틀린다. 인수 시험은 두 모듈을 대체하므로 이 순서가 V1~V3 에 영향을 주지 않는다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 제목·목차·본문 읽기 (45 / 85) | `apps/web/server/open-step/report-content.ts`, `apps/web/server/open-step/__tests__/report-content.test.ts` | `report-content.test.ts`(V1. null 빈값. 본문이 개요 밖으로 안 나감). 게이트 래퍼 green |
| 2 | 리포트 영역의 세 갈래 판정 (55 / 120) | `apps/web/server/open-step/report-view.ts`, `apps/web/server/open-step/__tests__/report-view.test.ts` | `report-view.test.ts`(V1. 판정 순서 표. `pre_open` 의 본문 읽기 0회). 게이트 래퍼 green. 인수 명령에서 TC-open-to-unlock-003 통과 확인 |
| 3 | 열어보기 서비스의 판정과 저장 (75 / 120) | `apps/web/server/open-step/open-report.ts`, `apps/web/server/open-step/__tests__/open-report.test.ts` | `open-report.test.ts`(V2·V3. 입력 검증 null 빈값. 판정 순서. 저장 실패 때 본문 읽기 0회). 게이트 래퍼 green. 인수 명령에서 TC-open-to-unlock-004·009·010·012·017 통과. TC-open-to-unlock-007 은 `openReport` 단언까지 통과하고 route 단언에서 실패하는 것이 정상 |
| 4 | 리포트 없음과 본문 읽기 실패 처리 (25 / 60) | `apps/web/server/open-step/open-report.ts`, `apps/web/server/open-step/__tests__/open-report.test.ts` | `open-report.test.ts`(V3. 리포트 없음은 저장 전에 404. 본문 읽기 실패는 열람 시각을 남기고 500). 게이트 래퍼 green. 인수 명령에서 batch 3 의 통과 목록이 그대로인지 확인 |
| 5 | 열어보기 route (30 / 65) | `apps/web/app/api/open-step/open/route.ts`, `apps/web/server/open-step/__tests__/open-route.test.ts` | `open-route.test.ts`(V3. 잘못된 요청 본문의 400). 게이트 래퍼 green. 인수 명령에서 TC-open-to-unlock-007 통과(V1~V3 의 일곱 TC 모두 통과) |
| 6 | 구간별 리포트를 섹션으로 펴기 (60 / 70) | `apps/web/server/open-step/report-sections.ts`, `apps/web/server/open-step/__tests__/report-sections.test.ts` | `report-sections.test.ts`(V1. 제목이 시각과 무관. 전환점 없음의 null 빈값). 게이트 래퍼 green |
| 7 | 궁합 리포트를 섹션으로 펴기 (60 / 70) | `apps/web/server/open-step/report-sections.ts`, `apps/web/server/open-step/__tests__/report-sections.test.ts` | `report-sections.test.ts`(V1. 타이밍·공통 색 없음의 null 빈값. 섹션 순서). 게이트 래퍼 green |
| 8 | 저장된 결과·궁합을 읽는 리포트 원천 (75 / 95) | `apps/web/server/open-step/report-content-source.ts`, `apps/web/server/open-step/__tests__/report-content-source.test.ts` | `report-content-source.test.ts`(V1. 결과·궁합·성별 없음의 null 빈값). 게이트 래퍼 green |
| 9 | 접근 규칙과 마무리 확인 (35 / 70) | `apps/web/server/open-step/report-access.ts`, `apps/web/server/open-step/__tests__/report-access.test.ts` | `report-access.test.ts`(V3. 대상 없음과 두 결과 중 하나 없음이 false). 게이트 래퍼 green. V4 두 검색의 출력을 6절에 옮긴다. 선택: `cd apps/web && corepack pnpm cf:build` |

### batch별 구현 메모

- batch 1: 머리 주석의 "지금은 스텁이다" 문단과 `eslint-disable` 줄을 지운다. `getReportContentSource` 를 `./report-content-source` 에서 런타임으로 가져오고 타입 재내보내기 줄은 그대로 둔다. `ReportUnavailableError` 는 `Error` 를 확장하고 `product`·`subjectId` 칸을 가진다. 메시지는 한국어 한 줄이다. 내부 함수 `readReport(product, subjectId)` 가 `getReportContentSource().report(...)` 를 부르고 null 이면 이 오류를 던진다. `loadReportOutline` 은 `{ title: report.title, toc: report.sections.map(s => s.title) }` 새 객체만 돌려준다. `loadReportSectionTitles` 는 `(await loadReportOutline(...)).toc` 이다. `loadReportSections` 는 `report.sections.map(({ title, body }) => ({ title, body }))` 로 두 칸만 가진 사본을 돌려준다. 원천이 여분 칸을 실어도 밖으로 나가지 않는다. `loadReportSectionTitles` 와 `loadReportOutline` 은 `loadReportSections` 를 부르지 않는다. 호출 수 감시(TC-open-to-unlock-016·040)가 목차 읽기를 본문 읽기로 세지 않게 하려는 것이다. 시험(`report-content.test.ts`)은 `vi.hoisted` 로 만든 홀더를 원천 모듈 대체가 돌려주게 한다. 시나리오는 셋이다. (1) 섹션에 본문과 여분 칸이 있어도 개요 객체의 칸이 `title`·`toc` 둘뿐이고 직렬화에 본문 문장이 없다. `loadReportSectionTitles` 는 `toc` 와 엄격히 같다. (2) `loadReportSections` 는 `title`·`body` 두 칸만 가진 사본을 준다. (3) 원천이 null 이면 세 함수가 모두 `ReportUnavailableError` 로 reject 한다.
- batch 2: 머리 "스텁" 문단과 `eslint-disable` 를 지운다. `getPurchaseStore` 를 `@/server/purchases/purchase-store` 에서 가져온다. `explainOpenMiss` 는 `@/server/purchases/purchase-rules` 에서 가져오고 `loadReportOutline`·`loadReportSections`·`ReportUnavailableError` 는 `./report-content` 에서 가져온다(A2). `viewKindOf(purchase)` 는 `explainOpenMiss(purchase)` 결과로 정한다. null 이면 `pre_open` 이다. `result` 가 `not_openable` 이 아니면(`already_opened`) `opened` 다. `not_openable` 이면 사유가 `refund_in_progress` 일 때만 `pre_open` 이고 아니면 `unchanged` 다. `getReportView` 는 `deps?.store ?? getPurchaseStore()` 로 `findBySubject` 를 읽는다. `unchanged` 면 곧바로 돌려준다. `pre_open` 은 `loadReportOutline` 만 부른다. `opened` 는 `Promise.all([loadReportOutline, loadReportSections])` 로 제목과 섹션을 받는다. `ReportUnavailableError` 만 잡아 `{ kind: 'unchanged' }` 로 돌리고 그 밖 오류와 저장소 오류는 그대로 던진다(판정 요약 5). 시험은 두 층이다. 모킹 0개 표 `it.each`(`viewKindOf`)는 구매 없음·결제 확인 전·환불됨·환불됨+열람(채우기를 받은 환불 행)이 `unchanged` 이고 아무 시각 없음·환불 처리 중·환불 처리 중+열람이 `pre_open` 이고 열람만 있으면 `opened` 임을 본다. 메모리 저장소와 원천 대체를 쓰는 시나리오는 넷이다. (1) `pre_open` 이 `loadReportSections` 를 0회 부르고 `{ kind, product, subjectId, title, toc }` 를 낸다(`import * as content` 후 `vi.spyOn(content, 'loadReportSections')`). (2) `opened` 가 1회 부르고 섹션과 제목을 낸다. (3) 원천이 null 이면 `pre_open` 상태와 `opened` 상태 모두 `unchanged` 다. (4) 저장소가 던지면 `unchanged` 가 아니라 reject 된다(`failNext('findBySubject')`).
- batch 3: 머리 "스텁" 문단과 `eslint-disable` 를 지운다. 가져오는 것은 `getPurchaseStore`(A2)와 `isPremiumProduct`(`purchase-rules`)와 `systemClock`(`@/server/time`)과 `getReportAccess`(`./report-access`)와 `loadReportSections`(`./report-content`)다. `isOpenInput(value: unknown)` 은 객체이고 null 이 아니며 `isPremiumProduct(value.product)` 이고 `subjectId` 가 빈 문자열이 아닌 문자열일 때만 참이다. 여분 칸은 무시한다. `openReport` 는 `isOpenInput` 이 거짓이면 deps 를 만들기 전에 `invalid_input` 을 돌린다. 그다음 `deps ?? { store: getPurchaseStore(), clock: systemClock, access: getReportAccess() }` 를 만들고 `try` 안에서 A4 의 순서로 간다. `canView` 가 false 면 `forbidden` 이다. `findBySubject` 가 null 이면 `not_found` 다. `markOpened(purchase.id, clock.now())` 가 `not_openable` 이면 `not_openable` 이다. 아니면 `loadReportSections` 를 불러 `{ status: 'opened', sections }` 를 돌린다. `catch` 는 `console.error` 로 `[open-step] store_failed` 와 오류 메시지만 남기고 `store_failed` 를 돌린다. 오류 응답 객체는 `{ status: 'error', code }` 두 칸뿐이다. `httpStatusOf` 는 `opened` 200 · `invalid_input` 400 · `forbidden` 403 · `not_found` 404 · `not_openable` 409 · `store_failed` 500 이다. 시험(`open-report.test.ts`)은 `purchase-store`·`report-access`·원천 모듈을 대체하고 시나리오는 다섯이다. (1) 입력 검증 표(null·상품 칸 없음·상품 `other`·빈 `subjectId`·숫자 `subjectId`)가 `invalid_input` 이고 `canView` 호출이 0회다. (2) 접근 거부는 `findBySubject` 를 부르지 않고 `forbidden` 이다. (3) `canView` 가 던지면 `store_failed` 다. (4) 결제 확인 전 구매와 환불된 구매는 `not_openable` 이고 `loadReportSections` 0회와 `openedAt` null 이다. (5) `failNext('markOpened')` 이면 `store_failed` 이고 `loadReportSections` 0회와 `openedAt` null 이다.
- batch 4: 같은 두 파일에 이어서 더한다. 구매를 찾은 뒤 `markOpened` 앞에서 `loadReportOutline(product, subjectId)` 를 부르고 `ReportUnavailableError` 를 받으면 `not_found` 를 돌린다. 다른 오류는 바깥 `catch` 로 보내 `store_failed` 가 되게 한다. `loadReportSections` 가 던지는 경우는 바깥 `catch` 가 이미 맡는다. 시험은 둘이다. (1) 원천이 null 인 구매는 `not_found` 이고 `markOpened` 호출 0회와 `openedAt` null 이다. (2) `loadReportSections` 를 한 번 reject 하게 한(`vi.spyOn(...).mockRejectedValueOnce`) 요청은 `store_failed` 이고 `openedAt` 은 채워진 채 남는다. 다시 부르면 `opened` 와 같은 섹션을 준다.
- batch 5: `route.ts` 의 "스텁" 설명과 `eslint-disable` 를 지운다. 본문은 `const body: unknown = await request.clone().json().catch(() => null)` 로 읽는다. 원본 `request` 의 본문을 남겨 `canView` 가 요청을 쓸 수 있게 하려는 것이다. `isOpenInput(body)` 면 `openReport(body, request)` 를 부르고 아니면 `{ status: 'error', code: 'invalid_input' }` 를 결과로 둔다. 응답은 `Response.json(result, { status: httpStatusOf(result) })` 다. 내보내는 것은 `POST` 하나다(A10). 시험은 `isOpenInput` 이 걸러야 하는 요청 셋이다. 본문이 JSON 이 아님(`'{'`)과 JSON 이지만 객체가 아님(`'null'`)과 객체인데 `subjectId` 가 없음이다. 셋 모두 400 에 `{ status: 'error', code: 'invalid_input' }` 이고 `sections` 칸이 없다. 대체 모듈은 batch 3 의 세 모듈과 `server-only` 다. 정상 요청은 인수 시험 TC-open-to-unlock-007 이 본다.
- batch 6: `luckReportToContent(report, ui)` 만 만든다. 파일 머리에 판정 요약 2 의 규칙을 적는다. `LuckReport`·`UiMessages` 는 `import type` 으로 가져오고 `ReportContent` 는 `./report-content` 에서 `import type` 으로 가져온다. `fmt` 는 `@/i18n/format` 에서 가져온다. 이 파일에는 `loadReportSections`·`report-content-source` 낱말을 쓰지 않는다(A3). 섹션 본문의 줄은 `ui.premium.relation|work|wealth|todo|avoid` 라벨을 읽어 `라벨: 값` 으로 쓴다(카드와 같은 순서). 현재 구간(`current`)이고 `report.now` 가 있으면 그 문장이 본문 첫 줄이다. 전환점은 `fmt(ui.premium.turningAge, { age })` 와 `note` 를 한 줄에 잇는다. 시험은 모킹 0개이고 `getMessages('ko').ui` 로 사전을 읽는다. 시나리오는 셋이다. (1) `current` 표시가 바뀌어도 섹션 제목 목록이 같고 각 제목이 `ageRange` 꼴이다. (2) 현재 구간 본문만 `report.now` 로 시작한다. (3) 전환점이 비면 마지막 섹션이 구간이고 있으면 `turningTitle` 섹션이 마지막에 하나 더 붙는다.
- batch 7: 같은 두 파일에 `matchReportToContent(report, ui)` 를 더한다. 섹션 순서는 타이밍(`report.timing` 이 있을 때. 제목 `ui.premium.timing`)과 축 섹션들과 공통 색과 방향(`report.shared` 가 있을 때. 제목 `sharedTitle`)이다. 축 섹션의 제목은 `label` 이고 본문은 `stance` 를 `이름: 자리` 줄로 쓴 뒤 `daily` 와 `이럴 때 할 말: …` 을 잇는다. 공통 색 섹션의 본문은 `색: …`·`방향: …`·`note` 줄이다. `kind`·`tier` 는 본문에 넣지 않는다. 시험은 둘이다. (1) 타이밍과 공통 색이 있으면 타이밍·축들·공통 색 순서이고 둘 다 null 이면 축 섹션만 남는다. (2) 모든 섹션의 `body` 가 비어 있지 않다.
- batch 8: 리포트 원천 모듈 머리의 "스텁" 설명을 고친다. 앱 코드는 `report-content.ts` 만 이 모듈을 부른다는 문장은 모듈 이름 없이 쓴다(A3). 가져오는 것은 `computeAll`(`@crossfate/engines`)과 `crossRead`(`@crossfate/axes`)와 `matchRead`(`@crossfate/match`)와 `buildLuckReport`·`buildMatchReport`·`buildMatchProfile`·`buildProfile`·`fallbackNames`(`@crossfate/narrate`)와 `getReading`·`getMatch`(`@/lib/store`)와 `DEFAULT_LOCALE`(`@/i18n/config`)와 `getMessages`(`@/i18n/messages`)와 `report-sections.ts` 의 두 함수다. `report(product, subjectId)` 는 상품으로 나눠 A6 의 계산을 그대로 하고 결과를 `luckReportToContent`/`matchReportToContent` 로 편다. 인터페이스(`ReportSection`·`ReportContent`·`ReportContentSource`)와 `getReportContentSource()` 시그니처는 그대로다. 시험은 `@/lib/store` 만 대체하고 실제 엔진과 narrate 를 쓴다. 성별이 있는 `BirthInput` 은 `packages/engines/src/types.ts` 와 기존 시험의 입력 꼴을 읽어 쓴다. 시나리오는 넷이다. (1) 결과가 없으면 null 이다. (2) 성별이 없는 결과는 null 이다. (3) 성별이 있는 결과는 제목이 `ui.premium.luckTitle` 이고 섹션이 하나 이상이며 본문이 모두 비어 있지 않다. (4) 궁합이 없거나 두 결과 중 하나가 없으면 null 이고 모두 있으면 제목이 `matchTitle` 이고 섹션이 하나 이상이다. 200줄을 넘기면 상품별로 두 batch 로 나눈다.
- batch 9: `report-access.ts` 의 "스텁" 문단을 고친다. `canView(product, subjectId)` 는 luck-deep 이면 `getReading(subjectId) !== null` 이다. match-deep 이면 `getMatch(subjectId)` 가 있고 그 `a`·`b` 의 `getReading` 이 둘 다 있을 때만 true 다. `request` 인자는 쓰지 않는다. 시험은 `@/lib/store` 를 대체하고 `it.each` 다섯 줄이다. 결과 있음 true. 결과 없음 false. 궁합 없음 false. 궁합은 있고 한쪽 결과가 없음 false. 궁합과 두 결과 모두 있음 true. 끝으로 V4 두 검색을 돌려 출력을 6절에 옮긴다. `rg` 를 재귀로 못 돌리게 막는 환경이면 Grep 도구로 같은 패턴을 `apps/web` 에 돌려 같은 결과를 옮긴다. 마지막으로 `cf:build` 를 선택으로 돌린다.

## 4. 검증 매핑

task 파일의 V1~V5 를 빠짐없이 옮겼다. 마지막 열은 V 문구 그대로다. 게이트 칸 근거는 가정 A8 이다. V1~V3 의 인수 명령은 batch 2·3·4·5 에서 감싸지 않고 맨 그대로 부른다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 2 | integration | `integration_test/acceptance/open-to-unlock/report-view.test.ts` 의 TC-open-to-unlock-003. 상품마다 결제 확인 전·환불됨·구매 없음은 `unchanged` 이고 환불 처리 중은 `pre_open` 이다. 인수 명령 `corepack pnpm test test/acceptance integration_test/acceptance` 에서 통과 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004 가 통과한다. 결제 확인 전·환불됨·구매 없음이 `unchanged`, 환불 처리 중이 `pre_open`, `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목 세 배열이 엄격히 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V1 | 2 | unit | `apps/web/server/open-step/__tests__/report-view.test.ts` 의 `viewKindOf` 표. 구매 없음·결제 확인 전·환불됨·환불됨+열람은 `unchanged` 이고 아무 시각 없음·환불 처리 중·환불 처리 중+열람은 `pre_open` 이고 열람만 있으면 `opened` 다. 모킹 0개 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004 가 통과한다. 결제 확인 전·환불됨·구매 없음이 `unchanged`, 환불 처리 중이 `pre_open`, `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목 세 배열이 엄격히 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V1 | 1 | integration | `__tests__/report-content.test.ts`. 개요 객체의 칸이 `title`·`toc` 둘뿐이고 직렬화에 본문 문장이 없다. `loadReportSectionTitles` 는 `toc` 와 엄격히 같다. 원천이 null 이면 세 함수가 `ReportUnavailableError` 로 reject 한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004 가 통과한다. 결제 확인 전·환불됨·구매 없음이 `unchanged`, 환불 처리 중이 `pre_open`, `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목 세 배열이 엄격히 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V1 | 3 | integration | `report-view.test.ts` 의 TC-open-to-unlock-004. `getReportView` 의 `pre_open` 과 `loadReportSectionTitles` 와 `openReport` 뒤 `getReportView` 의 `opened` 에서 세 제목 배열이 엄격히 같고 `JSON.stringify(pre_open)` 에 금지 문장이 0건이다. `openReport` 가 batch 3 에서 채워져야 통과한다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004 가 통과한다. 결제 확인 전·환불됨·구매 없음이 `unchanged`, 환불 처리 중이 `pre_open`, `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목 세 배열이 엄격히 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V1 | 6, 7 | unit | `__tests__/report-sections.test.ts`. 실제 원천이 만드는 섹션 제목이 시각 표시(`current`)에 따라 달라지지 않는다. 전환점·타이밍·공통 색이 없으면 그 섹션이 빠져 섹션 개수가 데이터로만 정해진다. 모킹 0개 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004 가 통과한다. 결제 확인 전·환불됨·구매 없음이 `unchanged`, 환불 처리 중이 `pre_open`, `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목 세 배열이 엄격히 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V1 | 8 | integration | `__tests__/report-content-source.test.ts`. 결과 없음·성별 없음·궁합 없음·두 결과 중 하나 없음은 null 이라 `pre_open` 목차를 만들지 않는다. 성별이 있는 결과와 궁합은 제목과 섹션을 낸다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004 가 통과한다. 결제 확인 전·환불됨·구매 없음이 `unchanged`, 환불 처리 중이 `pre_open`, `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목 세 배열이 엄격히 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 3 | integration | `integration_test/acceptance/open-to-unlock/open-report-success.test.ts` 의 TC-open-to-unlock-009·010. 두 번째 요청은 `already_opened` 와 처음 시각을 지키고 본문을 준다. 동시에 온 두 요청은 모두 `opened` 와 같은 섹션을 받고 열람 시각 하나가 남는다 | 같은 명령에서 TC-open-to-unlock-007·009·010 이 통과한다. `openReport` 와 route handler 가 요청 전후 시각 사이의 `openedAt` 을 저장하고 200·`{ status: 'opened', sections }` 를 내며, 두 번째·동시 요청이 열람 시각을 바꾸지 않고 본문을 준다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 5 | integration | 같은 파일의 TC-open-to-unlock-007. `openReport` 와 `POST` 둘 다 요청 전후 시각 사이의 `openedAt` 과 200·`{ status: 'opened', sections }` 를 낸다. `POST` 단언은 batch 5 에서 통과한다 | 같은 명령에서 TC-open-to-unlock-007·009·010 이 통과한다. `openReport` 와 route handler 가 요청 전후 시각 사이의 `openedAt` 을 저장하고 200·`{ status: 'opened', sections }` 를 내며, 두 번째·동시 요청이 열람 시각을 바꾸지 않고 본문을 준다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 3 | integration | `__tests__/open-report.test.ts`. `markOpened` 가 던지는 요청에서 `loadReportSections` 호출이 0회이고 `openedAt` 이 null 이다. 열람 시각을 저장한 뒤에만 본문을 읽는다는 확인이다 | 같은 명령에서 TC-open-to-unlock-007·009·010 이 통과한다. `openReport` 와 route handler 가 요청 전후 시각 사이의 `openedAt` 을 저장하고 200·`{ status: 'opened', sections }` 를 내며, 두 번째·동시 요청이 열람 시각을 바꾸지 않고 본문을 준다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 3 | integration | `integration_test/acceptance/open-to-unlock/open-report-failure.test.ts` 의 TC-open-to-unlock-012·017. 저장 실패는 `store_failed`·500·직렬화에 본문 0건·`openedAt` null 이고 다시 부르면 열린다. 다섯 코드가 400·403·404·409·500 이고 `sections` 칸이 없다 | 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 저장 실패가 `store_failed`·500·본문 0건·`openedAt` null 이고, 다섯 오류 코드가 차례로 400·403·404·409·500 이며 모두 `sections` 칸이 없다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 3, 4 | integration | `__tests__/open-report.test.ts`. 입력 검증 표는 `invalid_input` 이고 접근 판정 호출이 0회다. 접근 거부는 저장소를 읽지 않는다. 접근 판정이 던지면 `store_failed` 다. 결제 확인 전·환불된 구매는 409 에 본문이 없다. 리포트가 없으면 저장 전에 404 다. 본문 읽기가 던지면 `store_failed` 이고 열람 시각은 남아 다시 누르면 열린다 | 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 저장 실패가 `store_failed`·500·본문 0건·`openedAt` null 이고, 다섯 오류 코드가 차례로 400·403·404·409·500 이며 모두 `sections` 칸이 없다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 5 | integration | `__tests__/open-route.test.ts`. 본문이 JSON 이 아닌 요청과 JSON 이지만 객체가 아닌 요청과 `subjectId` 가 없는 요청은 400 `invalid_input` 이고 `sections` 칸이 없다 | 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 저장 실패가 `store_failed`·500·본문 0건·`openedAt` null 이고, 다섯 오류 코드가 차례로 400·403·404·409·500 이며 모두 `sections` 칸이 없다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 9 | integration | `__tests__/report-access.test.ts`. 403 의 실제 판정인 `getReportAccess().canView` 는 결과 없음·궁합 없음·궁합의 두 결과 중 하나 없음이면 false 이고 모두 있으면 true 다 | 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 저장 실패가 `store_failed`·500·본문 0건·`openedAt` null 이고, 다섯 오류 코드가 차례로 400·403·404·409·500 이며 모두 `sections` 칸이 없다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V4 | 9 | static | batch 9 끝에서 task V 원문의 두 명령을 그대로 돌린다. 첫째 출력의 위치가 `report-content.ts`(정의)·`report-view.ts`·`open-report.ts` 세 파일뿐이고 둘째 출력이 `report-content.ts` 한 파일뿐인지 본다. 두 출력을 6절에 옮겨 PR 본문에 싣는다. 이 검색은 일회성 명령이다. 영구 방어는 TC-open-to-unlock-016·040(TASK-4 이후)이 맡는다 | `rg -n "loadReportSections" apps/web --glob '!**/*.test.*'` 의 호출 위치가 `report-content.ts`(정의)·`report-view.ts`·`open-report.ts` 뿐이고, `rg -n "report-content-source" apps/web --glob '!**/*.test.*'` 의 import 가 `report-content.ts` 하나뿐이다(ADR-0001 리스크 표 첫째 행). 두 출력을 PR 본문에 싣는다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V5 | 1~9 | static | 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base af64800` 의 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다. 래퍼가 install·단위 테스트(acceptance 제외)·typecheck·lint·build 를 순서대로 돈다. 래퍼를 파이프·리다이렉트·서브셸로 감싸지 않는다. batch 9 끝의 결과를 V5 의 증거로 쓴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 그대로 인용 --> |

## 5. 리스크·트레이드오프

- R1 리스크: 다른 locale 을 켜면 유료 본문이 한국어로 나간다(판정 요약 1). 대응: 지금은 `ko` 만 켜져 있어 보이는 회귀가 없다. 미결 사안 표에 올려 포트를 고치기 전에는 켜지 않게 한다. 원천 한 곳(`report-content-source.ts`)만 `DEFAULT_LOCALE` 을 쓰므로 포트 개정이 들어오면 인자 하나가 늘 뿐이다.
- R2 리스크: 궁합 본문을 만드는 계산(프로필 → 리포트)이 페이지와 원천에 복제돼 한쪽만 고치면 어긋난다. 대응: 원천은 페이지와 같은 narrate 함수를 같은 인자로 부른다(A6). 이 task 는 narrate 함수의 출력을 바꾸지 않는다. TASK-4 가 연 뒤 표시를 원천으로 바꾸면 유료 본문을 만드는 길이 원천 하나로 모이고 페이지에는 결제 전 미리보기(첫 구간·첫 축)만 남는다. 그 task 의 렌더 시험(TC-open-to-unlock-011·041)이 열린 구매의 본문 문장이 나오는지 확인한다.
- R3 리스크: 리포트를 만드는 비용이 늘어난다. 연 뒤 `getReportView` 는 제목과 섹션을 따로 읽어 리포트를 두 번 만든다. ADR 6절의 읽기 함수에는 제목과 섹션을 한 번에 주는 함수가 없다. `openReport` 도 존재 확인으로 제목을 한 번 더 읽는다. 대응: 열기를 누르는 한 번과 열린 리포트를 다시 방문할 때만 해당한다. Workers CPU 한도는 `wrangler.jsonc` 에 30초로 잡혀 있다. 부담이 보이면 읽기 함수에 요청 범위 캐시(`react` 의 `cache`)를 거는 후속 개선으로 푼다. 이 task 에서는 하지 않는다.
- R4 리스크: 궁합 타이밍 섹션은 데이터가 아니라 "지금 대운이 있는가"에 따라 있다가 없다가 할 수 있다(`timingNote` 는 `currentLuck` 이 없으면 null). 사용자가 목차를 본 뒤 대운이 시작되는 바로 그 순간에 열면 연 뒤 제목이 목차보다 하나 많다. 대응: 대운이 시작되는 나이 경계의 한 순간에만 생긴다. 구간의 `current` 표시와 `report.now` 는 제목에 넣지 않아 이 문제를 키우지 않았다(판정 요약 2). 타이밍을 항상 같은 섹션의 본문으로 접으면 완전히 없앨 수 있으나 읽는 순서가 어색해져 받아들인다.
- R5 리스크: 파일 구현이 `node:fs` 동기 API 를 import 하는 모듈(`purchase-store.ts` → `file-purchase-store.ts`)이 route handler 를 거쳐 Worker 번들에 처음 실린다(TASK-1 문서 R5). 대응: 정적 import 자체는 기존 `lib/db/index.ts` 가 `file.ts` 를 불러 이미 같은 방식으로 싣고 있다. D1 바인딩이 있는 운영에서는 파일 구현이 만들어지지 않는다. 게이트 래퍼 build 는 `next build` 라 이 번들을 보지 못한다. batch 9 에서 `cf:build` 를 선택으로 돌린다. 못 돌리면 TASK-8 체크리스트의 `cf:preview` 연기 테스트에 맡긴다. 이 task 의 route 는 아직 페이지 어디에서도 불리지 않는다.
- R6 리스크: 이 task 가 머지되면 main 에 동작하는 열어보기 route 가 들어간다. 약관 절(TASK-7)보다 먼저 운영에 나가면 ADR-0003 의 청약철회 고지 순서를 어긴다. 대응: task 3절이 TASK-7 선행을 정했고 이 문서의 어떤 batch 도 TASK-7 코드에 기대지 않는다. 순서는 머지 때 오케스트레이터가 지킨다. task N절에 적힌 대로 이 task 머지 뒤의 main 은 배포 순서 2(약관 절만 담은 배포)에 쓰지 않는다. 페이지를 연결하기 전에는 route 를 누르는 화면이 없고 `getReportAccess` 는 batch 9 전까지 늘 false 라 닫혀 있다.
- R7 리스크: 공용 심볼 fan-in. graphify skip 사유: `.planning/graphify-out/graph.json` 이 이 worktree 에 없다(`graphify explain` 이 "graph file not found" 로 끝남). 대신 Grep 으로 호출처를 세었다(2026-10-12 기준). 같은 패턴이 스텁 파일 여섯 곳을 잡아 대조군이 됐다. 수정하는 심볼 `getReportView`·`openReport`·`httpStatusOf`·`getReportAccess`·`getReportContentSource`·`loadReportOutline`·`loadReportSectionTitles`·`loadReportSections` 와 `POST` 의 앱 코드(시험 제외) 호출처는 0이다. `apps/web` 에서 매칭된 파일이 모두 이 task 가 고치는 스텁이었다. 시험 호출처는 `test/acceptance` 의 5개 파일과 `integration_test/acceptance` 의 11개 파일이고 모두 지금 시그니처를 그대로 쓴다. 호출처가 5개를 넘지만 시그니처를 바꾸지 않고 덧붙이기만 해서 호환성 전략이 따로 필요 없다. 덧붙이는 export 셋은 새로 내보내는 것이라 기존 호출처가 없다.
- R8 리스크: 모듈 대체 시험이 구현의 import 모양에 묶인다(A2). 구현이 대체되는 세 모듈에서 함수 하나 말고 값을 더 가져오면 인수 시험이 `undefined` 로 실패한다. 대응: 3절의 batch 1~5 구현 메모가 가져오는 이름을 정해 두었고 각 batch 의 인수 명령 확인이 이것을 바로 잡아낸다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 증발한다.
비어 있으면 `_N/A_` 로 채우지 않는다. 비어 있다는 것 자체가 자가검증이 돌지 않았다는 신호다.
`V 대조` 칸에는 V별 충족 여부와 실제로 돌린 게이트를 적는다. 배정을 바꿨으면 그 사유를 괄호로 덧붙인다.
`테스트` 칸에는 `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:` 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다.
조건부로 더 적는 것은 `skills/impl-worker/SKILL.md` 가 정한다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 이 batch 행 충족 · integration `apps/web/server/open-step/__tests__/report-content.test.ts` · `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base af64800` 마지막 줄 `GATE_VERIFY_RESULT=green`. 개요는 `title`·`toc` 둘뿐이고 직렬화에 본문 문장이 없다. 제목 읽기는 목차와 엄격히 같다. 원천이 null 이면 개요 읽기·본문 읽기가 `ReportUnavailableError` 로 거절된다. V1 전체의 인수 명령(TC-open-to-unlock-003·004)은 batch 2·3 몫이라 이 batch 에서 돌리지 않았다.<br>V5 이 batch 분 충족 · 같은 래퍼 green (install·test·typecheck·lint·build 다섯 단계 모두 ok) | skip: graphify MCP 연결이 끊겼고 이 worktree 에 `.planning/graphify-out/graph.json` 이 없다. 대신 Grep 으로 호출처를 셌다. `loadReportOutline`·`loadReportSectionTitles`·`loadReportSections` 의 앱 코드 호출처는 0건이다(`report-view.ts`·`open-report.ts` 는 스텁 머리 주석에서 이름만 언급). 세 함수의 이름·인자는 그대로이고 새로 내보내는 것은 `ReportUnavailableError` 하나라 caller 전수 수정은 필요 없다 | 판별자: `report-content.ts` 에서 `ReportUnavailableError\|readReport\|getReportContentSource` 매칭이 구현에서 9건, 스텁으로 되돌리면 0건. 되돌린 래퍼는 red 이고 그때 새 시험 6건(거절 시험이 3행일 때) 중 5건이 실패했다(`promise resolved "[]" instead of rejecting` 거절 3건, 목차 기대 `["0~9세","10~19세"]` 대 `[]` 1건, 본문 읽기 결과가 빈 배열 1건). 개요 본문 비노출 시험은 빈 스텁이 본문을 내지 않아 통과하므로 따로 누출 변이를 넣었다. `loadReportOutline` 이 `sections: report.sections` 를 더 담고 `loadReportSections` 가 복사 없이 `report.sections` 를 돌려주게 하면(판별자: 그 파일에서 `sections: report` 1건) 시험 2건이 실패했다(직렬화에 `FIRST_BODY` 포함, 본문 읽기 결과에 `hidden` 칸 포함). Edit 로 복구한 뒤 래퍼 green 이고 tree 해시가 첫 green 과 같았다(`2096100f`). 첫 green 은 거절 시험 3행짜리였고 최종 green(`09747da6`)은 거절 2행으로 줄인 뒤의 것이다 | - 테스트: `apps/web/server/open-step/__tests__/report-content.test.ts` ← V1 — 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 2·화면 동작 3 (개요 본문 비노출·제목 읽기와 목차 일치·본문 읽기 두 칸 복사를 열기 전에 무엇이 보이는지 가르는 노출 판정으로 분류)<br>- 테스트 이름: 제목 5개 대조(describe 1개 포함 6개), 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 1개 삭제 — 제목 읽기의 null 거절은 개요 읽기를 그대로 부르는 한 줄이라 개요 거절 케이스와 같은 변이를 잡고 같은 방향 3행째라 뺐다(구현 메모의 시나리오 3 은 세 함수였다)<br>- 주석 문체: 직역·의인화·자리 0건 |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |
| 9 | | | | |

## N. Notes

- 이 문서는 무인 실행에서 되묻지 않고 썼다. 흔히 쓰는 선택을 한 자리는 판정 요약 "지금 판정할 것" 1~8 에 모았다. 1(ko 고정)과 3(존재 확인 단계 추가)은 ADR-0001 2절·6절이 비워 둔 곳을 메운 것이라 ADR 을 고치지 않고 갈 수 있다. 그래도 사람이 먼저 보고 batch 를 시작하는 편이 안전하다. 무인 PR 이면 draft 로 보낸다(SKILL 절차 4의 0번 항목).
- 탐색 기록: qmd 인덱스가 메인 체크아웃 기준이라 스텁 이후 파일이 잡히지 않았다. 스텁 여섯 개는 Glob 과 Read 로 실재를 확인했다. 결과·궁합 페이지의 본문 생성 호출부는 qmd 로 위치를 찾고 worktree 파일을 Read 해 계산 순서를 옮겼다(`result/[id]/page.tsx` 55~81행 · `match/[id]/page.tsx` 48~125행).
- 활성 locale 근거: `apps/web/i18n/config.ts` 의 `LOCALE_SETTINGS` 에서 `ko` 만 `enabled: true` 다. 미리보기 빌드의 `NEXT_PUBLIC_PREVIEW_LOCALES` 는 운영에 주지 않는다고 그 파일이 적는다.
- 후보 단일성: 영향 파일 여섯은 task 2절이 이름을 직접 지정했고 스텁이 실재함을 Read 로 확인했다. 후보가 둘 이상인 파일이 없어 graphify `path`/`explain` 근거가 필요한 자리가 없다.
- 이 task 는 살아있는 문서(`docs/architecture.md`·`docs/conventions.md`)를 고치지 않는다. 시험 위치 규약에 `apps/web/server/**/__tests__/` 가 더해졌다는 점(TASK-1 부터)은 `/document-release` 후보로 남긴다.
- `verify_gate_mapping.py` 결과(2026-10-12): `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only`. 사유와 손 확인은 판정 요약 "남은 위험" 마지막 줄에 있다.
- 착수 지점: af64800
