<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: done
epic-key: ad-mode-global-redo
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-ad-mode-global-redo-001, TC-ad-mode-global-redo-002, TC-ad-mode-global-redo-003, TC-ad-mode-global-redo-004, TC-ad-mode-global-redo-005, TC-ad-mode-global-redo-006, TC-ad-mode-global-redo-007, TC-ad-mode-global-redo-008]
decided-by: [ADR-0061]
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
  - .planning/epics/ad-mode-global-redo/context/TASK-0d.md
related:
  - .planning/epics/ad-open-global/tasks/INDEX.md
supersedes: null
superseded-by: null
evidence: verify-ad-mode-global-redo-TASK-0d-4f7539ed4190
---

# TASK-0d: 인수 시험 TC-001~008 작성과 앞 에픽 인수 시험의 미리 준비 꼴 고침

## 1. 목적

테스트 계획의 TC 여덟을 인수 시험으로 옮기고, ADR-0061 2.1 의 미리 준비로 기대가 바뀌는 앞 에픽 인수 시험을 새 꼴로 고친다. 이 저장소에서 인수 시험 경로는 QA 소유라 TASK-0a 대신 이 task 가 쓴다(INDEX N절).

- 연결되는 brief 능력 (Capability): 테스트 계획 2절 TC-ad-mode-global-redo-001~008, 4절 실행 환경, 5절 회귀 보존.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task(TASK-1)가 green 으로 만들 기준이 생긴다. TC-001~007 은 지금 패널로 assertion 실패(red), TC-008 은 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 `test/acceptance/ad-mode-global-redo/`: TC-001~007(widget, 파일 머리 `// @vitest-environment jsdom`)과 공통 도우미(`support/`).
  - 새 `integration_test/acceptance/ad-mode-global-redo/`: TC-008(integration, 파일 머리 `// @vitest-environment node`). 이 에픽 새 모듈(`ad-consent`·`ad-consent-client`·새 메시지 칸·`uxKeyRedo`)을 import 하지 않는다.
  - 앞 에픽 `test/acceptance/ad-open-global/`·`integration_test/acceptance/ad-open-global/` 고침(context/TASK-0d.md 3절 표):
    - TC-ad-open-global-002(`task3-offer.test.tsx` 199~203행 근처): 누르기 전 0건 → 마운트 뒤 준비 1건, 누를 때 늘지 않음, `shows` 1.
    - TC-ad-open-global-004(`task2-panel.test.tsx` 87행 근처): `failNotFinished` → `early_close_message`·`rewatch_button`.
    - TC-ad-open-global-007(`task2-panel.test.tsx`): 누른 뒤 빈 재고 → 마운트 뒤 빈 재고, unsupported 문구 분리.
    - TC-ad-open-global-009(`task2-events.test.tsx`, `vi.mock` 50~53행의 `gptRewardedAdDriver: { show }` → `prepare`): `reveal` 대상과 no_fill 이벤트 기대.
    - TC-ad-open-global-005(`task3-screens.test.ts` 414행)·006(같은 파일 473행): 광고 모드 SSR 의 `watch_button` 1개 단언 → 첫 렌더는 `preparing` 상태(테스트 계획 5절에 없는 회귀, N절 기본 갈래).
    - `env.test.tsx`(70~75행 `driver.show(...)`·`driver.calls`): 대역 `prepare`·`shows` 꼴로.
  - `.planning/epics/ad-mode-global-redo/impl/TASK-0d.md`: 구현 문서.
- 명시적 제외 (non-goals): 제품 코드(`apps/`·`packages/`), 엔지니어 소유 단위 시험, `.github/`. TC-ad-open-global-001·003·008·010 과 결제 화면 인수 시험은 고치지 않는다(실제로 깨지지 않는 한).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 가운데 위 목록 밖 TC 는 이 task 뒤에도 green 이다. jsdom 쿠키를 파일 안 시험끼리 나누므로 `resetAdConsentForTest()` 와 `ad_consent` 쿠키 지우기를 시험마다 끝에 둔다(테스트 계획 4절).

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼·`fakeRewardedAdDriver.prepare/shows`·`seedAdConsentForTest`·새 메시지 칸).
- 외부 자원·결정: 승인된 테스트 계획(context/TASK-0d.md 2절 원문), TASK-0a 구현 문서의 확인 요청 2~6 답.

## 4. 검증 기준

- [ ] V1: `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다(CIC-0001 다섯 명령. 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다).
- [ ] V2: red-first. `corepack pnpm test test/acceptance/ad-mode-global-redo` 에서 이름이 `TC-ad-mode-global-redo-001`~`007` 로 시작하는 시험이 모두 실패하고, 실패 원인이 모두 assertion(`AssertionError`·`expect(...)` 실패)이다. import 오류·`TypeError: ... is not a function`·문법 오류로 실패한 시험이 0건이다.
- [ ] V3: baseline. `corepack pnpm test integration_test/acceptance/ad-mode-global-redo` 의 TC-ad-mode-global-redo-008 이 green 이다(승인된 테스트 계획이 `baseline: green` 을 단 유일한 TC). 그리고 `git grep -nE "ad-consent|uxKeyRedo|AD_UNAVAILABLE_REASON_ATTR|unavailableText" -- integration_test/acceptance/ad-mode-global-redo` 가 0건이다.
- [ ] V4: 앵커. `git grep -hoE "TC-ad-mode-global-redo-00[1-8]" -- test/acceptance/ad-mode-global-redo integration_test/acceptance/ad-mode-global-redo | sort -u` 가 여덟 줄이고, 각 TC-ID 는 `it(`·`test(` 이름 문자열 앞머리에 있다.
- [ ] V5: 앞 에픽 고침. `corepack pnpm test test/acceptance/ad-open-global integration_test/acceptance/ad-open-global` 에서 실패한 시험 이름이 모두 `TC-ad-open-global-002`·`004`·`005`·`006`·`007`·`009` 가운데 하나로 시작하고(지금 패널은 누를 때 요청이라 red 가 정상) 실패 원인이 assertion 이다. 그 밖의 TC 는 green 이다.
- [ ] V6: 변경 범위. `git diff --name-only epic/ad-mode-global-redo...HEAD` 의 모든 경로가 `test/acceptance/ad-mode-global-redo/`, `integration_test/acceptance/ad-mode-global-redo/`, `test/acceptance/ad-open-global/`, `integration_test/acceptance/ad-open-global/`, `.planning/epics/ad-mode-global-redo/impl/` 아래다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md, ~/.ai-config/references/ui-quality.md
- 머리 단언 규칙(plan-qa-07): 각 TC 가 쓰는 상수·도우미 성질은 그 TC 안에서 먼저 본다. 여러 TC 의 `beforeAll`·`afterEach` 에서 TASK-1 몫 동작(마운트 때 준비, 새 상태 Key)을 견주지 않는다. 공통 머리에는 렌더·정리만 둔다.
- 기본 갈래: 테스트 계획은 인수 시험 작성 task 를 TASK-0b 로 부른다. 이 저장소에서는 TASK-0d 가 그 자리다(INDEX N절). 근거 테스트 계획 4절·5절.
- 기본 갈래: TC-ad-open-global-005·006 의 SSR `watch_button` 단언은 테스트 계획 5절 목록에 없지만 ADR-0061 2.1·2.2(첫 phase `preparing`) 때문에 TASK-1 뒤 red 가 된다. 「첫 렌더에 `R.<NN>.preparing_message` 1개, `A.<NN>.watch_button` 0개」 로 고치고 나머지 단언은 그대로 둔다. 근거 ADR-0061 2.2 표 loading 행, 테스트 계획 5절 머리 「이 에픽 AC 가 같은 화면을 다시 정해서 기대가 바뀐다」. 판정 요약에 적는다.
- 기본 갈래: 테스트 계획 5절 「고치지 않는 것」 의 TC(001·003·008·010)가 TASK-0a 대역 변경으로 실제로 깨지면 같은 꼴로 고치고 판정 요약에 적는다. 근거 ADR-0061 2.7.
- 기본 갈래: 확인 요청 5(페이지 요소의 쿠키 인자)가 「인자 없음」 이면 TC-008 흉내 (3) 은 HTML 비교만 남긴다. 근거 테스트 계획 N절 확인 요청 5.
- 남은 위험: 루트 `test/`·`integration_test/` 는 typecheck 밖이라 타입 오류가 런타임에서야 드러난다. V2 가 import·TypeError 실패 0건을 본다.
