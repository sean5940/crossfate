<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-07
last-reviewed: 2026-11-07
status: done
epic-key: e2-e3-54-23
task-id: TASK-16
deps: [TASK-0m, TASK-15]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-e2-e3-54-23-001, REQ-e2-e3-54-23-011, NFR-e2-e3-54-23-01]
tested-by: [TC-e2-e3-54-23-001, TC-e2-e3-54-23-009, TC-e2-e3-54-23-012, TC-e2-e3-54-23-015, TC-e2-e3-54-23-033]
decided-by: [ADR-0026]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-16.md
  - .planning/epics/e2-e3-54-23/context/TASK-14.md
  - .planning/epics/e2-e3-54-23/context/TASK-15.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-14.md
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-16-41029ebfad9e
---

# TASK-16: 결과 화면 유형 이름의 앞말을 기준 시각을 읽지 않는 갈림 수로 정해 shownTypeName 하나로 그리고 앞말 글을 금지 낱말 검사에 넣으며 시험 도움 모듈의 화면 유형 이름 견주기와 운세 달력 묶음을 채운다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0026 새 판 2.11(화면에 보이는 유형 이름과 앞말)과 2.4 끝 줄(운세 달력 묶음), 6절의 `TYPE_NAME_PREFIXES`·`typeNamePrefix`·`shownTypeName`·`splitCountOf`·`TypeSnapshot.shownTypeName`·`countTypeChanges`·`yearCalendarSnapshot`, ADR-0027 6절 `ResultReading` 의 유형 이름 칸 주석, ADR-0028 7절 「정의 변경 PR 묶음」 ⑤(원문 사본 `context/TASK-14.md`·`context/TASK-16.md`, TC 원문 `context/TASK-15.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 같은 출생 입력이면 어느 날 열어도 결과 화면 유형 이름이 앞말까지 같다. 앞말은 출생 입력만으로 나온 판정의 갈림이 5개 이상일 때만 붙는다. 앞말 글에도 현재 국면 낱말이 없다. 배포 전제 시험이 앞말까지 포함한 이름으로 바뀐 사람을 센다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `packages/narrate/src/typeNames.ts`: `TYPE_NAME_PREFIXES`(언어별 `types.mixedPrefixes` 전체), `typeNamePrefix(splitCount, locale)`(`splitCount < TYPE_NAME_PREFIX_MIN_SPLITS` 면 `null`, 아니면 지금 고르는 식 그대로), `shownTypeName(typeKey, splitCount, locale)`(앞말이 있으면 지금 `mixedName` 틀로 이음, 없으면 `typeName`). 기존 `typeNameFor` 는 이 함수들을 쓰게 바꿔 앞말 구현을 하나로 둔다. 유형 페이지·OG·궁합이 `typeNameFor` 로 앞말을 붙이는지는 지금 그대로다(ADR-0026 2.11 끝에서 둘째 줄). 앞말 문장과 잇는 꼴은 바꾸지 않는다. 앞말 글 가운데 현재 국면 낱말(`CURRENT_PHASE_WORDS`)에 걸리는 것이 있으면 뜻을 지키며 다시 쓴다(ko·en 판 `types.json`).
  - `packages/axes/src/splits.ts`: `splitCountOf(input)` 은 기준 시각을 읽지 않는 출생 읽기의 체계 사이 갈림 수다. S4a 가 본 후보는 `crossRead(computeBirthReadings(input)).splits.length` 다(context `TASK-14.md` 6절). 지금 결과 읽기의 갈림 수(`crossRead(computeAll(input, referenceTime))`)가 세는 판정 가운데 올해 값으로 정해지는 것은 세지 않는다. 두 셈이 다른 판정을 PR 본문에 적는다.
  - 결과 읽기(`apps/web/server/result-view/result-reading.ts` 와 그것이 부르는 `buildProfile` 자리): 화면 `type_name` 이 그리는 유형 이름 칸을 `shownTypeName(typeKey, splitCountOf(input), locale)` 로 그린다. 그 유형 이름을 담는 유형 줄(`typeLine`·`typeLineMixed` 고르기)도 같은 갈림 수를 쓴다. 다른 문장의 고르기와 올해 운세 칸은 바꾸지 않는다. 앞말을 화면 컴포넌트 안에서 따로 붙이는 곳이 있으면 이 함수 하나로 모은다. `ResultReading` 에 칸을 더하지 않는다(`timing`·`typeKey` 칸은 TASK-17).
  - `apps/web/test-support/timing-sample.ts`: `typeSnapshot` 의 `shownTypeName` 을 운영 결과 읽기의 유형 이름 칸에서 읽어 채운다. `countTypeChanges` 가 `typeKey` 나 `shownTypeName` 이 하나라도 다른 id 를 모은다. `yearCalendarSnapshot` 을 ADR-0026 6절 주석대로 채운다(`yearText = yearFortuneText(person, locale, referenceTime)`, `week = kstWeekKey(referenceTime)`, `weeklyLine`·`days` 는 `computeWeeklyBasis(pair, week)` 와 `weeklyLine(그 basis)`). `server-only` 모듈은 값으로 가져오지 않는다.
  - 정의 변경 PR 묶음 ⑤(ADR-0028 7절): 결과 화면 유형 이름(앞말 포함)이나 갈림 수를 단언하던 기존 비인수 시험(결과 읽기·결과 화면 렌더·스냅숏, `apps/web/**/__tests__/**`·`packages/**/__tests__/**`)을 같은 PR 에서 새 갈림 수의 값으로 고친다. 유형 줄이 바뀌어 ADR-0019 `selection-base.json` 이 달라지면 같은 PR 에서 `dump-selection` 으로 다시 뽑고 `baseCommit` 을 이 PR 의 커밋으로 적으며 문체 시험이 green 이다.
- 명시적 제외 (non-goals): 결과 화면의 시기 특징·반응 항목·`ResultReading.timing`·`typeKey`(TASK-17), 진입(TASK-6), 이벤트(TASK-7), 앞말 문장·잇는 꼴·`TYPE_NAME_PREFIX_MIN_SPLITS` 값 변경, 유형 페이지·OG·궁합의 앞말 규칙, 운세 달력 함수(ADR-0005)의 시그니처, 이 에픽 인수 시험과 앞 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 유형 키·E2·E3 판정(TASK-11), 올해 운세 문장·운세 달력(같은 기준 시각이면 같다, REQ-e2-e3-54-23-008), 소축 19·유형 키 32, 궁합·그룹·OG 의 유형 이름, 결과 화면의 나머지 덩어리와 문장 고르기.

## 3. 의존성

- 선행 task: TASK-0m, TASK-15(새 판 TC 일곱. 그 앞의 TASK-14 가 새 심볼 스텁을 둔다)
- 외부 자원·결정: `splitCountOf` 로 바꾸면 같은 기준 시각에서도 앞말이 붙거나 떨어지는 결과가 생긴다. 기존 이용자가 없어 막지 않는다(ADR-0026 3절 Risks 마지막 줄). 바꾸기 전 결과 덤프(`legacy-results.json` 20행)로 앞말이 바뀐 행 수를 세어 PR 본문에 적는다. 앞 에픽 렌더 골든(QA 소유, 예: fortune-calendar `golden-closed-phase`·`golden-non-korean`·`non-korean-hidden`, seo-geo-aeo `golden-private`)이 유형 이름·유형 줄이 바뀐 것만으로 red 면 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 끝낸다(TASK-12·13 과 같은 시험 수정 경로).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-001·009·015·033 의 테스트가 모두 통과한다. 그 실행 출력의 앞말이 붙는 표본 인원 줄(TC-033)과 TC-001 의 P7 id(또는 `no prefixed sample`)가 PR 본문과 구현 문서에 있다.
- [ ] V2 [golden]: `corepack pnpm test test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-012 의 테스트가 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. 그 안에 ADR-0019 골든 시험과 문체 시험이 있다. `selection-base.json` 을 다시 뽑았으면 `baseCommit` 이 이 PR 안의 커밋이다.
- [ ] V4 [static]: `rg -n "referenceTime|new Date|Date\.now|computeAll" packages/axes/src/splits.ts` 가 0줄이다. `rg -n "mixedPrefixes" packages apps/web --glob '!**/__tests__/**' --glob '!**/*.json'` 의 출력이 `packages/narrate/src/typeNames.ts` 안뿐이다(앞말 구현이 하나다). 두 출력과 바꾸기 전 결과 덤프에서 앞말이 바뀐 행 수가 PR 본문에 있다.
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(TC-002~008·011·013·034·035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- 2026-11-07 S4a 재계획에서 새로 두었다(INDEX N절). TASK-5 워커가 「유형 이름 앞말을 화면에서 지울지, TC-020·021 을 앞말 없는 입력으로 한정할지」 로 멈췄고 답 「시험 고치기」 로 앞말은 그대로 두되 기준 시각을 읽지 않는 갈림 수로 정하게 됐다. 결과 읽기의 유형 이름 칸이 결과 화면 task(TASK-17)보다 먼저 바뀌어야 TASK-17 이 TC-020·021 을 새 판 그대로 green 으로 만들 수 있어 이 task 를 TASK-17 앞에 두었다.
- TC-001·033 은 TASK-11, TC-009·012 는 TASK-4, TC-015 는 TASK-3 이 앞 판으로 green 을 만들었다. 이 task 는 TASK-15 가 새 판으로 고쳐 쓴 그 TC 를 다시 green 으로 만든다.
- `typeSnapshot` 은 지금 결과 읽기의 그림 파일 이름으로 유형 키를 찾는다(TASK-11). TASK-17 이 `ResultReading.typeKey` 칸을 채우면 그 칸을 읽게 바꾼다(TASK-11 N절).
- 남은 위험: `splitCountOf` 를 출생 읽기로 셀 때 표본에서 앞말이 붙는 사람이 0명이 될 수 있다. 그래도 TC-001 은 원문대로 P7 없이 돌고 통과한다. 0명이면 PR 본문에 적고 상류 질문으로 올리지 않는다(앞말을 지우지 않는다는 결정은 그대로다).
- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
