<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-10-14
last-reviewed: 2026-10-14
status: active
epic-key: open-to-unlock
task-id: TASK-5
input-docs:
  - .planning/epics/open-to-unlock/brief.md
  - .planning/epics/open-to-unlock/tasks/TASK-5.md
  - .planning/epics/open-to-unlock/context/TASK-0a.md
  - .planning/epics/open-to-unlock/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 환불 스크립트의 기간 판정을 결제 확인 KST 날짜 + 8일 00:00 KST 로 바꾸고 결과마다 첫 줄에 실행 시각을 적는다

이 문서는 2026-10-13 재계획으로 task 를 다시 연 판의 구현 문서다. 첫 판(2026-10-12) 문서는 환불 스크립트 전체를 새로 만드는 계획이었다. 그 산출은 이미 main 에 있다. 이번 판은 그 코드의 기간 판정과 출력 줄만 고친다. 그래서 첫 판 문서를 이어 쓰지 않고 통째로 바꿨다(선례: 커밋 `4a94891`).

## 판정 요약

- 만드는 것: 환불 기간 끝을 "결제 확인 시각의 KST 날짜 + 8일 00:00:00 KST"로 판정한다(TS 정본 `decide-refund.ts` 와 JS 사본 `refund-decision.mjs`). 출력 첫 줄에 `실행 시각: …` 을 더하고 기간 거절에 `환불 기간 마지막 시각: …` 을 더하며 끝 JSON 에 `ranAt` 을 넣는다. `168시간` 줄은 없앤다(TS `run-refund.ts`, JS `refund-output.mjs`·`refund-run.mjs`). `refund.mjs` 머리말 운영 절차에는 ADR-0003 2절 보류 규칙 문장을 더한다. 영향 파일은 13개이고 모두 수정이다(신규 0). batch 는 5개다. 화면이 없는 운영 스크립트 task 라 UI 명세 표는 없다.
- 지금 판정할 것: task V·ADR 과 다르게 가는 결정은 없다. 명세가 비워 둔 곳을 이 문서가 기본값으로 채운 것이 넷이다. 사람이 다르게 보면 batch 3·4·5 만 달라진다.
  1. JS 진입점 표준 출력 전체의 첫 줄을 실행 시각으로 둔다(`--orphan` 제외, dry-run 계획 포함). 원문은 ADR-0002 2절 출력 "모든 결과(환불·거절·오류)의 첫 줄은 `실행 시각: …` 이다"(`context/TASK-0a.md` 88행)와 task 1절 "모든 결과의 첫 줄 `실행 시각: …` 을 배포 체크리스트의 문의별 실행 시각 칸에 옮겨 적는다"이다. 이 문장은 TS `formatRefundOutcome` 이 돌려주는 배열을 가리킨다. 운영자가 읽는 것은 JS 진입점의 표준 출력이다. JS 는 환불 성공 때 계획 줄 여러 개 뒤에 결과 줄을 붙여 낸다. 사본의 배열 첫 줄만 바꾸면 운영자가 보는 첫 줄은 `결제 아이디: …` 로 남는다. 그래서 `--orphan` 이 아닌 모든 JS 출력의 맨 첫 줄을 실행 시각으로 두고 그 줄이 한 번만 나오게 한다. dry-run 계획도 같은 규칙에 넣는다. 거절이 dry-run 에서도 나오므로(`refund.mjs` 머리말) 계획 출력만 예외로 두면 규칙이 갈린다. `--orphan` 은 task 가 "이전과 같음"을 요구하므로(V6) 줄을 더하지 않는다.
  2. 기간 거절 JSON 의 `windowEndsAt` 키를 `windowLastSecond` 로 바꾼다. ADR 이 JSON 키 이름을 정하지 않았다. 인수 TC-open-to-unlock-023 은 키 이름을 보지 않고 사유와 사람이 읽는 줄의 시각이 JSON 에 있는지만 본다. 사람이 읽는 줄과 1:1 로 맞추려는 선택이다. 끝 시각 `windowEndsAt` 은 판정 결과 객체에 남고 출력에서만 빠진다.
  3. `docs/architecture.md` 212행 한 문장을 고친다. 그 문장이 "결제 확인 뒤 168시간 안인지 본다"고 적어 이 task 가 거짓으로 만든다. task 2절 영향 모듈에는 없다. 빼도 다른 batch 에 영향이 없다(batch 5 의 둘째 파일).
  4. TS `runRefund` 몸체는 고치지 않는다. task 2절은 "시작할 때 시계를 한 번 읽어 모든 결과의 `ranAt` 에 둔다"를 채울 일로 적었다. 현재 코드가 이미 그렇게 한다. `run-refund.ts` 44행의 `const ranAt = clock.now()` 가 세 결과에 모두 실린다. `run-refund.test.ts` 159~172행이 그것을 지킨다(TASK-0a 커밋 `5b30702`). 이번에 고칠 것은 `formatRefundOutcome` 과 그 위의 낡은 주석 한 줄(43행)이다.
- 남은 위험:
  - JS 사본과 TS 정본이 어긋날 수 있다. 대조 시험(`refund-decision.test.mjs`·`refund-output.test.mjs`)이 같은 입력 표로 두 판을 견준다. TS 쪽 기대값은 인수 TC 가 고정한다(5절 R1).
  - 위 판정 1 의 해석이 틀리면 운영자가 체크리스트에 엉뚱한 줄을 옮겨 적는다. batch 4 한 곳만 되돌리면 된다(R4).
  - 이 task 가 main 에 들어가도 운영 환불 판정은 바로 바뀌지 않는다. 판정 바꾸기는 ADR-0003 배포 순서 5 의 배포에 든다. 그 전 문의는 TASK-8 체크리스트의 보류 규칙을 따른다. 이 task 는 머리말 문장만 더한다(R5).
  - `corepack pnpm test test/acceptance integration_test/acceptance` 전체 명령에는 이 task 밖 TC 가 섞여 있어 그 실패까지 낼 수 있다. 판정 대상은 열네 TC(018~023·035~038·043·044·054·055)로 한정한다. 전체 명령의 실행 결과는 측정하지 않았다. 착수 전 측정은 환불 인수 파일 여섯 개뿐이다(N절).
  - V7 의 `rg` 두 명령은 워커 권한 목록에 없다. 같은 엔진인 Grep 도구로 같은 식·같은 경로를 돌려 0줄을 확인한다(batch 5).
  - `verify_gate_mapping.py` 는 `GATE_MAPPING=skipped`(`skipped_format=1`)로 끝났다. task V 줄이 `V1 [integration]:` 꼴이라 스크립트가 V 항목을 읽지 못한 것이다. 판정을 하지 않은 결과라 통과로 세지 않았다. V1~V8 이 4절에 모두 있는지와 게이트 칸 값이 `unit`·`integration`·`static` 뿐인지는 손으로 확인했다.
  - 이 브랜치는 PR #73(TASK-0b-r2)이 아직 열려 있는 가지 위에서 잘랐다. #73 이 바뀌어 이 가지를 다시 얹어야 해도 이 task 의 batch 는 환불 파일만 건드려 충돌이 거의 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: UI 도 결함 수정도 아니다. 새 화면이 없어 컨테이너 대안 비교와 근본 원인 표는 해당 없다. 스텁이 정한 심볼 이름·인자·반환 꼴(ADR-0002 6절)은 바꾸지 않는다. 늘리는 export 는 JS 사본의 `refundWindowEndsAt`·`refundWindowLastSecond` 둘뿐이다(대조용, A5).
- A2: 착수 전 코드 상태는 이렇다(cut base `3767de9`, 2026-10-14 에 직접 읽음).
  - `decide-refund.ts`: `refundWindowEndsAt`·`refundWindowLastSecond` 는 에포크를 돌려주는 스텁이다. `decideRefund` 는 `REFUND_WINDOW_MS`(168 × 60 × 60 × 1000)로 직접 재고 `inquiryAt > windowEndsAt` 일 때만 기간 거절한다. `RefundDecision` 의 기간 거절 꼴에는 `windowLastSecond` 칸이 이미 있다.
  - `run-refund.ts`: `runRefund` 는 `ranAt` 을 시작에 한 번 읽어 세 결과에 싣는다. `formatRefundOutcome` 은 `ranAt` 을 출력하지 않는다. 기간 거절에는 `168시간 경계 시각:` 줄을 낸다.
  - `scripts/ops/refund-decision.mjs`·`refund-output.mjs`: 같은 낡은 규칙의 사본이다. `.mjs` 는 TS 를 import 할 수 없어 따로 쓴 것이다(두 파일 머리 주석). `refund-decision.test.mjs` 110~116행에는 "TS 쪽 기간 거절의 `windowLastSecond` 를 빼고 견준다"는 임시 우회가 있다. 그 주석이 TASK-5 에서 지우라고 적었다.
- A3: 기간 끝 셈(ADR-0002 2절, `context/TASK-0a.md` 74행). 결제 확인 시각에 9시간을 더한 UTC 날짜를 KST 날짜로 읽는다. 그 날짜 + 8일 00:00:00 KST(= 그 날짜 + 7일의 15:00:00Z)가 끝이다. 끝은 기간 밖이다. 판정은 `inquiryAt < 끝`(밀리초 비교)이면 환불이다. 같거나 뒤면 `window_expired` 다. 결제 확인이 KST 자정 정각이면 그 날짜가 결제 확인 날짜다(ADR-0002 N절). KST 오프셋은 고정 9시간 상수로 둔다. `Date` 의 지역 시간 메서드(`getDate`·`getHours`·`setDate`·`setHours` 등)와 `toLocale*`·`TZ` 는 쓰지 않는다. UTC 메서드(`getUTC*`)나 밀리초 산술만 쓴다. 판정 순서(입력 오류 → 열람 → 기간)와 "시계를 판정에 쓰지 않는다"는 그대로다.
- A4: 출력 꼴(ADR-0002 2절 출력, 6절 `formatRefundOutcome`). 모든 갈래의 배열 맨 앞에 `실행 시각: ` + `formatKst(ranAt)` 를 두고 기존 줄이 뒤따른다. 기간 거절의 둘째 시각 줄 `168시간 경계 시각: …` 은 `환불 기간 마지막 시각: ` + `formatKst(windowLastSecond)` 로 바꾼다. 줄 순서는 결제 확인 시각 → 마지막 시각 → 문의 접수 시각이다. 끝 JSON 한 줄에는 모든 갈래에 `ranAt`(`formatKst` 문자열)을 넣는다. 키 순서는 TS·JS 가 같기만 하면 된다. 대조 시험이 줄 배열 전체를 `toEqual` 로 견주기 때문이다.
- A5: JS 사본 구조. 대조 시험이 TS 정본을 vitest 로 불러 같은 입력에 같은 결과인지 견주는 구조(`refund-decision.test.mjs`·`refund-output.test.mjs`)를 그대로 쓴다. 판정 사본에는 TS 와 같은 이름의 `refundWindowEndsAt`·`refundWindowLastSecond` 를 내보내 시험이 TS 와 직접 견주게 한다. `REFUND_WINDOW_MS` 는 두 판 모두에서 지운다. JS 사본이 지금까지 써 온 `formatKst` 는 그대로 둔다(`refund-decision.mjs` 에서 내보내고 `refund-output.mjs` 에 같은 식의 사본이 한 번 더 있다).
- A6: JS 진입점의 시계 읽기. `refund.mjs` 의 `main` 이 `make.now()` 를 한 번 불러 `deps.now` 로 넘긴다. `refund-run.mjs` 는 선점·마무리·문의 시각 비교에 그 `now` 하나만 쓴다. 이 한 값이 JS 판의 `ranAt` 이다. 새로 `new Date()` 를 부르지 않는다.
- A7: 시험의 시간대 전환. 단위 시험은 파일 안에 작은 도우미를 두어 `process.env.TZ` 를 `UTC`·`Asia/Seoul`·`America/Los_Angeles` 로 바꾼다. 끝나면 `finally` 로 되돌린다(인수 시험 `support/` 는 가져오지 않는다). 전환이 실제로 먹는지 대조군도 함께 단언한다. 세 시간대에서 `new Date("2026-10-01T15:00:00Z").getTimezoneOffset()` 이 각각 0·-540·420 인지 먼저 본다. 전환이 먹지 않으면 지역 시간 메서드로 바꿔도 시험이 통과하는 거짓 초록이 되기 때문이다. `getTimezoneOffset` 은 시험 파일에서만 쓴다(V7 둘째 식은 시험 파일을 뺀다).
- A8: V7 첫 식(`REFUND_WINDOW_MS|168\s*\*\s*60|168시간`)은 시험 파일과 주석까지 훑는다. 새로 쓰는 이름·주석·메시지에도 `168시간` 문구를 쓰지 않는다. 옛 기준과 대비하는 시험은 시각 인자(`confirmedPlus(168, 1)` 같은 숫자 호출)로 표현한다. "`168시간` 줄이 없다"는 부정 단언은 인수 TC-open-to-unlock-023 이 맡는다. 비인수 시험은 줄 배열 전체를 `toEqual` 로 고정하므로 옛 줄이 남으면 이미 빨개진다.
- A9: 검증 명령. 게이트는 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r2` 한 줄로만 돌린다(각 batch 끝과 V8). 이 래퍼가 install·단위 시험(인수 제외)·typecheck·lint·build 를 순서대로 돈다. 파이프·리다이렉트·서브셸로 감싸지 않는다. 테스트 러너·`tsc`·`eslint` 를 따로 부르지 않는다. 예외는 둘이다. 하나는 인수 TC 확인용 `corepack pnpm test test/acceptance integration_test/acceptance`(V1~V5 명령)다. 다른 하나는 무인 워커가 단일 파일 단위로 쓸 수 있는 `corepack pnpm exec vitest run <파일>` 이다.
- A10: 게이트 칸 관례(이 프로젝트 TASK-1 문서 A10 과 같다). 모킹 0개인 순수 함수 표는 `unit` 이다. 메모리 저장소·주입한 대역·`vi.mock` 을 쓰는 Node 시험과 인수 명령은 `integration` 이다. 래퍼와 소스를 훑는 명령은 `static` 이다.
- A11: 범위 경계. 인수 시험(`test/acceptance/**`·`integration_test/acceptance/**`)과 그 `support/` 는 TASK-0b 소유라 고치지 않는다. 운영 D1·결제 대행사 호출은 하지 않는다. 이 task 는 그 TC 들을 통과시키는 구현만 한다.
- A12: 착수 전 측정(2026-10-14, 이 worktree). 환불 인수 파일 여섯 개의 14 TC 중 7 개가 빨갛다(021·022·023·035·044·054·055). 나머지 7 개(018·019·020·036·037·038·043)는 초록이다. 비인수 환불 시험 열 파일 163건은 모두 초록이다.

## 2. 영향 파일

3단계에서 모두 Read 로 확인한 경로다. 신규 파일은 없다. 이 저장소의 qmd `codebase` 컬렉션은 메인 체크아웃 기준이다. 환불 심볼 검색(`refundWindowEndsAt`·`REFUND_WINDOW_MS`·`formatRefundOutcome`)이 0건이어서 단일 디렉터리 Grep·Glob·Read 로 찾고 확인했다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/refund/decide-refund.ts` | 수정 | 두 스텁을 채우고 `decideRefund` 판정 3 을 새 기준으로 바꾼다. `REFUND_WINDOW_MS` 와 스텁용 `eslint-disable` 두 줄과 머리 주석의 낡은 문구를 지운다 | read |
| `apps/web/server/refund/__tests__/decide-refund.test.ts` | 수정 | 기간 경계 기대값을 새 기준으로 바꾸고 시간대 행렬을 더한다 | read |
| `apps/web/server/refund/run-refund.ts` | 수정 | `formatRefundOutcome` 에 첫 줄·마지막 시각 줄·JSON `ranAt` 을 더한다. 43행 낡은 주석을 고친다. `runRefund` 몸체는 그대로 | read |
| `apps/web/server/refund/__tests__/run-refund-output.test.ts` | 수정 | 네 갈래 줄 배열과 JSON 기대값을 새 출력으로 바꾼다 | read |
| `apps/web/server/refund/__tests__/run-refund.test.ts` | 수정 | 117~118행이 출력 길이 2 와 첫 줄이 오류 줄이라고 고정한다. 첫 줄이 실행 시각이 되므로 고친다 | read |
| `scripts/ops/refund-decision.mjs` | 수정 | 판정 사본을 TS 와 같게 고치고 `refundWindowEndsAt`·`refundWindowLastSecond` 를 내보낸다 | read |
| `scripts/ops/refund-decision.test.mjs` | 수정 | 판정 표 세 행을 새 기준으로 바꾸고 새 경계 행과 시간대 행렬을 더한다. 임시 우회 줄(`delete tsOutcome.returned.windowLastSecond`)과 주석을 지운다 | read |
| `scripts/ops/refund-output.mjs` | 수정 | 출력 사본에 첫 줄·마지막 시각 줄·JSON `ranAt` 을 더한다 | read |
| `scripts/ops/refund-output.test.mjs` | 수정 | 픽스처에 `ranAt`·`windowLastSecond` 를 넣고 TS 정본과 같은 줄인지 견준다 | read |
| `scripts/ops/refund-run.mjs` | 수정 | 모든 결과 객체에 `ranAt: now` 를 싣고(batch 2) `--orphan` 이 아닌 출력의 첫 줄을 실행 시각으로 둔다(batch 4) | read |
| `scripts/ops/refund-run.test.mjs` | 수정 | 기간 거절 행 하나의 기대값을 바꾸고(batch 1) `ranAt` 전달과 첫 줄 규칙을 단언한다(batch 2·4) | read |
| `scripts/ops/refund.mjs` | 수정 | 머리말의 낡은 기간 설명을 고친다. 첫 줄 실행 시각 안내와 ADR-0003 2절 보류 규칙 문장을 운영 절차에 더한다 | read |
| `docs/architecture.md` | 수정 | 212행 한 문장의 낡은 기간 설명을 고친다 | read |

**손대지 말 것**:

- `scripts/ops/refund-rules.mjs`·`refund-adapters.mjs` 와 그 시험, `scripts/ops/refund.test.mjs`. 인자 해석·SQL·종료 코드 상수가 있다. `EXIT` 값은 `reconcile-*.mjs` 가 함께 쓴다. `refund.test.mjs` 는 V6 의 "`--inquiry-at` 없는 `main` 은 사용법 오류이고 결제 대행사·저장소 호출 0회"를 이미 지킨다(51~60행).
- `apps/web/server/refund/run-refund.ts` 의 `runRefund`·`parseInquiryAt`·`exitCodeOf` 몸체와 `payment-canceller.ts`.
- `apps/web/server/metrics/unopened-rate.ts` 의 `UNOPENED_WINDOW_MS` 와 열지 않은 구매 비율 지표의 168시간 경계. 다른 지표라 그대로다(ADR-0002 2절 끝 줄). V7 의 경로(`apps/web/server/refund`, `scripts/ops`) 밖이라 식에 걸리지 않는다.
- 인수 시험과 `support/`, 저장소 SQL(`apps/web/server/purchases/**`), 채우기 CLI, 배포 체크리스트.
- 회귀 보존: dry-run 기본(`--execute` 없이는 쓰기와 취소 호출 0). `--orphan` 경로와 그 출력. `--inquiry-at` 없으면 사용법 오류. 처리 중 표시 잡기·풀기. 환불 뒤 재잠금과 재결제 거절(payment-launch TASK-4). 관측이 바뀌지 않은 TC-open-to-unlock-018·020·036·037·038·043.

## 3. Commit 로드맵

분할 원칙은 이렇다. 판정이나 출력을 바꾸는 batch 에 그 값을 보는 기존 시험의 기대값 수정을 함께 넣는다. 기대값 정리를 마지막 batch 로 몰면 중간 batch 의 게이트가 빨개진다. 이유는 둘이다. 하나는 `refund-decision.test.mjs`·`refund-output.test.mjs` 가 TS 정본과 JS 사본을 같은 표로 견주는 것이다. 한쪽만 바꾸면 반대쪽이 빨개진다. 다른 하나는 `refund-run.test.mjs` 가 JS 판정과 JS 출력을 거쳐 가는 것이다. 두 판이 바뀔 때마다 영향을 받는다. 같은 까닭으로 TS 와 JS 를 따로 나누지 못한다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 환불 기간 판정을 결제 확인 KST 날짜 + 8일 00:00 KST 로 바꾼다 (TS 정본·JS 사본과 판정을 보는 기존 시험) | `apps/web/server/refund/decide-refund.ts`, `apps/web/server/refund/__tests__/decide-refund.test.ts`, `scripts/ops/refund-decision.mjs`, `scripts/ops/refund-decision.test.mjs`, `scripts/ops/refund-run.test.mjs` | 경계값 시험: `decide-refund.test.ts`·`refund-decision.test.mjs`(새 시험 행 포함). 인수 TC-021·022·035·054 가 빨강에서 초록. 게이트 래퍼 |
| 2 | JS 실행 흐름이 모든 결과에 시작 때 읽은 `now` 를 `ranAt` 으로 싣는다 (출력은 아직 쓰지 않음) | `scripts/ops/refund-run.mjs`, `scripts/ops/refund-run.test.mjs` | `refund-run.test.mjs` 의 `ranAt` 전달 시험. 게이트 래퍼 |
| 3 | 출력 줄을 바꾼다: 첫 줄 실행 시각·기간 거절의 마지막 시각 줄·JSON `ranAt` (TS 정본·JS 사본과 출력을 보는 기존 시험) | `apps/web/server/refund/run-refund.ts`, `apps/web/server/refund/__tests__/run-refund-output.test.ts`, `apps/web/server/refund/__tests__/run-refund.test.ts`, `scripts/ops/refund-output.mjs`, `scripts/ops/refund-output.test.mjs` | `run-refund-output.test.ts`·`refund-output.test.mjs` 의 줄 배열 시험. 인수 TC-023·044·055 가 빨강에서 초록. 게이트 래퍼 |
| 4 | JS 진입점 출력의 맨 첫 줄을 실행 시각으로 둔다 (`--orphan` 제외) | `scripts/ops/refund-run.mjs`, `scripts/ops/refund-run.test.mjs` | `refund-run.test.mjs` 의 첫 줄 시험(경로별). 게이트 래퍼 |
| 5 | 머리말 운영 절차와 문서의 낡은 기간 설명을 고친다 | `scripts/ops/refund.mjs`, `docs/architecture.md` | V7 Grep 두 번(0줄). 전체 인수 확인. 게이트 래퍼 |

batch 는 1부터 5까지 이 순서로 한다. 앞 batch 가 끝나야 뒤 batch 의 게이트가 초록이다. batch 2 를 batch 3 앞에 둔 까닭은 이렇다. batch 3 의 JS 출력 사본은 `formatKst(result.ranAt)` 를 요구한다. 그때까지 `refund-run.mjs` 가 `ranAt` 을 싣지 않으면 `refund-run.test.mjs` 의 거절·오류·성공 경로가 `TypeError` 로 빨개진다. batch 1 과 3 은 파일이 각각 5개다. 위 이유로 더 쪼개면 중간 게이트가 빨개져 쪼개지 못한다. 줄 수는 둘 다 200줄 안쪽으로 본다(추정).

**batch 1 메모**

- decide-refund.ts: `REFUND_WINDOW_MS` 를 지운다. 스텁 둘의 `eslint-disable` 줄과 "지금은 스텁이라" 문단을 지운다. `refundWindowEndsAt(c)` 는 `c + 9시간` 의 UTC 날짜 0시를 구한다(예: `Math.floor((c.getTime() + KST_OFFSET_MS) / DAY_MS) * DAY_MS` 나 `Date.UTC(getUTCFullYear, getUTCMonth, getUTCDate)`). 거기에 8일을 더하고 9시간을 뺀다. `refundWindowLastSecond(c)` 는 끝 - 1000ms 다. `decideRefund` 판정 3 은 `inquiryAt.getTime() < refundWindowEndsAt(paymentConfirmedAt).getTime()` 이면 `refund` 를 돌려준다. 아니면 `window_expired` 에 `windowEndsAt`·`windowLastSecond` 를 채워 돌려준다. 머리 주석의 "168시간 기간 순서"를 날 단위 기간 설명으로 바꾼다. 입력 오류 셋의 조건과 순서는 그대로다.
- refund-decision.mjs: TS 와 같은 두 함수를 내보내고 `REFUND_WINDOW_MS` 를 지운다. `decideRefund` 를 같게 고치고 JSDoc 반환 꼴에 `windowLastSecond` 를 더한다. 머리 주석의 "168시간 기간 순서"도 바꾼다.
- 기존 시험 기대값 수정(이 batch 가 같이 고쳐야 게이트가 초록이다).
  - decide-refund.test.ts: "문의가 168시간을 넘겼어도 열람 시각이 있으면…" 행은 문의를 새 끝 뒤(`confirmedPlus(183)`)로 옮기고 이름에서 `168시간` 을 뺀다. 이 행은 열람 우선을 보는 것이라 문의가 기간 밖에 있어야 뜻이 있다. "문의가 결제 확인 168시간 정각이면 환불을 돌려준다"와 "…1밀리초 넘기면 window_expired…" 두 행은 새 끝 기준으로 바꾼다. 결제 확인 `2026-11-02T01:00:00Z`(KST 11-02 10:00)의 끝은 `2026-11-09T15:00:00.000Z`(= `confirmedPlus(182)`)다. 마지막 시각은 `2026-11-09T14:59:59.000Z` 다.
  - refund-decision.test.mjs: 판정 표의 같은 세 행.
  - refund-run.test.mjs: "문의가 결제 확인 168시간을 1초 넘기면 기간 지남으로 거절한다" 행. 결제 확인 `2026-10-01T00:00:00Z`(KST 10-01 09:00)의 끝은 `2026-10-08T15:00:00Z` 다. 문의를 `2026-10-08T15:00:00.000Z` 로 바꾸고 이름에서 `168시간` 을 뺀다. 이 시각은 실행 시계 `NOW` 보다 앞이라 `inquiry_in_future` 에 걸리지 않는다. 같은 표에 양성 대조 행을 하나 더한다. 문의 `2026-10-08T14:59:59.999Z` 에 `execute: false` 면 dry-run 계획(종료 코드 0, "dry-run: 아무것도 바꾸지 않았다")이다. 옛 기준이면 이 행이 거절되므로 되돌림을 잡는다.
- 새 시험 행. TS `decide-refund.test.ts` 와 JS 대조 표(`refund-decision.test.mjs`)에 같은 시각 표를 넣는다. 양쪽이 같은 표를 보는 것이 V6 의 요구다.
  - 끝 직전 1ms 는 `refund`. 끝 정각은 `window_expired`(네 시각 포함). 끝 - 500ms(KST 23:59:59.500)는 `refund`. 옛 기준 경계를 1ms 넘긴 문의(`confirmedPlus(168, 1)`)는 `refund` 다(옛 규칙은 거절).
  - TC-open-to-unlock-021 시각: 결제 확인 `2026-10-01T14:00:00+09:00` 과 `2026-10-01T23:59:59+09:00` 에 문의 `2026-10-08T23:59:59+09:00` 이면 둘 다 `refund` 다. 두 끝이 모두 `2026-10-08T15:00:00.000Z` 다. TC-022 시각: 문의 `2026-10-09T00:00:00+09:00` 은 `window_expired` 이고 `2026-10-08T23:59:59.999+09:00` 은 `refund` 다.
  - TC-044 시각: X(`2026-10-01T15:30:00Z`)와 Y(`2026-10-01T14:30:00Z`)에 문의 `2026-10-09T12:00:00+09:00` 이면 X 는 `refund` 이고 Y 는 `window_expired` 다. 끝은 X `2026-10-09T15:00:00.000Z` 이고 Y `2026-10-08T15:00:00.000Z` 다. KST 자정 정각 `2026-10-01T15:00:00Z` 의 끝은 `2026-10-09T15:00:00.000Z` 다. 그 1ms 앞 `2026-10-01T14:59:59.999Z` 의 끝은 `2026-10-08T15:00:00.000Z` 다.
  - 시간대 행렬: 위 네 결제 확인 시각의 `refundWindowEndsAt`·`refundWindowLastSecond` 가 `UTC`·`Asia/Seoul`·`America/Los_Angeles` 에서 같다(A7 의 대조군 포함). JS 대조 시험은 같은 입력에서 TS 와 JS 의 두 함수 값이 같은지 본다.
  - `refund-decision.test.mjs` 의 임시 우회(110~113행 주석과 116행 `delete` 줄)를 지운다. 그러면 TS 의 기간 거절 객체가 `windowLastSecond` 까지 JS 와 똑같아야 통과한다.
- 예상 diff(추정): 약 +150/-60 줄, 5 파일 합.
- 되돌리면 빨개지는 시험(revert-to-red 확인 대상).
  - `decide-refund.ts` 판정 3 을 옛 식으로 되돌리면 `decide-refund.test.ts` 의 끝 정각·끝 직전·옛 기준 경계 뒤 행과 인수 TC-021·022·035·054 가 빨개진다.
  - `refundWindowEndsAt` 을 지역 시간 메서드로 바꾸면 `decide-refund.test.ts` 의 시간대 행렬(LA 행)과 인수 TC-044 가 빨개진다.
  - `refund-decision.mjs` 만 되돌리면 `refund-decision.test.mjs` 대조 행과 `refund-run.test.mjs` 의 기간 행(끝 정각 거절, 끝 1ms 앞 dry-run)이 빨개진다.

**batch 2 메모**

- refund-run.mjs: `formatRefundOutcome` 에 넘기는 객체 다섯 곳에 `ranAt: now` 를 더한다. 다섯 곳은 `stopBeforeWrite` 의 `fail` 과 거절, `claimBeforeCancel` 의 열람 거절과 선점 오류, 환불 성공의 `refunded` 다. `now` 는 `deps.now` 하나이고 새로 시계를 읽지 않는다. 출력은 아직 `ranAt` 을 쓰지 않으므로 batch 2 끝의 화면 출력은 달라지지 않는다.
- refund-run.test.mjs: `./refund-output.mjs` 의 `formatRefundOutcome` 을 원래 구현을 부르는 감시 함수로 감싼다(`vi.mock` + `importOriginal`). 거절·오류·성공 경로를 한 번씩 태워 호출마다 첫 인자의 `ranAt` 이 `NOW` 와 같은 시각인지 단언한다. "시계를 한 번만 읽는다"는 규칙(A6)을 고정하는 시험이다.
- 예상 diff(추정): refund-run.mjs +7/-5, 시험 +35.
- 되돌리면 빨개지는 시험: `ranAt: now` 줄 하나를 빼면 감시 함수 시험이 빨개진다. batch 3 이후에는 그 경로의 `formatKst(undefined)` `TypeError` 로 `refund-run.test.mjs` 의 기존 행도 빨개진다.

**batch 3 메모**

- run-refund.ts·refund-output.mjs(같은 규칙을 두 번 쓴다): 갈래마다 배열 맨 앞에 `실행 시각: ${formatKst(result.ranAt)}` 를 둔다. 기간 거절은 `168시간 경계 시각:` 줄을 `환불 기간 마지막 시각: ${formatKst(decision.windowLastSecond)}` 로 바꾸고 JSON 의 `windowEndsAt` 을 `windowLastSecond` 로 바꾼다(판정 요약 2). 모든 JSON 에 `ranAt` 을 넣는다. run-refund.ts 의 43행 주석 "`formatRefundOutcome` 은 이 칸을 아직 출력하지 않는다"를 고친다.
- 기존 시험 기대값 수정(이 batch 가 같이 고쳐야 게이트가 초록이다).
  - run-refund-output.test.ts: 네 갈래 모두 `lines` 맨 앞에 첫 줄을 더하고 `json` 에 `ranAt` 을 더한다. `EXPIRED_REJECTION` 픽스처는 새 기준 값으로 바꾼다. 결제 확인 `2026-11-02T01:00Z` 에 `windowEndsAt` `2026-11-09T15:00Z`, `windowLastSecond` `2026-11-09T14:59:59Z`, 문의 `2026-11-09T15:00:00Z` 면 줄은 "환불 기간 마지막 시각: 2026-11-09T23:59:59+09:00" 이다. 기간 거절 행 이름에서 `168시간` 을 뺀다.
  - run-refund.test.ts: 117~118행의 `toHaveLength(2)` 를 3 으로 바꾼다. `lines[0]` 단언은 둘로 나눈다. 첫 줄이 실행 시각이라는 단언(`NOW` 는 `2026-11-02T11:00Z` 라 `실행 시각: 2026-11-02T20:00:00+09:00`)과 `lines[1]` 이 `오류: 구매 p-1: 취소 요청 성공, 기록 실패 …` 로 시작한다는 단언이다. 159~172행 "실행 결과의 실행 시각" 시험에는 환불·거절·오류 세 결과의 `formatRefundOutcome(result)[0]` 이 `실행 시각: ` + `formatKst(NOW)` 라는 단언을 더한다.
  - refund-output.test.mjs: 픽스처 네 갈래에 `ranAt` 을 넣고 기간 거절에는 `windowLastSecond` 도 넣는다. `firstLine` 을 실행 시각 줄로 바꾼다. 기존 첫 줄(`환불: …` 등)은 `lines[1]` 단언으로 옮긴다. TS 정본과 줄 배열이 같은지 보는 단언은 그대로 둔다.
- 예상 diff(추정): 약 +90/-45 줄, 5 파일 합.
- 되돌리면 빨개지는 시험.
  - TS `formatRefundOutcome` 의 첫 줄이나 마지막 시각 줄을 되돌리면 `run-refund-output.test.ts`, `run-refund.test.ts`, 인수 TC-023·044·055 가 빨개진다.
  - JS 사본만 되돌리면 `refund-output.test.mjs` 가 빨개진다(TS 와 줄이 달라진다).
  - JSON 의 `ranAt` 키를 빼면 TC-055(마지막 줄의 `ranAt`)와 `run-refund-output.test.ts` 가 빨개진다.

**batch 4 메모**

- refund-run.mjs: `args.orphan` 이 아니면 반환하는 `lines[0]` 이 `실행 시각: ${formatKst(now)}` 이어야 한다. 구현 방식(반환 직전에 한 번 감싸는 방법 등)은 워커 몫이다. 조건은 셋이다. (1) 연결 결제의 모든 반환 경로에 걸린다. D1 조회 실패, 포트원 조회 실패, `judgeRefund` 거절, 0005 이관을 적용하지 않은 행의 오류, 판정 거절과 입력 오류, dry-run 계획, 선점 실패, 취소 실패와 접수만 됨, 취소 뒤 기록 실패, 환불 성공이다. (2) 그 줄이 출력에 정확히 한 번 나온다. 판정 거절과 오류 경로는 batch 3 의 `formatRefundOutcome` 이 이미 그 줄로 시작한다. 환불 성공은 계획 줄 뒤에 붙이는 결과 블록의 첫 줄이 맨 앞 줄과 겹치지 않게 처리해야 한다. (3) `--orphan` 출력은 이전과 같다. 실행 시각 줄을 더하지 않는다.
- refund-run.test.mjs: 기존 `runRefund` 호출마다 `lines[0]` 이 `실행 시각: 2026-10-09T14:00:00+09:00`(`NOW` = `2026-10-09T05:00:00.000Z`)이고 그 줄이 한 번만 나오는지 단언한다. `it.each` 두 블록은 본문에 한 번씩 넣는다. `--orphan` 호출 둘은 반대로 `실행 시각` 으로 시작하는 줄이 없음을 단언한다.
- 예상 diff(추정): refund-run.mjs +15/-5, 시험 +30.
- 되돌리면 빨개지는 시험: 감싸는 부분을 빼면 새 `lines[0]` 단언 전부(dry-run·환불 성공·거절·오류 행)가 빨개진다. 환불 성공 경로의 중복을 빼먹으면 "한 번만" 단언이 빨개진다. `--orphan` 에 줄을 잘못 더하면 반대 단언이 빨개진다.

**batch 5 메모**

- refund.mjs 머리말(주석만 바꾼다). 7행 "168시간 기간은 이 시각으로 잰다"를 "환불 기간은 이 시각으로 잰다"로 바꾼다. 9행은 "안 열었으면 문의가 환불 기간 안인지 본다. 기간은 결제 확인 날짜(한국 시각)의 다음 날을 1일로 세어 7일째 날 23:59:59 KST 까지다. 8일째 날 00:00:00 KST 부터는 기간 밖이다. 터미널 시간대와 상관없다"로 바꾼다. 출력 첫 줄이 실행 시각이라는 안내(`--orphan` 제외)를 더한다. 운영 절차에 ADR-0003 2절 보류 규칙 문장을 새 항목으로 더한다. 문장은 task 2절의 것을 그대로 쓴다: "약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 문의는 열어보기 코드가 선 뒤에 이 스크립트로 판정하고 출력 첫 줄의 실행 시각을 체크리스트에 적는다". 원문은 ADR-0003 2절 "약관 배포 뒤 환불 문의 보류"(`context/TASK-0a.md` 119행)와 체크리스트 항목 줄(134행)이다.
- docs/architecture.md 212행: "그다음 결제 확인 뒤 168시간 안인지 본다"를 "그다음 문의 접수 시각이 환불 기간(결제 확인 날짜의 다음 날을 1일로 센 7일째 날 23:59:59 KST 까지) 안인지 본다"로 바꾼다. 그 뒤 "기간은 스크립트를 돌린 시각이 아니라 문의 접수 시각으로 잰다" 문장은 그대로 맞다. 문서 머리의 `last-reviewed` 는 건드리지 않는다.
- V7 확인. Grep 도구로 두 식을 돌려 0줄을 확인하고 명령과 출력을 6절 `V 대조` 칸에 적는다(PR 본문용).
  - 첫 식: 패턴 `REFUND_WINDOW_MS|168\s*\*\s*60|168시간`, 경로 `apps/web/server/refund` 와 `scripts/ops`.
  - 둘째 식: 패턴 `\.(getDate|getHours|getDay|setDate|setHours|getTimezoneOffset)\(|toLocale`. 경로 `apps/web/server/refund` 에서는 `decide-refund.ts`·`run-refund.ts`·`payment-canceller.ts` 를 본다. 경로 `scripts/ops` 에서는 glob `refund{,-adapters,-decision,-output,-rules,-run}.mjs` 로 시험 파일을 빼고 돌린다.
- 머리말은 주석이라 시험이 없다. revert-to-red 확인 대상은 V7 첫 식이다. 머리말 7·9행의 `168시간` 을 되돌리면 그 식이 다시 두 줄을 낸다. 보류 규칙 문장은 Grep 으로 `scripts/ops/refund.mjs` 에서 `실행 시각` 이 든 운영 절차 줄을 확인한다.
- 마지막으로 인수 명령을 돌려 열네 TC 가 모두 초록인지 확인한다(V1~V5, 단일 파일 단위 실행 가능).
- 예상 diff(추정): refund.mjs +8/-3, architecture.md +1/-1.

## 4. 검증 매핑

task 파일의 V1~V8 을 빠짐없이 옮겼다. 마지막 열은 V 문구 그대로다. 게이트 칸 근거는 가정 A10 이다. V1~V5 의 인수 명령은 이 task 밖 TC 의 실패도 함께 낼 수 있다. 판정은 V 문구에 적힌 TC 번호만 본다. 인수 시험 파일은 고치지 않는다. 기대값을 바꾼 시험마다 ADR-0002 근거 줄을 batch 를 끝낸 워커가 6절 `V 대조` 칸에 적는다. 오케스트레이터가 그 줄을 PR 본문에 옮긴다. 근거 위치는 기간이 ADR-0002 2절 환불 기간 끝·판정 3(`context/TASK-0a.md` 74·80행)이고 출력이 2절 출력·6절 `formatRefundOutcome`(88·91·378행)이다. 기대값을 바꾸는 시험은 batch 1 의 `decide-refund.test.ts`·`refund-decision.test.mjs`·`refund-run.test.mjs` 와 batch 3 의 `run-refund-output.test.ts`·`run-refund.test.ts`·`refund-output.test.mjs` 다. V7 두 식의 출력은 batch 5 가 만든다.

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 1 | unit | `decide-refund.test.ts`: 결제 확인 `2026-10-01T14:00:00+09:00` 의 `refundWindowEndsAt` 이 `2026-10-08T15:00:00.000Z` 이고 마지막 시각이 `2026-10-08T14:59:59.000Z`. 문의 `2026-10-09T00:00:00+09:00` 은 `window_expired` 와 두 시각. `2026-10-08T23:59:59.999+09:00` 은 `refund`. 모킹 0개 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-018·022·037 이 통과한다. 기간 거절의 `decision.windowEndsAt` 이 `2026-10-08T15:00:00.000Z`, `decision.windowLastSecond` 가 `2026-10-08T14:59:59.000Z` 이고 대조군 문의 `2026-10-08T23:59:59.999+09:00` 이 `refund` 다. 열람 거절과 기간 거절 모두 `cancel` 0회·`snapshot` 무변경·`exitCodeOf` 2 다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V1 | 1, 5 | integration | 명령 `corepack pnpm test test/acceptance integration_test/acceptance`. 단일 파일은 `corepack pnpm exec vitest run integration_test/acceptance/open-to-unlock/refund-run.test.ts` 와 `refund-inquiry.test.ts`. batch 1 끝에 TC-022 가 빨강에서 초록(착수 전 측정 A12). TC-018·037 은 매 batch 끝 초록 유지. batch 5 끝에 전체 확인 | `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-open-to-unlock-018·022·037 이 통과한다. 기간 거절의 `decision.windowEndsAt` 이 `2026-10-08T15:00:00.000Z`, `decision.windowLastSecond` 가 `2026-10-08T14:59:59.000Z` 이고 대조군 문의 `2026-10-08T23:59:59.999+09:00` 이 `refund` 다. 열람 거절과 기간 거절 모두 `cancel` 0회·`snapshot` 무변경·`exitCodeOf` 2 다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V2 | 1 | unit | `decide-refund.test.ts`: 결제 확인 `2026-10-01T14:00:00+09:00` 과 `2026-10-01T23:59:59+09:00` 의 끝이 같고 문의 `2026-10-08T23:59:59+09:00` 이 둘 다 `refund`. 문의 `2026-10-08T23:59:59.500+09:00` 도 `refund`. 모킹 0개 | 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 결제 확인 14:00 KST 와 23:59:59 KST 두 구매가 7일째 날 23:59:59 KST 문의로 모두 환불되고, `.500` 초 아래 문의도 `refund` 이며, 시계가 기간 끝보다 뒤인 실행도 문의가 안이면 환불된다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V2 | 1, 5 | integration | 같은 명령. batch 1 끝에 TC-021·035 가 빨강에서 초록. TC-019·020 은 초록 유지. 단일 파일은 `refund-run.test.ts` 와 `refund-inquiry.test.ts` | 같은 명령에서 TC-open-to-unlock-019·020·021·035 가 통과한다. 결제 확인 14:00 KST 와 23:59:59 KST 두 구매가 7일째 날 23:59:59 KST 문의로 모두 환불되고, `.500` 초 아래 문의도 `refund` 이며, 시계가 기간 끝보다 뒤인 실행도 문의가 안이면 환불된다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V3 | 3 | unit | `run-refund-output.test.ts`·`refund-output.test.mjs`: 환불·열람 거절·기간 거절·오류 네 갈래의 줄 배열이 첫 줄 `실행 시각: ` + `formatKst(ranAt)` 로 시작한다. 기간 거절에는 `환불 기간 마지막 시각: …` 줄이 있다. 마지막 줄이 `JSON.parse` 되고 `ranAt` 을 담는다. TS 와 JS 줄 배열이 같다. 모킹 0개 | 같은 명령에서 TC-open-to-unlock-023·055 가 통과한다. 환불·거절·오류 세 갈래 출력의 첫 줄이 `실행 시각: ` + `formatKst(ranAt)` 이고 `ranAt` 이 시계 값이며, 시계만 바꾼 실행은 `ranAt` 만 다르고 `outcome`·`decision` 이 같다. 기간 거절 출력에 `환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00` 이 있고 `168시간` 을 담은 줄이 없으며 마지막 줄이 `JSON.parse` 로 읽힌다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V3 | 3, 5 | integration | 같은 명령. batch 3 끝에 TC-023·055 가 빨강에서 초록. 단일 파일은 `refund-output.test.ts` 와 `refund-ran-at.test.ts`. TS `runRefund` 의 `ranAt` 은 착수 전부터 시계 값이다(`run-refund.test.ts` 159~172행) | 같은 명령에서 TC-open-to-unlock-023·055 가 통과한다. 환불·거절·오류 세 갈래 출력의 첫 줄이 `실행 시각: ` + `formatKst(ranAt)` 이고 `ranAt` 이 시계 값이며, 시계만 바꾼 실행은 `ranAt` 만 다르고 `outcome`·`decision` 이 같다. 기간 거절 출력에 `환불 기간 마지막 시각: 2026-10-08T23:59:59+09:00` 이 있고 `168시간` 을 담은 줄이 없으며 마지막 줄이 `JSON.parse` 로 읽힌다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V4 | 1, 2, 3, 4, 5 | integration | 같은 명령. TC-036·038·043 은 착수 전부터 초록이다. 매 batch 끝에 단일 파일 `refund-inquiry.test.ts` 로 초록을 확인한다(회귀 확인) | 같은 명령에서 TC-open-to-unlock-036·038·043 이 통과한다(관측이 바뀌지 않은 회귀 확인). |
| V5 | 1 | unit | `decide-refund.test.ts` 시간대 행렬: `UTC`·`Asia/Seoul`·`America/Los_Angeles` 에서 결제 확인 X(`2026-10-01T15:30:00Z`)·Y(`2026-10-01T14:30:00Z`)·`2026-10-01T15:00:00Z`·`2026-10-01T14:59:59.999Z` 의 `refundWindowEndsAt` 이 차례로 `2026-10-09T15:00:00.000Z`·`2026-10-08T15:00:00.000Z`·`2026-10-09T15:00:00.000Z`·`2026-10-08T15:00:00.000Z`. 전환이 먹는지 `getTimezoneOffset` 대조군. 모킹 0개 | 같은 명령에서 TC-open-to-unlock-044·054 가 통과한다. `TZ` 를 `UTC`·`Asia/Seoul`·`America/Los_Angeles` 로 바꿔도 X 환불·Y 기간 거절과 네 경계 시각의 `refundWindowEndsAt` 이 같고, 채우기 뒤 약관 배포와 열어보기 배포 사이 문의 둘이 `opened`·`decision.openedAt` D 로 거절되며 채우기 전 대조군 `decideRefund` 는 `refund` 다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V5 | 1, 3, 5 | integration | 같은 명령. batch 1 끝에 TC-054 가 빨강에서 초록. batch 3 끝에 TC-044 가 빨강에서 초록(Y 출력의 `환불 기간 마지막 시각` 때문). 단일 파일은 `refund-kst-window.test.ts` 와 `refund-before-deploy.test.ts` | 같은 명령에서 TC-open-to-unlock-044·054 가 통과한다. `TZ` 를 `UTC`·`Asia/Seoul`·`America/Los_Angeles` 로 바꿔도 X 환불·Y 기간 거절과 네 경계 시각의 `refundWindowEndsAt` 이 같고, 채우기 뒤 약관 배포와 열어보기 배포 사이 문의 둘이 `opened`·`decision.openedAt` D 로 거절되며 채우기 전 대조군 `decideRefund` 는 `refund` 다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V6 | 1, 3 | unit | `refund-decision.test.mjs`·`refund-output.test.mjs`: TC-021·022·044 의 결제 확인·문의 접수 시각 표를 TS 정본과 JS 사본에 같이 넣어 판정 결과(`windowLastSecond` 칸 포함)와 출력 줄 배열이 같다. `refundWindowEndsAt`·`refundWindowLastSecond` 값이 세 시간대에서 같다. 모킹 0개 | `scripts/ops/refund*.test.mjs` 비인수 테스트가 JS 판과 TS 판이 같은 결제 확인·문의 접수 시각 표(TC-open-to-unlock-021·022·044 의 시각 포함)에 같은 판정·같은 출력 줄을 냄을, `--inquiry-at` 없는 `main` 이 사용법 오류이고 결제 대행사·저장소 호출 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V6 | 1, 2, 4 | integration | `refund-run.test.mjs`(포트원·D1 대역): dry-run 이 `cancelPayment`·`markRefunded`·`claimRefund`·`completeRefund`·`releaseRefundClaim` 을 0회 부른다. 기간 끝 정각 문의가 거절된다. `--orphan` 호출 둘의 출력이 이전과 같고 `실행 시각` 줄이 없다. `refund.test.mjs` 는 고치지 않는다. `--inquiry-at` 없는 `main` 이 사용법 오류이고 포트원·D1 팩토리 호출 0회임을 기존 그대로 확인한다. 기대값을 바꾼 시험의 ADR-0002 근거 줄은 batch 를 끝낸 워커가 6절에 적는다 | `scripts/ops/refund*.test.mjs` 비인수 테스트가 JS 판과 TS 판이 같은 결제 확인·문의 접수 시각 표(TC-open-to-unlock-021·022·044 의 시각 포함)에 같은 판정·같은 출력 줄을 냄을, `--inquiry-at` 없는 `main` 이 사용법 오류이고 결제 대행사·저장소 호출 0회임을, dry-run 이 쓰기·취소 0회임을, `--orphan` 경로가 이전과 같음을 확인하고 통과한다. 기대값을 바꾼 테스트마다 ADR-0002 의 근거 줄이 PR 본문에 있다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V7 | 5 | static | Grep 도구(`rg` 와 같은 엔진)로 두 식을 돌린다. 첫 식 `REFUND_WINDOW_MS\|168\s*\*\s*60\|168시간` 은 `apps/web/server/refund` 와 `scripts/ops` 에 건다. 둘째 식 `\.(getDate\|getHours\|getDay\|setDate\|setHours\|getTimezoneOffset)\(\|toLocale` 은 시험 파일을 뺀 `apps/web/server/refund` 와 `scripts/ops/refund*.mjs` 에 건다. 둘 다 0줄. 명령과 출력을 6절에 적어 PR 본문에 싣는다 | `rg -n "REFUND_WINDOW_MS\|168\s*\*\s*60\|168시간" apps/web/server/refund scripts/ops` 출력이 0줄이고, `rg -n "\.(getDate\|getHours\|getDay\|setDate\|setHours\|getTimezoneOffset)\(\|toLocale" apps/web/server/refund scripts/ops/refund*.mjs --glob '!*.test.*'` 출력이 0줄이다(ADR-0002 3절 리스크). 두 출력을 PR 본문에 싣는다. |<!-- style-exempt: task V 원문 그대로 인용 -->
| V8 | 1, 2, 3, 4, 5 | static | 각 batch 끝에서 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/open-to-unlock-TASK-0b-r2` 의 마지막 줄이 `GATE_VERIFY_RESULT=green`. 래퍼가 install·단위 시험(인수 제외)·typecheck·lint·build 를 순서대로 돈다. 래퍼를 파이프·리다이렉트·서브셸로 감싸지 않는다. batch 5 끝의 결과를 V8 의 증거로 쓴다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |

## 5. 리스크·트레이드오프

- R1 리스크: 같은 규칙을 TS 정본과 JS 사본 두 곳에 적어 한쪽만 고치면 어긋난다. 대응: 대조 시험 둘이 같은 입력 표로 두 판의 판정 객체(`windowLastSecond` 포함)와 출력 줄 배열을 `toEqual` 로 견준다. 우회 줄(`delete tsOutcome.returned.windowLastSecond`)을 지워 대조를 엄격하게 되돌린다. TS 쪽 기대값은 인수 TC-021·022·023·044·055 가 따로 고정한다. 실행 흐름(선점·취소·기록)은 어댑터 모양이 달라 대조 대상이 아니다. 각자 시험한다.
- R2 리스크: 기간 끝 계산이 실행 환경 시간대를 읽으면 운영자 터미널 시간대에 따라 하루가 어긋난다(ADR-0002 3절 리스크). 대응: UTC 메서드와 고정 9시간 상수만 쓴다. batch 1 의 시간대 행렬(대조군 포함)과 인수 TC-044 가 `UTC`·`Asia/Seoul`·`America/Los_Angeles` 에서 같은 값을 본다. batch 5 의 V7 둘째 식이 지역 시간 메서드와 `toLocale` 이 코드에 없음을 확인한다.
- R3 리스크: 경계 한 칸 어긋남. 끝 정각을 안으로 세거나 KST 자정 정각 결제를 앞날로 세는 경우다. 대응: 끝 직전 1ms·끝 정각·`.500` 초·KST 자정 정각 결제·그 1ms 앞 결제를 TS·JS 표에 모두 넣는다. 비교는 `<` 하나다(옛 `>` 에서 바뀐다).
- R4 리스크: 판정 요약 1 의 해석(JS 출력 전체의 첫 줄)은 이 문서의 선택이다. ADR 이 직접 적은 것은 아니다. 대응: batch 4 하나에 가둬 두었다. 되돌리거나 고치려면 `refund-run.mjs` 와 그 시험만 본다. 규칙을 TS 배열 첫 줄로만 읽는 쪽으로 정해지면 batch 4 를 건너뛰어도 V1~V8 은 모두 충족된다. 다만 그때는 환불 성공 출력의 첫 줄이 `결제 아이디: …` 라 체크리스트에 옮겨 적을 줄을 운영자가 직접 찾아야 한다.
- R5 리스크: 이 task 가 main 에 들어가도 운영 환불 판정은 바로 바뀌지 않는다. 운영자가 로컬에서 스크립트를 돌리면 머지된 코드를 쓴다. 그래서 머지와 운영 배포 사이에 판정이 달라질 수 있다. 대응: 판정 바꾸기는 ADR-0003 배포 순서 5 의 배포에 든다(task 3절). 그 전 운영 문의는 TASK-8 체크리스트의 보류 규칙을 따른다. 이 task 는 머리말 운영 절차에 그 규칙 문장만 더한다. 규칙을 지키게 하는 일은 TASK-8 과 사람 몫이다.
- R6 리스크: 5개 파일 batch 가 둘(1·3)이다. 대응: 위 3절의 이유로 쪼개지 못한다. 각 batch 는 한 책임이고 변경량은 200줄 안쪽으로 본다(추정). 실제 diff 가 200줄을 넘으면 시험 보강 행(시간대 행렬의 JS 판)부터 줄인다.
- R7 리스크: 공용 심볼 fan-in. graphify skip 사유: `.planning/graphify-out/graph.json` 이 이 worktree 와 메인 체크아웃 어디에도 없다(`graphify explain "decideRefund"` 가 "graph file not found"로 끝났다). 대신 Grep 으로 사용처를 세었다.
  - 삭제하는 `REFUND_WINDOW_MS`: `apps`·`packages`·`test`·`integration_test` 안 사용처는 정의 파일 1곳(`decide-refund.ts`)뿐이다. import 하는 곳이 없다. 대조군으로 같은 방식의 Grep 이 `refundWindowEndsAt`·`refundWindowLastSecond` 를 쓰는 인수 시험 3곳(`integration_test/.../refund-run`·`refund-kst-window`·`refund-before-deploy`)을 잡았다. `scripts/ops/refund-decision.mjs` 의 `REFUND_WINDOW_MS` 는 별개의 사본이고 외부에서 import 하지 않는다.
  - 바뀌는 `decideRefund`·`formatRefundOutcome`(TS): 운영 코드 사용처는 `decideRefund` 가 `run-refund.ts` 1곳뿐이다. `apps/web/server/refund/` 를 import 하는 곳은 비인수 시험 5개 파일과 인수 시험 쪽 9개 파일(시험 7, `support/` 2, 읽기 전용)이다. 호출처가 5개를 넘는다. 호환성 전략: export 이름과 시그니처를 바꾸지 않는다. 소비자에게 닿는 변화는 `formatRefundOutcome` 배열 앞에 한 줄이 늘고 기간 거절 줄 하나의 이름이 바뀌는 것뿐이다. 소비자는 전부 시험이다. 인수 시험은 이미 새 꼴을 기대한다. 비인수 소비자는 이 task 의 batch 가 같이 고친다.
  - JS 쪽 `refund-decision.mjs` 는 `refund-rules.mjs`·`refund-run.mjs`·시험이 import 한다. `refund-rules.mjs` 는 `reconcile-*.mjs` 셋이 import 한다. 이 task 는 `refund-decision.mjs` 의 `IsoOffsetError`·`parseIsoWithOffset` 를 건드리지 않으므로 `reconcile-*.mjs` 에 닿지 않는다.
- R8 리스크: batch 2 의 감시 함수 시험이 구현 세부(`formatRefundOutcome` 호출 인자)를 본다. 대응: 이 시험이 지키는 것은 "결과마다 시계를 새로 읽지 않고 시작 때 읽은 한 값을 `ranAt` 으로 싣는다"는 ADR-0002 6절의 규칙이다. 출력이 `ranAt` 을 쓰기 시작하는 batch 3 이후에는 같은 규칙을 출력 줄이 간접으로도 보여 준다. 그래도 호출 인자 단언은 남겨 둔다. 규칙을 지키는 가장 싼 방법이기 때문이다.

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
이 task 는 `V 대조` 칸에 기대값을 바꾼 시험마다 ADR-0002 근거 줄을 함께 적는다(batch 1·3).
batch 5 는 V7 두 식의 명령과 0줄 출력을 적는다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

## N. Notes

- 착수 지점: 3767de9
- 착수 전 측정(2026-10-14, 이 worktree, cut base `3767de9`).
  - 환불 인수 파일 여섯 개(`refund-run`·`refund-inquiry`·`refund-output`·`refund-kst-window`·`refund-ran-at`·`refund-before-deploy`)의 14 TC 중 빨강 7개(TC-021·022·023·035·044·054·055)와 초록 7개(TC-018·019·020·036·037·038·043).
  - 비인수 환불 시험 열 파일(`apps/web/server/refund/__tests__/*`, `scripts/ops/refund*.test.mjs`) 163건은 모두 초록.
  - batch 끝마다 인수 TC 가 이렇게 바뀔 것으로 본다. batch 1 끝에 021·022·035·054 가 초록이 되고 batch 3 끝에 023·044·055 가 초록이 된다. 018·019·020·036·037·038·043 은 내내 초록이다. 이 예측과 다르면 그 batch 의 해당 변경을 의심한다.
- 첫 판 blocked 기록(2026-10-12 `regression`)은 그 판 PR 에서 풀렸다(task N절). 이번 판은 `apps/web/server/open-step/**` 를 import 하지 않는다.
- 읽은 범위: brief, 이 task 파일, `context/TASK-0a.md`, `context/TASK-0b.md`, 환불 코드와 시험, 이 task 의 첫 판 구현 문서다. 다른 task 의 `tasks/TASK-M.md` 와 `tasks/INDEX.md` 는 읽지 않았다. 검증 매핑 표 형식을 맞추려고 `impl/TASK-1.md` 4절만 훑었다. 코드 사실은 거기서 가져오지 않았다.
- 워커의 `rg` 권한: 워커 권한 목록(`ultra.config.json` allowlist)에 `rg` 가 없어 V7 은 Grep 도구로 돌린다. 식과 경로는 task 원문 그대로다.
- `GATE_MAPPING` 결과(이 문서를 쓴 직후 `python3 ~/.ai-config/scripts/verify_gate_mapping.py open-to-unlock TASK-5`): `GATE_MAPPING=skipped tasks=0 fail=0 warn=0 skipped_format=1 scope=assignment-only`. 사유는 task 「4. 검증 기준」의 V 줄이 `V1 [integration]:` 꼴이라 스크립트가 V 항목을 읽지 못한 것이다. 그래서 4절의 V 전수 기록과 게이트 값 검사를 손으로 했다(판정 요약 「남은 위험」).
