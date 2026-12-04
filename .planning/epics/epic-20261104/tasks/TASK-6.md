<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-6
deps: [TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-5]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261104-027, REQ-epic-20261104-028, REQ-epic-20261104-040, REQ-epic-20261104-041, REQ-epic-20261104-042, NFR-epic-20261104-01, NFR-epic-20261104-02]
tested-by: [TC-epic-20261104-030, TC-epic-20261104-031, TC-epic-20261104-043, TC-epic-20261104-044, TC-epic-20261104-045, TC-epic-20261104-046]
decided-by: [ADR-0029, ADR-0030]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-6.md
  - .planning/epics/epic-20261104/context/TASK-4.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-6-c928846682b4-r2
---

# TASK-6: 모든 화면을 잇는 통합 흐름으로 남은 합니다체·83건 문장을 닫고 이벤트 묶음·GA4 차단 동작을 확인하며 불러오는 중 표시, 대비·첫 화면 검사 스크립트, 배포 체크리스트를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.9(해요체·83건 전체), 2.10(대비·첫 화면 도구), 2.11, 2.12(공통), 2.13, ADR-0030 2·6절(원문 사본 `context/TASK-6.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 아홉 화면 어디에도 합니다체 종결과 83건 지적 문장이 남지 않는다. 이벤트 다섯이 허용한 매개변수만 싣고 동의가 없으면 나가지 않으며 GA4 가 막혀도 화면 동작이 같다. 결과·결제·초대·궁합 화면이 데이터를 기다리는 동안 1초 안에 불러오는 중 표시가 보인다. 사람이 배포할 커밋에서 대비·첫 화면 검사를 돌릴 도구와, 배포 전 확인부터 롤백까지 적을 체크리스트가 있다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 불러오는 중: `apps/web/components/common/PageLoadingIndicator.tsx`, `apps/web/app/[locale]/result/[id]/checkout/loading.tsx`·`apps/web/app/[locale]/match/[id]/checkout/loading.tsx`(새 파일), `apps/web/app/[locale]/invite/[id]/loading.tsx`·`apps/web/app/[locale]/match/[id]/loading.tsx`(Key·문구를 이 표시로), 시험 도움 `apps/web/test-support/epic-20261104/screens.ts` 의 `streamRouteForTest`.
  - 남은 문장: TC-030·031 이 짚는 남은 위반을 그 출처에서 고친다(이 에픽 새 키·컴포넌트에 글자로 박힌 글 포함). 결과 문장 사전(`packages/narrate/**`)을 고치면 같은 PR 에서 `selection-base.json` 을 다시 뽑는다(ADR-0030 7절 PR 묶음).
  - 검사 도구: `apps/web/scripts/qa/{contrast-audit,first-view-check}.ts` 몸체(`AUDIT_SCREENS`·`SITE_THEMES`·`auditContrast`·`FIRST_VIEW_SIZES`·`checkFirstView`)와 픽스처 시드 스크립트(개발 서버 저장소에 P1·P2 결과·초대·잠긴 궁합·열기 전 구매를 넣는다). `playwright` 는 루트 개발 의존성에 있다. `@axe-core/playwright` 는 없다(아래 3절).
  - 배포 체크리스트: `.planning/epics/epic-20261104/deploy-checklist.md` 를 ADR-0030 6절 꼴(항목 열셋, 칸 셋, 항목별 근거 칸)로 만든다. 모든 상태는 「미확인」 이다. 이 task 가 아는 값(`HAEYO_EDITION_LIVE_AT` 자리값, 골든 넷·`selection-base.before.json` 의 `source_commit`, 각 검사 스크립트 실행 명령)을 근거 칸 안내에 적는다.
- 명시적 제외 (non-goals): 화면 배치·이벤트 보내는 자리 바꾸기(TASK-1·2·5 가 끝냈다. 이 task 의 TC 가 그 결함을 짚으면 고치되 그 범위만), 새 CI job(ADR-0030 4절 B), `HAEYO_EDITION_LIVE_AT` 의 실제 값(배포 PR), 운영 배포, GA4 속성 설정(운영자), 인수 시험 경로.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 결과 `loading.tsx` 의 지금 Key(`ux.result_expectation_gap.01.loading_indicator`)와 문구, 앞 task 들이 green 으로 만든 TC 전부, `corepack pnpm build` 산출물에 개발용 스크립트·시험 도움이 들지 않는 것.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-5(이 task 는 모든 구현 task 에 기대는 통합 흐름 task 다)
- 외부 자원·결정: `@axe-core/playwright` 개발 의존성 추가. 무인 워커는 패키지를 더할 수 없으므로(하네스 훅이 막는다) `contrast-audit.ts` 가 그 패키지를 import 해야 하면 그 파일 몸체를 쓰고 PR 을 draft 로 둔 채 needs_human 으로 끝내며 사유에 「`corepack pnpm add -D -w @axe-core/playwright` 를 사람이 돌린다」 를 적는다(INDEX N절 사람 대기). typecheck·lint 가 그 import 때문에 red 가 되지 않게 의존성이 들어오기 전에는 동적 import 로 둔다.

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task6-` 에서 TC-epic-20261104-030·031·046 이 통과한다(해요체 위반 0, 83건 그대로 보이는 행 0, 불러오는 중 1초 안).
- [ ] V3 [widget]: `corepack pnpm test test/acceptance/epic-20261104/task6-` 에서 TC-epic-20261104-043·044·045 가 통과한다(`checkout_view` 는 결제 화면에서만, 새 이벤트 매개변수·식별자 없음·거부 0건, GA4 차단 때 동작 그대로).
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 에서 이 에픽 자동 TC 42개가 모두 통과한다(통합 흐름 확인. 실패가 있으면 그 TC 와 까닭을 PR 본문에 적는다).
- [ ] V5 [static·device 준비]: `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 가 종료 코드 0 이다. `.planning/epics/epic-20261104/deploy-checklist.md` 에 ADR-0030 6절 항목 열셋이 모두 있고 각 항목에 상태·확인 시각·근거 칸이 있다. device_manual TC-epic-20261104-003·034·047·048 의 서명 준비로 PR 본문에 두 검사 스크립트와 시드 스크립트의 실행 명령, 이 PR 커밋에서 한 번 돌린 결과(돌릴 수 없으면 그 까닭)를 적는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 시험 파일 머리 문구 단언은 선행 task 들이 채운 상수만 견준다. 이 task 는 모든 구현 task 뒤라 다섯 함수를 모두 불러도 된다(INDEX 3절).
- TC-048 은 `phase: post_deploy` 라 S5 에서 서명을 요구하지 않는다. 체크리스트 「판정 기간 감시(H)」 칸이 그 근거 자리다.
- 남은 위험: `@axe-core/playwright` 가 들어오기 전에는 대비 검사를 돌릴 수 없다. 배포 전 확인 6 이 막히므로 사람 대기로 올린다.

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현과 게이트는 끝났고 QA 소유 인수 시험 두 건만 고치면 된다. 대비 검사 패키지 설치는 사람 대기다(PR #504 draft) · 세션 d1d71ae3-e4a8-4cb3-b40f-fb45e24fa1ea · 기록: ultra_run_one (2026-11-13)

### 시험 수정 요청 (2026-11-13)

QA 시험 수정 task TASK-18 를 만들었다. 대상: `test/acceptance/epic-20261104/task6-events.test.tsx`, `integration_test/acceptance/open-to-unlock/support/ux-copy.ts`. 그 PR 은 이 task PR 가지 `feat/epic-20261104-TASK-6` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-13, TASK-18)

QA 시험 수정 task TASK-18 PR #506 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### blocked 사유 (2026-11-14)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #504 (https://github.com/sean5940/crossfate/pull/504) · head 1a92c43 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=1a92c439 tree=e90153431c90a615d9ce872f2931a397bb13e2ec tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-14)

### 검토 지적 재작업 (2026-11-14)

무슨 일: 독립 검토의 차단 finding 이 반증에서 살아남았다. 막지 않고 task 를 todo 로 되돌렸다(재작업 1/2회째)
다음: 이 task 를 집은 워커가 열린 PR #504 가지를 이어 받아 아래 지적을 고친 커밋을 push 한다. 지적이 구현 문서·PR 본문의 기록과 실제가 어긋난다는 것이면 기록을 사실대로 고친다. 지적이 틀렸다고 판단하면 코드를 바꾸지 말고 구현 문서 6절에 반박 근거(파일·줄·명령 출력)를 적은 커밋을 push 한다
근거: PR #504 · head fb850ab · 검증: sdlc_task_verify (2026-11-14)
- F1 · build-engineer-01 · 차단 · 문서결함
  apps/web/i18n/open-step-checkout.json:12 (head) 의 ko openStepContract.deliveryMethod 가 「…열어보기 버튼이 보여요. 열어보기를 눌러야 리포트 본문이 열려요. …시작돼요.」 다. 같은 PR 에 머지된 QA 시험 integration_test/acceptance/open-to-unlock/support/ux-copy.ts:1961-1962 는 brief 「보이는 문구」 표 「제공 방법 칸 문장」 행을 글자 그대로 옮긴 「…열어보기 버튼이 보이고, 열어보기를 눌러야 리포트 본문이 열려요. …」 를 정본으로 두고, expectContractMessagesMatchUxdr(ux-copy.ts:1975, 1981)가 toBe 로 견준다. 그래서 TC-open-to-unlock-052(contract-screen.test.tsx)는 이 구현 값에서 red 다. TASK-18 impl(pr.diff:80-81, 86, 133)은 「TASK-6 이 값을 계획 글로 고치거나 사람이 이 차이를 받아들여 계획을 고친다」 고 적었지만 head 의 impl/TASK-6.md 에는 이 일에 대한 처리 기록이 없고 값도 그대로다. task 2절 「건드리면 회귀: 앞 task 들이 green 으로 만든 TC 전부」 와 brief 의 명시 문구를 어긴다. 해요체 위반을 없앤다는 V2 의 겉 문구(TC-030)는 맞췄지만, 계획에 적힌 문장과 같은 문장을 내야 한다는 사용자 의도는 채우지 못했다. 고치는 길: 값을 brief 원문으로 바꾸거나, 쉼표 규칙을 앞세울 거면 사람 결정을 받아 brief 와 시험 상수를 먼저 고친다.

### blocked 사유 (2026-11-14)

멈춘 이유: PR 의 CI 필수 체크가 green 이 아니거나 필수 체크가 하나도 없다 (`ci_red`)
재개 조건: CI 를 green 으로 돌리거나 필수 체크를 마련한 뒤(브랜치 보호 적용은 ci_required.py 출력. 보호를 걸 수 없으면 PR head 의 workflow 에 acceptance 밖 job 이 있어야 한다) todo 로 되돌린다
근거: PR #504 · head 100a38c · ci: {"excluded": ["CIC-0002 acceptance"], "failed": ["CIC-0001 local gates"], "jobs": {"CIC-0001 local gates": {"failed_step": 5, "rc": 1, "skipped_uses": 2, "steps": 3, "tail": "\nNumber of calls: \u001b[1m0\u001b[22m\n\u001b[31m\u001b[39m\n\u001b[36m \u001b[2m❯\u001b[22m apps/web/components/premium/__tests__/sale-checkout-form.test.tsx:\u001b[2m97:28\u001b[22m\u001b[39m\n    \u001b[90m 95| \u001b[39… · 검증: sdlc_task_verify (2026-11-14)

### S5 되돌림 2회차 (2026-11-14)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-034 (SGN-epic-20261104-06), S5 기기 서명 fail: TC-epic-20261104-047 (SGN-epic-20261104-08)
고칠 것: 실패 TC TC-epic-20261104-034, TC-epic-20261104-047 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 14f1eb436ce3

### S5 되돌림 3회차 (2026-11-15)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-047 (SGN-epic-20261104-09)
고칠 것: 실패 TC TC-epic-20261104-047 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 778ca245cd21

### blocked 사유 (2026-11-15)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #540 · head 7c34fd7 · tests: {"red": ["TC-epic-20261104-043"]} · {"assigned": ["TC-epic-20261104-030", "TC-epic-20261104-031", "TC-epic-20261104-043", "TC-epic-20261104-044", "TC-epic-20261104-045", "TC-epic-20261104-046"], "counts": {"TC-epic-20261104-001": {"run": 1, "skipped": 0}, "TC-epic-20261104-002": {"run": 1, "skipped": 0}, "TC-epic-20261104-004": {"run": 1, "skipped": 0}, "TC-epic-20261104-005": {"run": 1, "skipped": 0}, "TC-epic-20261104-006": {"run"… · 검증: sdlc_task_verify (2026-11-15)

### base 충돌 되돌림 (2026-11-15)

무슨 일: 워커 뒤 검증 에서 PR 가지가 epic root 와 충돌했다. 막지 않고 task 를 todo 로 되돌렸다
다음: 다음 워커 기동 때 하네스가 병합 중 worktree 를 준비하고 그 task 를 집은 워커가 충돌을 푼다
근거: PR #540 · head b2968b8 · base epic/epic-20261104 · 검증: sdlc_task_verify (2026-11-15)

### blocked 사유 (2026-11-15)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: PR #540 · head d846e9e · tests: {"ratchet_red": ["TC-epic-20261104-036"], "ratchet_red_files": ["integration_test/acceptance/epic-20261104/task3-pastel.test.ts"]} · {"assigned": ["TC-epic-20261104-030", "TC-epic-20261104-031", "TC-epic-20261104-043", "TC-epic-20261104-044", "TC-epic-20261104-045", "TC-epic-20261104-046"], "counts": {"TC-epic-20261104-001": {"run": 1, "skipped": 0}, "TC-epic-20261104-002": {"run": 1, "skipped": 0}, "TC-epic-20261104-004": {"run": 1, "skipped": 0}, "TC-epic-20261104-005": {"run": 1, "skipped": 0}, "TC-epic-20261104-006": {"run"… · 검증: sdlc_task_verify (2026-11-15)

### 시험 수정 요청 (2026-11-15)

QA 시험 수정 task TASK-29 를 만들었다. 대상: `integration_test/acceptance/epic-20261104/task3-pastel.test.ts`. 그 PR 은 이 task PR 가지 `feat/epic-20261104-TASK-6-r3` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-15, TASK-29)

QA 시험 수정 task TASK-29 PR #544 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.
