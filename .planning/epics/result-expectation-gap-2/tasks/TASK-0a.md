<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-28
last-reviewed: 2026-11-28
status: done
epic-key: result-expectation-gap-2
task-id: TASK-0a
deps: []
kind: scaffold
owner_function: engineer
risk: high
implements: [REQ-result-expectation-gap-2-002, REQ-result-expectation-gap-2-005]
decided-by: [ADR-0054]
input-docs:
  - .planning/epics/result-expectation-gap-2/brief.md
  - .planning/epics/result-expectation-gap-2/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-2-TASK-0a-1057d684ec6f
---

# TASK-0a: 출발 브랜치 전제와 ADR-0054 확인 항목을 답하고, 유료 안내 자리 골든을 B 에서 뽑으며, 시험 도움을 실제로 두고 나머지 6절 심볼은 스텁으로 둔다

## 1. 목적

lite 경로(ADR-0028) 진입 웨이브의 첫 task 다. 사용자에게 보이는 화면은 바꾸지 않는다. 옛 epic 브랜치가 epic root 에 들어 있는지 먼저 본다. Source 를 읽어야 아는 사실(ADR-0054 N절 확인 1~8 과 S4a 가 더한 9~14)을 답하고 멈출 사유가 있으면 멈춘다. 유료 안내 자리 골든을 B 에서 뽑는다. 인수 시험이 assertion 으로 red·green 을 낼 수 있게 시험 도움을 실제로 둔다.

- 연결되는 brief 능력 (Capability): ADR-0054 2.3(서비스 이름 값과 Key 상수), 2.4(덩어리 셈 도움), 2.5(골든과 B), 6절 시그니처. 사본은 `context/TASK-0a.md`.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TASK-0d 는 6절 심볼과 시험 도움을 import 해 시험을 쓸 수 있다. 골든 셋이 B 기준으로 커밋돼 있다. 확인 답이 `impl/TASK-0a.md` 에 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 이름과 자리는 `context/TASK-0a.md` 5절(「실제」·「스텁」 표지)이다. 옛 브랜치에 이미 있는 심볼은 다시 만들지 않고 시그니처만 대조한다.
  - batch 0 (전제): `git merge-base --is-ancestor origin/epic/result-expectation-gap HEAD`. 종료 0 이 아니면 아무것도 고치지 않고 멈춘다(V5).
  - batch 1 (아무것도 고치기 전): 확인 1~14 를 코드를 읽고 돌려 답한다(`context/TASK-0a.md` 6절). B 는 `git merge-base HEAD origin/main` 이다. 확인 12 의 결과를 `.planning/epics/result-expectation-gap-2/impl/baseline-red.json`(칸 `sourceCommit`·`failures`)에 쓴다. 확인 답을 `.planning/epics/result-expectation-gap-2/impl/TASK-0a.md` 「확인 기록」 에 쓴다. 멈춤 조건에 걸리면 이 batch 커밋만 남기고 멈춘다(V5).
  - batch 2 (시험 도움, 새 파일): `apps/web/test-support/folded-out-chunks.ts`, `apps/web/test-support/paid-slot-golden.ts`, `apps/web/test-support/result-layout-browser.ts`(시험용 앱 서버는 확인 11 의 길), 앞 둘의 단위 시험(`apps/web/test-support/__tests__/`). 브라우저를 띄우는 도움은 CIC-0001(브라우저 받기 단계 없음)에서 돌면 안 되므로 단위 시험을 두지 않고 확인 스크립트 `apps/web/scripts/qa/result-layout-probe.ts`(그 도움을 한 번 불러 JSON 을 찍는다)로 본다. 스크립트는 같은 폴더 `first-view-check.ts` 처럼 `node` 로 바로 돈다.
  - batch 3 (골든): `apps/web/scripts/dump-paid-slot-golden.ts` 와 `apps/web/package.json` 스크립트 `paid-slot:golden`. `git worktree add` 로 B 를 꺼내 이 batch 의 스크립트·도움 파일을 추적하지 않는 파일로 복사해 돌린다. 결과 `apps/web/test-support/__fixtures__/paid-slot-golden/<state>.<locale>.html` 만 task 브랜치로 옮기고 B worktree 를 지운다(`context/TASK-0a.md` 4절 S4a 보충).
  - batch 4 (6절 심볼): 새 파일 `apps/web/components/result-layout/ux-key-2.ts`(실제). `getResultServiceName` 실제(확인 2 의 자리에서 en 이름을 읽는다, null 없음). 스텁: `resultBodyGridRows`(빈 문자열), `ResultPageFrameProps.uxKey`(받기만 한다), `ResultServiceNameLine`(시그니처만, 어디서도 그리지 않는다). `RESULT_SPLIT_BODY_CLASS`·`RESULT_SPLIT_SLOT_CLASS` 는 이미 있는 값을 export 만 한다. ADR-0054 6절 심볼 export 줄 시험 `apps/web/test-support/__tests__/adr-0054-exports.test.ts`(선례 `adr-0053-exports.test.ts`).
  - 확인 기록: `.planning/epics/result-expectation-gap-2/impl/TASK-0a.md`, PR 본문.
- 명시적 제외 (non-goals): `RESULT_BODY_CHILD_ORDER` 값, `resultBodyLayout` 판정, `ResultBody` 조립, 서비스 이름 줄 그리기, 게이트 시험 여섯(모두 TASK-2). `.github/workflows/ci.yml`(인프라 소유, TASK-1). 인수 시험 경로 `test/acceptance/`·`integration_test/acceptance/`(QA 소유, TASK-0d·TASK-3). 옛 epic 브랜치를 들이는 머지(사람 대기 1). `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 페이지 HTML 전부(순서·두 단·유료 안내 자리 안쪽), 결제 화면, 이벤트 넷과 동의, 옛 골든 `test/acceptance/result-expectation-gap/__golden__/`, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: 없다.
- 외부 자원·결정: 사람이 `origin/epic/result-expectation-gap` 을 epic root 에 들여 둔 상태(INDEX N절 사람 대기 1). ADR-0054 2.3~2.5·6절·N절(사본 `context/TASK-0a.md`). 워커 머신의 Node 22.23.4(`.nvmrc`)와 Playwright Chromium.

## 4. 검증 기준

- [ ] V1: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 CI 필수 체크에서 빼는 명령이다(lite, `plan-infra-07`). `git diff --stat epic/result-expectation-gap-2 -- test/acceptance integration_test/acceptance .github` 출력이 비어 있다.
- [ ] V2: `corepack pnpm test apps/web/test-support/__tests__ apps/web/components/result-layout` 가 통과하고 건너뜀이 0 이다. 새 도움의 단위 시험이 그 안에서 돈다: `countFoldedOutChunks` 손 조각 넷(직계 자식 여섯이면 6, 열린 `section_body` 하나만 셈, 결과 본문 밖 요소 안 셈, `result_body` 0개·2개면 throw), `normalizePaidSlotMarkup` 둘(속성 순서만 다르면 같음, 글자 하나 다르면 다름), `paidSlotInnerMarkup` 의 `paid_slot` 없음 throw. `adr-0054-exports.test.ts` 가 6절 심볼 export 를 본다. PR 본문에 심볼마다 상태(실제·스텁·옛 브랜치에 이미 있음)를 한 줄씩 적는다.
- [ ] V3: 골든을 B 에서 뽑았고 다시 뽑아도 같다. `apps/web/test-support/__fixtures__/paid-slot-golden/` 에 `guide_card.ko.html`·`pre_open.ko.html`·`opened.ko.html` 이 있고 각 첫 줄 `sourceCommit` 이 B 의 40자 sha 이며 셋이 같다. B 는 batch 1 에서 `git merge-base HEAD origin/main` 으로 얻어 `impl/TASK-0a.md` 에 적은 값이다. B worktree 에서 `corepack pnpm --filter @crossfate/web paid-slot:golden --source-commit <B>` 를 한 번 더 돌려 결과 파일이 바이트까지 같다. 같은 명령을 B 가 아닌 커밋에서 돌리면 종료 1 이다.
- [ ] V4: 화면이 그대로다. `node apps/web/scripts/qa/result-layout-probe.ts` 가 `measureResultLayoutForTest` 로 시험용 앱 서버와 Chromium 을 실제로 띄워 결과 페이지 하나의 `fortune_summary`·`paid_slot`·`type_name` rect 를 폭 375·1280 에서 null 아님으로 잰 JSON 을 찍고 종료 0 이다(그 출력을 PR 본문에 싣는다). `RESULT_BODY_CHILD_ORDER` 와 `resultBodyLayout` 의 값이 epic root 와 같다(`git diff epic/result-expectation-gap-2 -- <확인 5 의 두 파일 자리>` 에 그 값 줄이 없다). epic root 에서 뽑은 지금 `paid_slot` 안쪽 마크업이 골든 셋과 `normalizePaidSlotMarkup` 기준으로 같다는 결과를 PR 본문에 적는다.
- [ ] V5: 확인 기록(`impl/TASK-0a.md`·PR 본문)에 확인 1~14 의 답이 한 줄씩 있다. 아래에 걸리면 멈춘다.
  - (가) batch 0 의 전제 명령이 종료 0 이 아니다: 아무것도 커밋하지 않고 `BLOCK_REASON=needs_human` 으로 멈추고 사유에 「epic root 에 origin/epic/result-expectation-gap 이 들어 있지 않다(INDEX 사람 대기 1)」 를 적는다.
  - (나) 확인 2 에서 영어 판 서비스 이름이 코드에 없다: batch 1 커밋만 남기고 `BLOCK_REASON=spec_gap` 으로 멈추고 사유에 ADR-0054 상류 확인 요청 「영어 판 서비스 이름」 의 질문·선택지·제안을 적는다.
  - (다) 확인 4 의 결과 본문 안 덩어리 최댓값이 6 이상이다: 같은 방법으로 멈추고 사유에 상류 확인 요청 「결과 본문 안 덩어리가 여섯」 과 렌더별 셈 값을 적는다.
  - (라) 확인 6·11 에서 워커 머신에서 Chromium 이나 시험용 앱 서버를 띄울 수 없다: `BLOCK_REASON=needs_human` 으로 멈추고 사유에 그 출력 첫 줄을 적는다(ADR-0054 확인 6 「안 되면 task 를 짜기 전에 7절과 6절을 고친다」).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- batch 순서를 지킨다. 골든은 B 판 렌더라 batch 4 의 운영 파일 변경과 무관하지만, 확인 12 의 실패 목록은 아무것도 고치기 전 epic root 에서 뽑아야 한다.
- 2026-11-28 S4a 가 본 epic root 는 main 머리(904d30c6)와 같고 옛 브랜치 커밋이 없었다(`context/TASK-0a.md` 1절). 사람 대기 1 이 풀린 뒤에 이 task 가 ready 가 되어야 한다.
- 확인 7(순서·마크업을 단언하는 기존 시험 목록)은 TASK-0d 가 고칠 대상의 출발점이다. 시험 파일 경로와 시험 이름, 단언이 순서·두 단 판정·통째 마크업 가운데 무엇인지 적는다. 시험 이름·주석이 「유형 먼저」·「열람 결과는 한 단」 을 문장으로 박았는지도 적는다.
- 확인 13 의 답(ADR 7절 명령 2 가 그대로 도는지)은 TASK-1 이 쓴다.
- `result-layout-browser.ts` 는 `first-view-check.ts` 처럼 playwright 를 부를 때만 동적으로 불러온다. 그래야 `adr-0054-exports.test.ts` 가 이 모듈을 import 해도 CIC-0001 에서 브라우저를 찾지 않는다.
- 영어 이름을 새로 짓지 않는다. 확인 2 가 찾은 기존 문구 키나 상수를 읽는다.
- 남은 위험: 확인 12(인수 시험 전체 한 번, 앞 에픽 기록상 조각 하나에 6~8분)와 골든 뽑기가 길다. 세션 안에 못 끝내면 끝난 batch 까지 커밋하고 이어받게 PR 에 적는다.

### blocked 사유 (2026-11-28)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: epic root 에 origin/epic/result-expectation-gap 이 들어 있지 않다(INDEX 사람 대기 1) — 옛 브랜치에만 있는 커밋 31개, 전제 명령 종료 코드 1 · 세션 f9c17fdf-22b4-4afb-96c4-fa4e6dc7deee · 기록: ultra_run_one (2026-11-28)
