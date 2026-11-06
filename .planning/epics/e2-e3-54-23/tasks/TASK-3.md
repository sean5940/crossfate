<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: todo
epic-key: e2-e3-54-23
task-id: TASK-3
deps: [TASK-0m, TASK-11]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-e2-e3-54-23-010, REQ-e2-e3-54-23-011]
tested-by: [TC-e2-e3-54-23-015]
decided-by: [ADR-0026, UXDR-0021]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-3.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-3: 시기 특징 문장 사전과 현재 국면 낱말 검사를 두고 E2·E3 특징 문장과 E2·E3 뜻을 담은 유형 이름을 ko·en 판에서 「피다」 계열 시기 뜻으로 다시 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0026 2.5(문장과 유형 이름)와 6절의 `packages/narrate/src/timing.ts`, UXDR-0021 부연의 새 글 규칙, 화면 명세 UX-e2-e3-54-23-01·02 3절 문구(원문 사본 `context/TASK-3.md`, `brief.md` 5.1·5.2절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 지원하는 언어 판마다 시기 특징 문장이 이른·중간·늦은 구간마다 화면 명세 문장 하나이고 나이 숫자가 없다. E2·E3 특징 문장과 E2·E3 뜻을 담은 유형 이름에 「현재」·「지금」·「올해」·「요즘」·「국면」(en 은 now·current·this year·these days·phase)이 0번 나온다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/timing.ts`: `TIMING_SENTENCES`(화면 명세 3절 ko·en 여섯 문장 글자 그대로), `timingSentence`, `CURRENT_PHASE_WORDS`, `findCurrentPhaseWords`(en 은 대소문자 무시 낱말 경계, `know`·`currently` 는 걸리지 않음), `E2_E3_TRAIT_SENTENCES`(ko·en, `e2` 구간 셋·`e3` 양음 둘 모두 비지 않음), `TIMING_TYPE_NAME_KEYS`.
  - `packages/narrate/src/profile.ts` E2·E3 문장 자리와 `packages/narrate/src/locales/{ko,en}/**` 의 E2·E3 특징 문장·유형 이름(`types.json` 의 이름·설명·장면 가운데 E2·E3 뜻을 담은 것): 2.2·2.3 뜻(E2 는 언제 피는가, E3 는 갈수록 넓어지는가·일찍 다진 것을 지키는가)으로 다시 쓴다. 유형 키 집합과 키 문자열은 바꾸지 않는다.
  - 다시 쓴 한국어 문장은 ADR-0019 문체 규칙(`findStyleViolations` 위반 0)을 받는다. 고른 문장이 바뀌므로 `apps/web/server/results/__fixtures__/selection-base.json` 을 이 PR 의 커밋에서 다시 뽑고 `baseCommit` 을 적는다(ADR-0028 7절 묶음 ①②).
  - 문장·유형 이름 글자를 박아 둔 단위 시험(`packages/narrate/src/__tests__/**`, `apps/web/**/__tests__/**`)은 기대값을 새 글로 고친다.
- 명시적 제외 (non-goals): 판정 식과 경계 상수(TASK-11), 결과 화면 배치·반응 항목(TASK-5), 진입 문구(TASK-6), 다른 소축의 문장, 올해 운세 문장·운세 달력의 글, 앞 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): E2·E3 밖 문장의 고르기 결과(골든에서 E2·E3 밖 항목이 바뀌지 않는다), 다른 언어 판 사전 구조, 은퇴 문구 시험(`retiredPhrases.test.ts`)과 누출 시험(`leak.test.ts`).

## 3. 의존성

- 선행 task: TASK-0m, TASK-11(TASK-2 를 대신한다. E2 구간·E3 부호 판정과 `typeName` 이 있어야 문장을 고르는 자리를 새 뜻으로 잇는다. 같은 `selection-base.json` 을 뒤이어 다시 뽑는다)
- 외부 자원·결정: 유형 이름 가운데 어느 것이 E2·E3 뜻을 담는지는 TASK-0a 대응표의 목록을 따른다. 목록에 없는 이름에서 현재 국면 낱말이 나오면 그 이름도 `TIMING_TYPE_NAME_KEYS` 에 넣고 PR 본문에 적는다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-015(금지 낱말 목록 두 판, 거짓 통과 막기 입력 여섯의 결과, 검사 대상 전체 0건)의 테스트가 모두 통과한다.
- [ ] V2 [static]: `TIMING_SENTENCES` ko·en 여섯 문장이 `brief.md` 5.1절 「보이는 문구」 표와 글자 그대로 같은지 보는 단위 시험이 `packages/narrate/src/__tests__/` 에 있고 통과한다. 그 문장에 `[0-9０-９]` 가 0개다.
- [ ] V3 [static]: CIC-0001 다섯 명령이 이 순서로 모두 종료 코드 0 이다. 그 안의 ADR-0019 골든 시험과 문체 시험이 통과하고 `selection-base.json` 의 `baseCommit` 이 이 PR 안의 커밋이다.
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다. TC-e2-e3-54-23-001~007·013·033·034·035 가 여전히 통과한다. `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- 화면 명세 문구가 정본이다. 글자 하나라도 다르면 TC-014·016 의 문구 머리 단언(테스트 계획 1절 「문구」)이 TASK-5 이후 모든 화면 TC 를 막는다.
- en 금지 낱말에 `currently`·`nowadays` 를 더할지는 테스트 계획 N절 3 의 열린 제안이다. 이 task 는 ADR-0026 2.5 목록 그대로 둔다.
- 2026-11-06 재계획(Q-e2-e3-54-23-02 답 「조건 낮추기」)에서 선행을 dropped 된 TASK-2 에서 그것을 대신하는 TASK-11 로 바꾸고 V4 의 회귀 목록에 새 TC-e2-e3-54-23-035 를 더했다. 문장·유형 이름 범위는 그대로다.
