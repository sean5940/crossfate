<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: in_progress
epic-key: ad-open-global-i2-redo
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-ad-open-global-i2-redo-001, TC-ad-open-global-i2-redo-002, TC-ad-open-global-i2-redo-003, TC-ad-open-global-i2-redo-004, TC-ad-open-global-i2-redo-005, TC-ad-open-global-i2-redo-006, TC-ad-open-global-i2-redo-007, TC-ad-open-global-i2-redo-008, TC-ad-open-global-i2-redo-009]
decided-by: [ADR-0062]
input-docs:
  - .planning/epics/ad-open-global-i2-redo/brief.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0d.md
  - .planning/epics/ad-open-global-i2-redo/context/TASK-0a.md
related:
  - .planning/epics/ad-mode-global-redo/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC-001~009 작성과 앞 에픽 인수 시험의 광고 동의 기본값 고침

## 1. 목적

테스트 계획의 자동 TC 아홉을 인수 시험으로 옮긴다. ADR-0062 2.2 로 광고 동의 `null` 의 뜻이 바뀌므로 앞 에픽 인수 시험의 기본 동의 준비를 고친다(테스트 계획 5절). 이 저장소에서 인수 시험 경로는 QA 소유라 TASK-0a 대신 이 task 가 쓴다(INDEX N절).

- 연결되는 brief 능력 (Capability): 테스트 계획 2절 TC-ad-open-global-i2-redo-001~009, 4절 실행 환경, 5절 회귀 보존.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 가 green 으로 만들 기준이 생긴다. TC-001~008 은 스텁 대상으로 assertion 실패(red), TC-009 는 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 `test/acceptance/ad-open-global-i2-redo/`: TC-001·002·003·004·008(widget, 파일 머리 `// @vitest-environment jsdom`), TC 마다 한 파일.
  - 새 `integration_test/acceptance/ad-open-global-i2-redo/`: TC-005·006·007·009(integration, 파일 머리 `// @vitest-environment node`), TC 마다 한 파일. TC-009 파일은 이 에픽 새 심볼(`TEST_SSV_AD_UNIT`, `adModeEnv` 새 문맥, `ssvAdUnit`, `I.*` Key, `apps/web/lib/ad-unlock/*`)을 import 하지 않는다.
  - 앞 에픽 인수 시험 고침(`test/acceptance/ad-open-global/`·`test/acceptance/ad-mode-global-redo/`·`integration_test/acceptance/ad-open-global/`·`integration_test/acceptance/ad-mode-global-redo/` 와 그 공용 도우미):
    - 「패널 렌더」 기본 광고 동의를 광고 준비를 기대하는 단계에서 `'granted'` 로 바꾼다. `'denied'` 를 밝혀 넘기는 곳은 그대로다. 단언은 바꾸지 않는다.
    - `MonetizationConfig` 광고 갈래를 손으로 지은 곳은 `monetizationConfig(adModeEnv('ad'))` 호출로 바꾼다(구현 전후 모두 맞는 꼴).
    - SSV 콜백 쿼리를 손으로 지은 곳은 `ad_unit` 을 `TEST_SSV_AD_UNIT` 으로 맞춘다.
    - epic-20261102 배너 인수 시험이 `ConsentBanner` 를 직접 렌더하고 TASK-0a 가 `showAdRow` 를 필수로 뒀으면 렌더 줄에 `showAdRow: false` 만 더한다.
- 명시적 제외 (non-goals): 제품 코드와 `apps/web/test-support/`(엔지니어 소유, TASK-0a), TC-010(device_manual, 시험 파일 없음), 앞 에픽 단언 바꾸기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험의 단언과 green 상태, TC-ad-mode-global-redo-008(결제 모드 보존).

## 3. 의존성

- 선행 task: TASK-0a(스텁·대역·`consentRootElement`·판정 요약의 확인 요청 답).
- 외부 자원·결정: 없음. 기본 갈래(구현 문서 「판정 요약」 에 적는다):
  - 테스트 계획이 이름만 적은 앞 에픽 도우미(`seedSubject`·`STORES`·`reveal` 등)는 Source 의 앞 에픽 인수 시험 도우미에서 가져다 쓴다. 이름이 다르면 Source 이름을 쓰고 판정 요약에 대응을 적는다(테스트 계획 1절 공통 규칙).
  - 「배너 렌더」 는 TASK-0a 의 `consentRootElement` 를 쓴다(테스트 계획 N절 확인 요청 1, TASK-0a 판정 요약).
  - 결과 시드가 생년월일을 받지 않으면 TASK-0a 판정 요약 답 7 이 가리킨 길로 TC-004 의 생년월일을 넣는다.

## 4. 검증 기준

- [ ] V1: 이 에픽 인수 시험의 red-first. `corepack pnpm test test/acceptance/ad-open-global-i2-redo integration_test/acceptance/ad-open-global-i2-redo --reporter=default` 에서 TC-001~008 이 각각 실패하는 테스트를 하나 이상 갖고, 실패가 모두 assertion 실패(`AssertionError`·`expect` 불일치)다. import 오류·타입 오류·`TypeError` 로 실패하는 테스트가 0개다. `corepack pnpm typecheck` 가 green 이다.
- [ ] V2: TC-009 는 green 이다(승인된 테스트 계획이 `baseline: green` 을 단 유일한 TC). `git grep -nE "TEST_SSV_AD_UNIT|ad-no-unit|ad-no-ssv|ad-check|ssvAdUnit|ux\.ad_open_global_i2_redo|lib/ad-unlock/" -- integration_test/acceptance/ad-open-global-i2-redo/` 의 결과에 TC-009 파일이 없다. 다른 TC 는 green 이어도 된다는 예외를 두지 않는다.
- [ ] V3: 앵커. `git grep -ohE "TC-ad-open-global-i2-redo-0[0-9]{2}" -- test/acceptance/ad-open-global-i2-redo integration_test/acceptance/ad-open-global-i2-redo | sort -u` 가 TC-001~009 아홉 줄이다. 모든 TC-ID 가 `it`·`test`·`describe` 이름 문자열 앞머리에 있다.
- [ ] V4: 앞 에픽 인수 시험 보존. `corepack pnpm test test/acceptance/ad-open-global test/acceptance/ad-mode-global-redo integration_test/acceptance/ad-open-global integration_test/acceptance/ad-mode-global-redo` 의 실패 수가 `epic/ad-open-global-i2-redo` 머리(TASK-0a 머지 뒤)의 같은 명령 실패 수보다 늘지 않는다. 고친 앞 에픽 파일의 `git diff epic/ad-open-global-i2-redo...HEAD -- test/acceptance/ad-open-global test/acceptance/ad-mode-global-redo integration_test/acceptance/ad-open-global integration_test/acceptance/ad-mode-global-redo` 에서 `expect(` 가 든 줄의 삭제가 0줄이다(단언은 그대로다).
- [ ] V5: 게이트. `bash ~/.ai-config/scripts/ultra/gate_verify.sh` 가 green 이다(게이트 시험 명령은 `--exclude '**/acceptance/**'` 라 red 인 인수 시험이 막지 않는다).
- [ ] V6: 범위. `git diff --name-only epic/ad-open-global-i2-redo...HEAD` 의 파일이 모두 `test/acceptance/` 나 `integration_test/acceptance/` 아래다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 남은 위험: TC-002 (다)·TC-003 (다) 의 시간 앞당기기는 앞 에픽 「시간 앞당기기」 도우미가 가짜 타이머와 `user-event` 를 함께 다루는 꼴을 따른다. 그 도우미가 없으면 판정 요약에 쓴 꼴을 적는다.
