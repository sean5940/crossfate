<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-14
last-reviewed: 2026-10-14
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

# Impl: TASK-2 서버가 연 match-deep 에만 궁합 유료 항목을 읽어 돌려주고 결제 기록이 없는 브라우저의 열어보기도 같은 판정으로 받는다

## 판정 요약

- 만드는 것: 스텁인 `getMatchPaidItemsSource()` 를 궁합 페이지가 점수·카드·조언을 계산하던 길에 붙인 어댑터로 채운다(`match-paid-items-source.ts`). 그 값을 `loadMatchPaidItems`(`report-content.ts`)·`getReportView` 의 연 뒤 갈래(`report-view.ts`)·`openReport` 성공 결과(`open-report.ts`)로 잇는다. 열기 전 뷰와 오류 결과에는 `paidItems` 칸이 없는 지금 꼴을 그대로 둔다. `report-access.ts` 는 읽어 보니 쿠키·소유자를 이미 안 봐서 고치지 않는다. 결제 기록이 없는 브라우저의 열어보기는 이 판정이 그대로 받는다. 영향 파일은 10개(수정 8 신규 2)이고 그 가운데 2개는 조건부다. batch 는 6개다. 화면은 바꾸지 않는다. `ReportArea`·`OpenStepReport` 가 `paidItems` 를 아직 읽지 않아(파일 주석) 연 뒤에도 보이는 것이 같다. 그래서 디자인/UI 명세 표를 만들지 않는다.
- 지금 판정할 것:
  1. 기존 궁합 계산을 `MatchPaidItems` 로 옮기는 대응을 정했다(원문: task 2절 첫 항목 「대응은 TASK-0a PR 대응표를 따른다」 와 `context/TASK-0a.md` 4.2 표 끝에서 둘째 행). 궁합 페이지(`app/[locale]/match/[id]/page.tsx`)가 그리는 값과 `MatchProfile`(`packages/narrate/src/matchProfile.ts`)에서 뽑았다. 오케스트레이터가 PR #71 본문 대응표 R13(「`cards` 가 `strengths` 다음 `frictions` 순이고 `advice` 는 배열을 합친 문자열이다. 기존 번호 목록 모양을 살리는 방법은 궁합 어댑터 작업이 정한다」)과 같은 방향임을 확인했다. `score` 는 `profile.score` 다. `cards` 는 `profile.strengths` 마다 `{ kind: 'strength', text: headline }` 을 먼저 두고 이어서 `profile.frictions` 마다 `{ kind: 'friction', text: headline }` 을 둔다. `headline` 은 카드의 결론 한 줄이다. 순서는 UX-open-to-unlock-02 opened 가 「강점 카드, 부딪힘 카드」 순으로 적은 것을 따른다. `advice` 는 `profile.advice`(최대 셋)를 줄바꿈(`\n`) 하나로 이은 한 문자열이고 없으면 빈 문자열이다. 대응표가 번호 목록 모양을 살리는 방법을 이 task 에 맡겼다. 공백으로 이으면 조언 사이 경계가 사라져 화면이 목록을 되살릴 수 없다. 그래서 줄바꿈으로 경계를 남기고 목록으로 그리는 일은 표시 컴포넌트(TASK-3)가 한다. `ordinary`·`neutral` 은 담지 않는다(`MatchCard.kind` 가 두 값뿐이다, ADR-0001 6절).
  2. 궁합 이름표 `getMatchPaidItemsLabels` 채움(batch 6)을 이 task 에 넣는다. 원문 위치: task 2절 영향 모듈 목록에 없고 task V3 는 TC-open-to-unlock-012·017 통과를 요구한다. 두 TC 는 첫 줄에서 `getMatchPaidItemsLabels('ko')` 의 네 칸이 채워졌는지 본다. 이 함수는 지금 네 칸이 모두 빈 문자열인 스텁이다(`messages.ts`). 어댑터를 아무리 채워도 두 TC 는 red 라서 V3 는 이 채움 없이는 받을 수 없다. 읽는 곳은 기존 사전 `ui.match` 의 키(`strengthsTitle`·`frictionsTitle`·`adviceTitle`·`lockedEyebrow`·`points`)라 사전에 새 키를 더하지 않는다. 점수 틀은 `lockedEyebrow` + ` {score}` + `points` 로 이어 `궁합 점수 {score}점` 꼴을 만든다. 이 함수를 다른 task 가 맡아 이미 채웠다면 batch 6 은 건너뛴다(미결 사안 2행).
  3. 열어보기가 열람 시각을 저장한 뒤 본문이나 궁합 유료 항목을 읽다 던지면 `store_failed` 로 답하고 열람 시각은 남긴다. 다시 누르면 `already_opened` 로 둘 다 받는다. 첫 판 본문 읽기와 같은 규칙을 궁합 유료 항목에도 그대로 적용한 것이다(`open-report.ts` 머리 주석).
  4. 접근 규칙 코드(`report-access.ts`)는 바꾸지 않는다. `canView` 가 이미 `request` 인자를 읽지 않는다. `apps/web/server/` 아래 비테스트 코드에는 `isOwner`·`cookies(`·결제한 브라우저를 알아보는 이름(`paying_browser`·`payingBrowser`·`isPayer`·`payerOnly`·`buyer_token` 등)이 한 건도 없다(Grep, 2026-10-14). 걷을 장치가 없으므로 task 2절의 「그 판정과 거절 오류를 걷는다」 는 해당하지 않는다. 지킴은 TC-open-to-unlock-010·045(세션 O 가 실제 `getReportAccess()` 로 통과)가 맡는다.
  5. 어댑터의 문장 언어는 `DEFAULT_LOCALE`(`ko`)로 고정한다. 원천 포트 `items(subjectId)` 에 locale 이 없다(ADR-0001 6절). `report-content-source.ts` 도 같은 이유로 이미 `ko` 로 고정돼 있다. 운영에서 켜진 locale 은 `ko` 하나뿐이라 지금 보이는 회귀는 없다. 다른 locale 을 켜기 전에 포트를 고쳐야 한다.
- 남은 위험:
  - 대응표 R13 은 카드 문장으로 `headline` 과 본문 중 무엇을 쓸지 적지 않았다. 결론 한 줄인 `headline` 을 골랐다(지금 판정할 것 1번).
  - 궁합 계산을 페이지·리포트 원천·어댑터가 각자 같은 순서로 따로 부른다. 한 곳만 바뀌면 값이 갈린다(5절 R2).
  - 연 뒤 요청마다 narrate 계산이 한 번 더 돈다. Workers CPU 영향은 재지 않았다(5절 R3).
  - 어댑터가 `report-content.ts` 에 정적으로 묶인다. 어댑터를 대체하지 않는 시험 파일(인수 `open-report-success.test.ts` 와 단위 `open-route.test.ts`)이 `@/lib/store` 사슬을 실제로 읽게 된다(5절 R4).
  - TC-open-to-unlock-045 의 match-deep 반복에서 `paidItems` 단언(154행) 뒤의 단언은 지금까지 한 번도 실행된 적이 없다. 그 뒤 단언이 이 task 밖(페이지 렌더)에서 깨지면 인수 테스트를 고치지 않고 보고한다(5절 R5).
  - V5 는 일회성 글자 검색이다. 영구 방어는 TASK-4 이후의 렌더 시험이 맡는다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| `getMatchPaidItemsLabels` 를 이 task 가 채우는 것이 맞는지(다른 task 가 같은 함수를 채우면 `messages.ts` 에서 합칠 때 겹친다) | 오케스트레이터 | 같은 함수를 맡은 task 가 있고 아직 머지 전이면 batch 6 을 빼고 V3 의 TC-open-to-unlock-012·017 은 그 task 머지 뒤에 판정한다. 이미 채워져 있으면 batch 6 을 건너뛴다. 확인 전에는 batch 6 까지 진행한다 |

## 1. 가정·전제

구현 시작 전에 깔고 들어간 가정이다.

- A1: UI task 도 결함 수정 task 도 아니다. 새 화면·뷰를 띄우지 않아 컨테이너 대안 비교, 화면 명세 표, 근본 원인 표는 해당 없다. ADR-0001 6절 심볼의 이름·인자·반환 꼴은 바꾸지 않는다. 더하는 export 는 `toMatchPaidItems`(와 그 입력 타입) 하나뿐이다. 앱 코드는 이를 import 하지 않고 시험만 부른다.
- A2: 쓰는 곳은 `apps/web/server/open-step/` 의 서버 모듈 넷과 그 시험, 조건부로 `apps/web/components/open-step/messages.ts` 와 그 시험, 이 구현 문서다. `test/acceptance/**`·`integration_test/acceptance/**` 는 QA 소유라 고치지 않는다. 인수 테스트가 틀렸다고 보이는 곳은 이번 읽기에서 없었다. 생기면 고치지 않고 미결 사안에 올린다. DB 이관과 새 의존성은 없다.
- A3: V5 는 글자 검색이라 낱말을 지킨다. `loadMatchPaidItems`·`loadReportSections` 는 `report-content.ts`·`report-view.ts`·`open-report.ts` 세 파일(주석 포함)에만 쓴다. `match-paid-items-source`·`report-content-source` 는 `report-content.ts` 에만 쓴다. 지금 `match-paid-items-source.ts` 머리 주석 5줄에 `loadMatchPaidItems` 가 있다. 그대로 두면 V5 첫 검색에 이 파일이 걸리므로 batch 1 이 머리 주석을 새로 쓰며 그 낱말을 뺀다. 어댑터는 `report-content-source` 를 import 하지 않고 계산 순서를 직접 갖는다(앱 코드 import 제한 때문이다). 어댑터와 `messages.ts` 를 포함해 위 세 파일 밖의 비테스트 파일 주석에도 이 낱말들을 쓰지 않는다. 시험 파일(`*.test.*`·`__tests__/`)은 검색에서 빠진다.
- A4: 호출 감시와 호환되게 짠다. 인수 시험 `watchLoadMatchPaidItems`(`support/paid-guard.ts`)는 `vi.spyOn(report-content, 'loadMatchPaidItems')` 로 호출 수를 센다. 그래서 `report-view.ts`·`open-report.ts` 는 `./report-content` 에서 `loadMatchPaidItems` 를 named import 로 가져와 직접 부른다. 모듈 경계를 건너야 감시가 센다.
- A5: 호출 조건은 상품 값 비교 한 줄이다. 읽는 때는 `getReportView` 가 연 뒤 갈래이고 상품이 `match-deep` 일 때와 `openReport` 가 `markOpened` 의 `opened`·`already_opened` 를 받은 뒤 상품이 `match-deep` 일 때다. luck-deep 은 읽기를 부르지 않고 `paidItems: null` 이다. 두 모듈에서 `PremiumProduct` 는 `import type` 으로만 가져온다. 시험이 `purchase-store` 모듈을 `getPurchaseStore` 하나만 든 객체로 바꾸므로 그 모듈에서 값을 더 가져오면 undefined 가 된다.
- A6: 어댑터 계산은 `report-content-source.ts` 의 `matchContent` 와 궁합 페이지가 같은 순서로 부른다. `getMatch` → 두 `getReading` → `computeAll` 둘 → `crossRead` 둘 → `matchRead` → `buildProfile` 둘 → `buildMatchProfile` 이다. 이름은 `nickname ?? fallbackNames(DEFAULT_LOCALE).first/second` 다. 궁합이 없거나 두 결과 중 하나가 없으면 null 이다. `packages/` 의 계산을 새로 만들지 않고 부르기만 한다(AGENTS.md 패키지 경계).
- A7: 시험은 `apps/web/server/open-step/__tests__/<대상>.test.ts` 에 둔다(`docs/conventions.md` 5절). `describe` 는 명사구이고 `it` 은 한국어 동작 문장이며 제목에는 결과만 쓴다. 이 프로젝트의 게이트 칸 `integration` 은 Node 프로세스 안에서 서버 모듈을 메모리 저장소나 모듈 대체와 함께 부르는 시험이다(`context/TASK-0b.md` 1절 oracle 표). 모킹 0개의 순수 함수 시험만 `unit` 이다. `server-only` 대체는 기존 시험처럼 `vi.mock("@/node_modules/server-only/index.js", () => ({}))` 로 건다.
- A8: 명령은 둘이다. 게이트·단위 테스트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r2` 로만 돌린다(마지막 줄 `GATE_VERIFY_RESULT=green|red`). 인수 테스트는 `corepack pnpm test test/acceptance integration_test/acceptance` 를 파이프·리다이렉트·서브셸 없이 그대로 돌린다. 테스트 러너·lint·typecheck 를 직접 부르지 않으며 시험 파일을 골라 따로 돌리지 않는다. 래퍼가 `GATE_REPEAT_STOP` 줄을 내면 더 고치지 않고 그 줄을 보고서에 옮겨 끝낸다. 시험은 batch 안에서 먼저 쓰고 래퍼로 red(시험 실패)를 본 뒤 구현해 green 을 본다.
- A9: 접근 판정(`report-access.ts`)은 대체하지 않은 실제 구현이 세션 O(쿠키 없음)에서 true 를 내야 V4 가 선다. 이미 그렇다(TC-open-to-unlock-010 이 착수 전에 green 이다). 결과·궁합 페이지의 삭제 버튼과 계약 내용 줄(`receiptForOwner`)은 소유 쿠키를 읽는다. 그러나 본문 표시와 열어보기를 가르지 않으므로 이 task 가 걷는 대상이 아니다(ADR-0001 2절).

착수 전 관측(2026-10-14, base `3767de9` = `origin/feat/open-to-unlock-TASK-0b-r2`):

| 대상 | 착수 전 | 근거 |
|---|---|---|
| 게이트 래퍼 | green | `GATE_VERIFY_RESULT=green checks=5 sha=3767de9` |
| 인수 명령 전체 | red 32건 | 종료 코드 1. `Test Files 22 failed \| 22 passed (44)` 와 `Tests 32 failed \| 169 passed (201)`. 이 task 의 TC 는 아래 8개이고 나머지 red 29개는 다른 task 몫이다(그 가운데 TC-open-to-unlock-016·048 은 같은 이름표 줄에서 멈춘다) |
| TC-open-to-unlock-003 | green | `report-view.test.ts`. V1 은 착수 전에 이미 받는다. 이후 batch 마다 유지만 확인한다 |
| TC-open-to-unlock-004 | green | 같은 파일. 목차 네 배열이 같고 열기 전 뷰와 세션 O 렌더에 본문 문장이 없다 |
| TC-open-to-unlock-009 | green | `open-report-success.test.ts`. luck-deep 두 번째 요청 |
| TC-open-to-unlock-007 | green | 같은 파일. luck-deep 만 열어 `paidItems: null` 이 이미 맞다 |
| TC-open-to-unlock-010 | green | `open-two-sessions.test.ts`. 응답의 `sections` 만 견주고 `paidItems` 는 보지 않는다 |
| TC-open-to-unlock-012 | red | `open-report-failure.test.ts`. 첫 줄 `expectLabelsFilled` 가 `getMatchPaidItemsLabels` 스텁의 빈 `strength` 칸에서 assertion 으로 실패한다 |
| TC-open-to-unlock-017 | red | 같은 파일. 같은 이유로 같은 줄에서 실패한다 |
| TC-open-to-unlock-045 | red | `open-two-sessions.test.ts`. luck-deep 반복은 끝까지 통과한다. match-deep 반복은 154행에서 `paidItems` 가 null 대 픽스처로 실패한다. 그 뒤 단언(열람 시각 구간·`canView`·페이지 렌더·환불 거절)은 match-deep 에서 아직 실행된 적이 없다 |

TC-open-to-unlock-016·048 은 이 task 의 TC 가 아니라 판정하지 않는다. batch 6 이 이름표를 채우면 이 둘은 첫 단언을 넘어 다음 단언으로 간다.

## 2. 영향 파일

3단계에서 Read 로 확인한 경로다. qmd `codebase` 색인은 메인 체크아웃 기준이라 이 worktree 의 새 스텁과 인수 지원 모듈이 잡히지 않았다. 그래서 Glob·Grep·Read 로 직접 확인했다. 모든 파일이 실재한다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/open-step/match-paid-items-source.ts` | 수정 | 스텁(`items` 가 늘 null)을 어댑터로 채운다. 변환 함수 `toMatchPaidItems` 와 저장된 궁합을 읽어 기존 계산을 돌리는 `items` 를 둔다. 머리 주석을 새로 써서 `loadMatchPaidItems` 낱말을 뺀다 | read |
| `apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` | 신규 | 변환 규칙(판정 순서·빈값)과 어댑터 읽기(궁합 없음·결과 없음의 null) | read |
| `apps/web/server/open-step/report-content.ts` | 수정 | `loadMatchPaidItems` 가 `getMatchPaidItemsSource().items(subjectId)` 를 부르게 한다. `eslint-disable` 한 줄과 「스텁」 주석을 지운다 | read |
| `apps/web/server/open-step/__tests__/report-content.test.ts` | 수정 | 어댑터 모듈 대체를 더하고 `loadMatchPaidItems` 두 케이스를 더한다 | read |
| `apps/web/server/open-step/report-view.ts` | 수정 | 연 뒤 갈래이고 상품이 match-deep 일 때만 `loadMatchPaidItems` 를 읽어 `paidItems` 에 싣는다 | read |
| `apps/web/server/open-step/__tests__/report-view.test.ts` | 수정 | 읽기 조건(열기 전·luck-deep·match-deep)과 읽기 실패 케이스를 더한다 | read |
| `apps/web/server/open-step/open-report.ts` | 수정 | `markOpened` 성공 뒤 match-deep 이면 궁합 유료 항목을 읽어 성공 결과 `paidItems` 에 싣는다. 「그 전에는 null」 주석을 고친다 | read |
| `apps/web/server/open-step/__tests__/open-report.test.ts` | 수정 | 성공 결과·읽기 조건·읽기 실패 케이스를 더한다 | read |
| `apps/web/components/open-step/messages.ts` | 수정(조건부 batch 6) | `getMatchPaidItemsLabels` 가 기존 사전 `ui.match` 키를 읽어 네 칸을 채운다 | read |
| `apps/web/components/open-step/__tests__/messages.test.ts` | 신규(조건부 batch 6) | 켜지 않은 로캘 코드의 한국어 폴백과 켜진 모든 로캘의 네 칸이 비지 않음 | read |

참고로만 읽은 파일(고치지 않는다): `apps/web/server/open-step/report-content-source.ts`(계산 순서 본보기), `apps/web/app/[locale]/match/[id]/page.tsx`(기존 궁합 계산), `packages/narrate/src/matchProfile.ts`(`MatchProfile`·`MatchNarrative`), `apps/web/app/api/open-step/open/route.ts`(`Response.json(result)` 로 `paidItems` 가 자동으로 실려 고칠 곳이 없다), `apps/web/components/open-step/ReportArea.tsx` 와 `OpenStepReport.tsx`(`paidItems` 를 아직 안 읽는 것을 확인), `apps/web/i18n/ko/ui.json` 의 `match` 절.

**손대지 말 것**:

- `apps/web/server/open-step/report-access.ts`: 이미 `request` 를 읽지 않으며 대상이 저장소에 있으면 true 다. 쿠키·소유자 판정을 더하지 않는다(REQ-open-to-unlock-021). 단위 시험 `report-access.test.ts` 도 그대로 둔다.
- `apps/web/server/open-step/report-content-source.ts`: 리포트 원천이다. 계산 순서를 어댑터와 합치려고 건드리지 않는다(V5 import 제한과 얽히며 이 task 밖이다).
- 결과·궁합 페이지와 opengraph 이미지의 궁합 유료 항목 렌더 교체: TASK-4. 클라이언트 컴포넌트와 `MatchPaidItemsView`: TASK-3. 환불 판정 규칙: TASK-5.
- `apps/web/lib/ownership.ts`·`apps/web/app/actions.ts`: 삭제 버튼·성별 고르기·서버 액션이 쓰는 소유 쿠키다.
- `apps/web/server/open-step/legacy-body-gate.ts`: `unchanged` 갈래의 기존 렌더 판정이다. 결제 확인 전·환불됨·구매 없음의 `unchanged`(TC-open-to-unlock-003)를 지킨다.
- `test/acceptance/**`·`integration_test/acceptance/**`, `docs/architecture.md`(문서 갱신은 `document-release` 몫).

## 3. Commit 로드맵

batch 는 책임 하나에 커밋 하나이고 파일 5개 이하 200줄 이하다. batch 1→2→3 이 먼저이고 4·5 는 3 뒤이며 6 은 독립이다. 모든 batch 는 끝에서 래퍼를 돌리고 batch 3~6 은 인수 명령도 돌린다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 궁합 유료 항목 변환 규칙 `toMatchPaidItems` | `apps/web/server/open-step/match-paid-items-source.ts`, `apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` | 새 시험(모킹 0개): 강점이 부딪힘보다 앞서고 각각 입력 순서를 지키는 것(판정 순서), 강점·부딪힘이 없으면 카드가 빈 배열이고 조언이 없으면 빈 문자열인 것(null 빈값), 조언 셋이 줄바꿈 하나로 이어지고 그 줄로 다시 나누면 원래 배열과 같은 것. 래퍼 green |
| 2 | 어댑터를 기존 궁합 계산에 붙임 | `apps/web/server/open-step/match-paid-items-source.ts`, `apps/web/server/open-step/__tests__/match-paid-items-source.test.ts` | 같은 시험 파일에 더하는 케이스: 저장된 궁합이 없으면 null 이다. 궁합은 있고 첫째 결과만 없거나 둘째 결과만 없어도 null 이다(방향을 나눠 둘). 저장된 입력으로 narrate 를 직접 불러 만든 프로필의 점수·강점/부딪힘 `headline`·조언과 같은 값을 낸다(null 빈값의 양성 대조). 래퍼 green |
| 3 | `loadMatchPaidItems` 를 어댑터에 연결 | `apps/web/server/open-step/report-content.ts`, `apps/web/server/open-step/__tests__/report-content.test.ts` | 새 케이스: 원천이 항목을 주면 그대로 돌려주고 `subjectId` 를 원천에 넘긴다. 원천이 없다고 하면 null 이다(null 빈값). 래퍼 green. 인수 명령에서 TC-open-to-unlock-003·004·007·009·010 이 계속 green(어댑터를 대체하지 않는 `open-report-success.test.ts` 가 실제 어댑터 모듈을 처음 로드하는 지점) |
| 4 | 연 뒤 뷰에 궁합 유료 항목을 싣는다 | `apps/web/server/open-step/report-view.ts`, `apps/web/server/open-step/__tests__/report-view.test.ts` | 새 케이스(판정 순서): 연 뒤 match-deep 은 항목을 싣고 읽기를 그 `subjectId` 로 한 번 부른다. 연 뒤 luck-deep 은 `paidItems: null` 이고 읽기를 안 부른다. 열기 전 match-deep 은 `paidItems` 칸이 없고 읽기를 안 부른다. 연 뒤 match-deep 인데 읽기가 null 이면 `paidItems: null` 이다. 항목 읽기가 던지면 `unchanged` 가 아니라 그 오류로 거절된다. 래퍼 green. 인수 명령에서 TC-003·004 green(V1) |
| 5 | 열어보기 성공 결과에 궁합 유료 항목을 싣는다 | `apps/web/server/open-step/open-report.ts`, `apps/web/server/open-step/__tests__/open-report.test.ts` | 새 케이스(판정 순서): match-deep 을 열면 본문과 항목을 함께 돌려주고 읽기를 한 번 부른다. luck-deep 은 읽기를 안 부른다(기존 케이스에 단언 추가). 저장 실패와 접근 거부 두 경우에는 읽기를 안 부르고 결과에 `paidItems` 칸이 없다. 항목 읽기가 던지면 `store_failed` 이고 열람 시각이 남아 다시 열면 둘 다 받는다. 래퍼 green. 인수 명령에서 TC-007·009·010·045 green(V2·V4) |
| 6 | 궁합 이름표 `getMatchPaidItemsLabels` 채움(조건부) | `apps/web/components/open-step/messages.ts`, `apps/web/components/open-step/__tests__/messages.test.ts` | 새 시험(모킹 0개): 켜지 않은 로캘 코드는 한국어 이름표를 돌려준다(폴백). 켜진 모든 로캘에서 네 칸이 비지 않고 점수 틀에 `{score}` 가 있다. 래퍼 green. 인수 명령에서 TC-012·017 green(V3) |

batch 별 요점:

- batch 1: `match-paid-items-source.ts` 의 머리 주석을 새로 쓴다(스텁 설명 삭제 및 A3 의 낱말 제외). 입력 타입 `interface PaidItemsProfile { score: number; strengths: readonly { headline: string }[]; frictions: readonly { headline: string }[]; advice: readonly string[] }` 를 두고 `export function toMatchPaidItems(profile: PaidItemsProfile): MatchPaidItems` 를 더한다. `MatchProfile` 이 구조적으로 맞는다. `getMatchPaidItemsSource` 는 이 batch 에서 늘 null 인 스텁 그대로다. 시험 파일 머리에는 `server-only` 대체 한 줄만 둔다.
- batch 2: 같은 파일에 비공개 함수로 프로필 읽기(A6 의 순서)를 더하고 `getMatchPaidItemsSource().items` 를 `프로필이 없으면 null 이고 있으면 toMatchPaidItems(프로필)` 로 채운다. import 는 `report-content-source.ts` 와 같은 묶음이다(`@crossfate/axes`·`engines`·`match`·`narrate`, `@/i18n/config` 의 `DEFAULT_LOCALE`, `@/lib/store` 의 `getMatch`·`getReading`). 시험은 `report-content-source.test.ts` 처럼 `@/lib/store` 만 홀더로 대체하고 엔진과 서술은 실제 것을 쓴다. 입력은 그 시험의 `WITH_GENDER`·`OTHER_WITH_GENDER` 꼴(생년월일·시각·성별)을 쓴다.
- batch 3: `report-content.ts` 에 `import { getMatchPaidItemsSource } from "./match-paid-items-source"` 값 import 를 더한다(타입 import 는 이미 있다). 몸체는 `return getMatchPaidItemsSource().items(subjectId)` 한 줄이다. 시험은 어댑터 모듈을 홀더로 대체한다(`vi.hoisted` 로 `items: MatchPaidItems | null`). 이 batch 끝에서 처음으로 어댑터가 정적 import 로 묶이므로 인수 명령 결과를 6절에 적는다.
- batch 4: 연 뒤 갈래의 `Promise.all` 에 셋째 항목 `product === "match-deep" ? loadMatchPaidItems(subjectId) : Promise.resolve(null)` 을 더하고 결과를 `paidItems` 로 싣는다. 파일 머리 주석의 `opened` 줄과 「구현 task 가 …」 주석을 현재 동작으로 고친다. 시험은 `vi.spyOn(content, "loadMatchPaidItems")` 로 반환과 호출 수를 정한다. 기본은 `mockResolvedValue(null)` 로 두어 실제 어댑터가 불리지 않게 한다.
- batch 5: `markOpened` 의 `not_openable` 분기 뒤에서 `Promise.all([loadReportSections(...), product === "match-deep" ? loadMatchPaidItems(subjectId) : Promise.resolve(null)])` 로 둘을 읽어 `{ status: "opened", sections, paidItems }` 를 돌려준다. 머리 주석의 본문 읽기 문단과 「paidItems: null 이 새로 실린다」 주석을 현재 동작으로 고친다. `store_failed` 로 묶이는 범위는 그대로다. 시험은 batch 4 와 같은 spy 방식이다.
- batch 6: 착수할 때 `messages.ts` 의 `getMatchPaidItemsLabels` 를 읽는다. 네 칸이 아직 빈 문자열이면 진행하고 이미 채워졌으면 이 batch 를 건너뛴다. 몸체는 `const ui = getMessages(isEnabledLocale(locale) ? locale : DEFAULT_LOCALE).ui.match` 에서 `strengthsTitle`·`frictionsTitle`·`adviceTitle` 을 그대로 쓰고 점수 틀은 `${ui.lockedEyebrow} {score}${ui.points}` 로 만든다. 스텁의 `eslint-disable` 줄과 「스텁」 주석을 지운다. `@/i18n/messages` 를 새로 import 하지만 클라이언트 컴포넌트는 이 모듈에서 타입만 가져오므로(`import type`) 클라이언트 번들이 늘지 않는다.

마무리 확인은 마지막으로 끝난 batch(batch 6 이고 건너뛰었으면 batch 5)의 검증 뒤에 한다. 코드 변경이 없어 커밋하지 않는다. (1) 인수 명령 전체를 한 번 돌려 8개 TC 가 모두 green 인지 본다. (2) V5 두 검색을 Grep 도구로 돌려 출력을 6절에 옮기고 PR 본문에 싣는다(Bash 로 `rg` 를 직접 부르면 hook 에 막힐 수 있다). (3) `apps/web/server/` 비테스트 코드에서 `isOwner`·`cookies(` 가 0건인지 같은 방식으로 본다. (4) 래퍼 마지막 줄이 `GATE_VERIFY_RESULT=green` 인지 본다.

## 4. 검증 매핑

task 파일의 V1~V6 를 빠짐없이 옮겼다. 마지막 열은 V 문구 그대로다. 게이트 칸 근거는 가정 A7 이다. 인수 명령은 batch 3~6 에서 감싸지 않고 맨 그대로 부른다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 3, 4, 5 | integration | 인수 명령에서 `report-view.test.ts` 의 TC-open-to-unlock-003(결제 확인 전·환불됨·구매 없음이 `unchanged` 이고 환불 처리 중이 `pre_open`)과 004(목차 네 배열이 같고 `pre_open` 직렬화와 세션 O 렌더에 본문 문장 0건), `open-report-success.test.ts` 의 TC-open-to-unlock-009(두 번째 요청이 열람 시각을 안 바꾸고 본문을 줌). 착수 전에 이미 green 이고 batch 3·4·5 가 끝날 때마다 green 이 유지되는지 본다 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004·009 가 통과한다. 세션 O 렌더의 `toc_item` 목록이 `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목과 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V1 | 4 | integration | `report-view.test.ts`(단위 폴더) 새 케이스: 열기 전 match-deep 뷰에 `paidItems` 칸이 없고 `loadMatchPaidItems` 호출이 0회이며 같은 구매를 연 뒤에는 호출이 1회다(부정 단언의 양성 대조) | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-003·004·009 가 통과한다. 세션 O 렌더의 `toc_item` 목록이 `pre_open.toc`·`loadReportSectionTitles`·`opened.sections` 제목과 같고 `pre_open` 직렬화에 본문 문장 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 5 | integration | 인수 명령에서 `open-report-success.test.ts` 의 TC-open-to-unlock-007(luck-deep 성공 결과가 `{ status: 'opened', sections, paidItems: null }` 이고 열람 시각이 요청 전후 사이)과 `open-two-sessions.test.ts` 의 TC-open-to-unlock-010(세션 P·O 의 동시 route handler 요청 둘이 상품마다 200·`opened` 이고 두 번 읽은 열람 시각이 같음). 착수 전에 이미 green 이며 batch 5 후 유지를 본다 | 같은 명령에서 TC-open-to-unlock-007·010 이 통과한다. luck-deep 성공 결과가 `{ status: 'opened', sections, paidItems: null }` 이고, 세션 P·O 의 동시 route handler 요청 둘이 모두 200·`opened` 이며 열람 시각이 하나다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V2 | 5 | integration | `open-report.test.ts` 기존 「열 수 있는 구매를 열면」 케이스에 luck-deep 은 `loadMatchPaidItems` 를 안 부르고 결과가 `paidItems: null` 이라는 단언을 더한다 | 같은 명령에서 TC-open-to-unlock-007·010 이 통과한다. luck-deep 성공 결과가 `{ status: 'opened', sections, paidItems: null }` 이고, 세션 P·O 의 동시 route handler 요청 둘이 모두 200·`opened` 이며 열람 시각이 하나다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 6 | integration | 인수 명령에서 `open-report-failure.test.ts` 의 TC-open-to-unlock-012(저장 실패 응답에 본문·궁합 유료 항목 문장 0건 열람 시각 null 다시 열면 `opened`)와 017(다섯 코드 `invalid_input`·`forbidden`·`not_found`·`not_openable`·`store_failed` 가 400·403·404·409·500 이고 모두 `sections`·`paidItems` 칸이 없으며 직렬화에 금지 목록 0건). 착수 전 red 의 원인이 이름표 스텁이라 batch 6 이 풀며 오류 결과 꼴은 첫 판부터 맞다 | 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 다섯 오류 코드 결과에 `sections`·`paidItems` 칸이 없고 직렬화에 본문 문장과 궁합 유료 항목 금지 목록이 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 5 | integration | `open-report.test.ts` 새 케이스: match-deep 입력에서 저장 실패와 접근 거부 둘 다 `loadMatchPaidItems` 호출 0회이고 결과에 `paidItems` 칸이 없다(읽기가 `markOpened` 성공 뒤에만 있다는 판정 순서) | 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 다섯 오류 코드 결과에 `sections`·`paidItems` 칸이 없고 직렬화에 본문 문장과 궁합 유료 항목 금지 목록이 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V3 | 6 | unit | `messages.test.ts`: 켜지 않은 로캘 코드('xx')가 한국어 이름표와 같다. 켜진 모든 로캘에서 `strength`·`friction`·`adviceHeading` 이 비지 않고 `score` 틀에 `{score}` 가 있다 | 같은 명령에서 TC-open-to-unlock-012·017 이 통과한다. 다섯 오류 코드 결과에 `sections`·`paidItems` 칸이 없고 직렬화에 본문 문장과 궁합 유료 항목 금지 목록이 0건이다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V4 | 5 | integration | 인수 명령에서 `open-two-sessions.test.ts` 의 TC-open-to-unlock-045: 두 상품 각각 세션 O 의 POST 가 200·`opened` 이고 match-deep 은 `body.paidItems` 가 `fixtureMatchPaidItems` 와 같다. 열람 시각이 요청 전후 사이이고 실제 `getReportAccess().canView` 가 true 이며 이어 `runRefund` 가 `rejected`·`opened` 에 `cancel` 0회다. 착수 전 red(match-deep 반복 154행)이며 batch 5 가 푼다 | 같은 명령에서 TC-open-to-unlock-045 가 통과한다. 세션 O 의 열어보기가 200·`opened` 이고 match-deep 은 `paidItems` 가 픽스처와 같으며, `getReportAccess().canView(..., requestO)` 가 true, 이어 부른 환불이 `rejected`·`opened` 이고 `cancel` 0회다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V4 | 1 | unit | `toMatchPaidItems` 단위 시험: 카드 순서(강점 먼저)와 빈값 및 조언 이음. match-deep 응답의 `paidItems` 가 기존 계산의 값을 담는 규칙의 근거다 | 같은 명령에서 TC-open-to-unlock-045 가 통과한다. 세션 O 의 열어보기가 200·`opened` 이고 match-deep 은 `paidItems` 가 픽스처와 같으며, `getReportAccess().canView(..., requestO)` 가 true, 이어 부른 환불이 `rejected`·`opened` 이고 `cancel` 0회다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V4 | 2 | integration | `match-paid-items-source.test.ts` 어댑터 케이스: 저장된 궁합에서 기존 계산과 같은 점수·카드·조언을 내고 궁합이 없으면 null 이다 | 같은 명령에서 TC-open-to-unlock-045 가 통과한다. 세션 O 의 열어보기가 200·`opened` 이고 match-deep 은 `paidItems` 가 픽스처와 같으며, `getReportAccess().canView(..., requestO)` 가 true, 이어 부른 환불이 `rejected`·`opened` 이고 `cancel` 0회다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V5 | 5~6 | static | 마지막 batch 끝에 Grep 도구로 `apps/web` 에 `loadMatchPaidItems\|loadReportSections` 와 `match-paid-items-source\|report-content-source` 를 각각 돌리되 `*.test.*` 와 `__tests__/` 를 뺀다. 첫째 출력의 파일이 `report-content.ts`·`report-view.ts`·`open-report.ts` 셋뿐이고 둘째 출력의 파일이 `report-content.ts` 하나뿐인지 본다. 착수 전 출력은 둘째가 이미 `report-content.ts` 만이다. 첫째에는 `match-paid-items-source.ts` 주석 1줄이 끼어 있다(A3). 두 출력을 6절에 옮겨 PR 본문에 싣는다. 이 검색은 일회성 명령이다 | `rg -n "loadMatchPaidItems\|loadReportSections" apps/web --glob '!**/*.test.*' --glob '!**/__tests__/**'` 의 호출 위치가 `report-content.ts`(정의)·`report-view.ts`·`open-report.ts` 뿐이고, `rg -n "match-paid-items-source\|report-content-source" apps/web --glob '!**/*.test.*' --glob '!**/__tests__/**'` 의 import 가 `report-content.ts` 뿐이다(ADR-0001 리스크 표 첫째·둘째 행). 두 출력을 PR 본문에 싣는다. <!-- style-exempt: task V 원문 그대로 인용 --> |
| V6 | 1~6 | static | 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r2` 의 마지막 줄이 `GATE_VERIFY_RESULT=green` 이다. 래퍼가 install·단위 테스트(acceptance 제외)·typecheck·lint·build 를 이 순서로 돈다. 마지막 batch 의 결과를 V6 의 증거로 쓴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). <!-- style-exempt: task V 원문 그대로 인용 --> |

## 5. 리스크·트레이드오프

- R1 대응표가 비워 둔 칸: PR #71 대응표 R13 은 카드 순서와 조언을 한 문자열로 합친다는 것까지만 정했다. 카드 문장을 `headline` 으로 고른 것과 조언을 줄바꿈으로 이은 것은 이 task 의 선택이다(판정 요약 1번). 대응: 변환을 순수 함수 `toMatchPaidItems` 한 곳에 가두어 바꿀 일이 생기면 그 함수와 단위 시험만 고친다. 다른 batch 는 이 함수의 반환 꼴(`MatchPaidItems`)만 알아서 영향이 없다.
- R2 계산 복제: 궁합 페이지와 `report-content-source.ts` 와 어댑터가 같은 narrate 호출 순서를 각자 갖는다. 한 곳이 바뀌면(예: 이름 폴백) 값이 갈린다. 대응: batch 2 시험이 같은 저장 입력으로 narrate 를 직접 불러 점수·카드·조언이 같은지 본다(어댑터 쪽 어긋남을 잡는다). 세 곳을 합치는 일은 이 task 밖이다. `report-content-source.ts` 를 고쳐야 하며 V5 의 import 제한과 얽힌다. 후속으로 Notes 에만 적는다.
- R3 CPU 비용: 연 뒤 `getReportView` 한 번이 narrate 계산을 개요·본문에 이어 궁합 유료 항목까지 세 번 돈다(이전에는 둘). 궁합 opengraph 이미지도 연 뒤에 같은 길을 탄다. Workers 요청당 CPU 상한은 30000ms(`wrangler.jsonc`)이며 이 task 는 재지 않았다. 대응: 측정하지 않았다고 밝힌다. 배포 전 workerd 프리뷰(`cf:preview`, AGENTS.md 「검증」)에서 연 뒤 궁합 페이지와 열어보기 응답을 한 번 돌려 보기를 오케스트레이터에 권한다.
- R4 모듈 그래프: 어댑터가 `report-content.ts` 에 정적으로 묶인다. 어댑터를 대체하지 않는 시험은 `@/lib/store` → `@/lib/db` → `@opennextjs/cloudflare` 사슬을 실제로 읽게 된다. 해당 파일은 인수 `open-report-success.test.ts`(TC-007·009)와 단위 `open-route.test.ts` 다. 다른 인수 시험이 `@/lib/db` 를 `importOriginal` 로 읽어 로드가 되는 것은 보이지만 이 두 파일은 처음이다. 대응: batch 3 끝의 인수 명령과 래퍼에서 이 두 파일이 green 인지 먼저 본다. 로드 오류가 나면 `report-content.test.ts` 와 같은 어댑터 대체 세 줄을 `open-route.test.ts` 에 더한다(인수 시험은 고치지 못한다). 인수 쪽이 깨지면 어댑터의 `@/lib/store`·narrate import 를 `items()` 안의 동적 import 로 옮겨 로드를 늦춘다.
- R5 TC-open-to-unlock-045 의 뒷부분: match-deep 반복에서 페이지 렌더(`renderPage`)가 연 뒤 본문 수를 맞추는지는 이 task 가 안 건드리는 페이지가 정한다. 대응: batch 5 의 인수 결과를 6절에 적는다. 어댑터·응답 단언은 통과했는데 페이지 쪽 단언이 깨지면 인수 테스트를 고치지 않고 원인을 보고한다.
- R6 열람 뒤 읽기 실패: `markOpened` 뒤 궁합 유료 항목 읽기가 던지면 열람 시각이 남은 채 500 이 난다. 사용자는 환불 기회를 잃었는데 항목을 못 받은 상태다. 대응: 본문 읽기와 같은 규칙으로 다시 누르면 `already_opened` 로 둘 다 받는다(판정 요약 3번). 존재 확인(`loadReportOutline`)이 먼저 없는 리포트를 걸러내므로 항목만 없는 경우는 드물다.
- 공용 심볼 fan-in: graphify skip 사유는 이 worktree 에 `graphify-out/graph.json` 이 없다는 것이다(`graphify explain` 이 「graph file not found」 를 냈다). 대신 비테스트 호출 위치를 Grep 으로 셌다. `getReportView(` 3곳(결과 페이지·궁합 페이지·궁합 opengraph)과 `openReport(` 1곳(`route.ts`)이 있다. `loadMatchPaidItems(` 는 지금 0곳이고 batch 4·5 뒤 2곳이다. `getMatchPaidItemsSource(` 는 지금 0곳이고 batch 3 뒤 1곳이다. `getMatchPaidItemsLabels(` 는 0곳이다(시험만 부른다). 같은 Grep 패턴이 이미 알려진 호출(`getReportView(`·`openReport(`)을 3곳과 1곳 찾았으므로 0곳 결과도 믿을 수 있다. 모두 5 이하이고 반환 타입이 이미 `paidItems` 칸을 가져 호출자 수정이 없다. 동작이 바뀌는 곳은 연 뒤 match-deep 의 `paidItems` 값뿐이다.
- 후보 단일성: 영향 파일마다 후보가 하나다(스텁 파일이 정해져 있다).
- 게이트 배정 검사: `verify_gate_mapping.py open-to-unlock TASK-2` 가 `GATE_MAPPING=skipped`(`skipped_format=1`)로 끝났다. task 의 V 줄이 `- [ ] V1 [integration]:` 꼴이라 스크립트가 V 항목을 읽지 못한 것이 사유다. 판정을 안 한 것이라 통과로 세지 않고 손으로 확인했다. 4절의 게이트 값은 integration·unit·static 뿐이며 V1~V6 이 모두 한 행 이상에 배정돼 있다(V1 두 행, V2 두 행, V3 세 행, V4 세 행, V5 한 행, V6 한 행). `out-of-scope` 로 뺀 V 는 없다. `device` 도 쓰지 않았다.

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
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |

## N. Notes

- 재계획 이력: 이 task 는 첫 판(2026-10-12, evidence `verify-open-to-unlock-TASK-2-92b7b8e44fed`)에서 done 이었다. PRD 의 REQ-open-to-unlock-021·023 과 ADR-0001 새 판으로 다시 열렸다. 첫 판 범위(`getReportView`·`openReport`·route handler·`report-access.ts`·리포트 원천)는 main 에 있다. 이 문서는 같은 경로의 구현 문서를 재계획 판으로 바꿔 쓴 것이다(선례: 커밋 `eeb5673`). 첫 판 문서는 시점 박제라 git 기록에 남는다.
- 인수 테스트를 고쳐야 한다고 본 곳은 없다. TC-012·017 이 어댑터와 무관한 이름표 스텁 때문에 red 인 것은 테스트의 잘못이 아니라 task 범위의 빈틈이다(판정 요약 2번).
- `ordinary`·`neutral` 카드는 `MatchPaidItems` 에 담기지 않는다. 연 뒤 궁합 페이지가 이 두 절을 어디에 그릴지는 TASK-4 가 정한다. 이 task 는 데이터 꼴만 ADR-0001 6절대로 둔다.
- 후속 후보(이 task 밖): 궁합 계산의 세 복제(페이지·리포트 원천·어댑터)를 한 모듈로 합치기와 포트에 locale 더하기. 둘 다 설계 단계의 결정이 먼저다.
- 착수 지점: 3767de9
