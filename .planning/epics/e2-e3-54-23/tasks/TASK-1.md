<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-06
status: done
epic-key: e2-e3-54-23
task-id: TASK-1
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
decided-by: [ADR-0026, ADR-0028]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-1.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-1-990067b0fbaa
---

# TASK-1: 앞 에픽 인수 시험과 지원 모듈이 고정 기준 시각 상수·옛 E2·E3 판정 값·결과 화면 덩어리 목록을 글자로 박은 곳을 정의 변경 앞뒤 모두 green 인 꼴로 고친다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 5절 「회귀 보존」 과 ADR-0028 7절 CIC-0002 「이 에픽에서 덮는 것」 의 앞 에픽 인수 시험 고침(원문 사본 `context/TASK-1.md`). 인터페이스와 정의를 바꾸는 엔지니어 task(TASK-2·3·4·5)보다 앞에 두는 QA 시험 고침이다(단계 스킬 sdlc-plan 처리 절차 4번).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-2(E2·E3 정의), TASK-3(문장·유형 이름), TASK-4(고정 기준 시각 상수 삭제), TASK-5(결과 화면 덩어리·반응 묶음)가 QA 소유 시험 경로를 고치지 않고도 앞 에픽 인수 시험을 깨지 않는다. 엔지니어 PR 이 QA 경로를 고쳐 `scope_violation` 이 되거나 앞 에픽 시험이 red 로 남는 일이 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `test/acceptance/{result-expectation-gap,fortune-calendar,epic-20261102}/**`, `integration_test/acceptance/{result-expectation-gap,fortune-calendar,epic-20261102}/**` 의 시험과 지원 모듈.
  - 고정 기준 시각 상수 import: `integration_test/acceptance/fortune-calendar/support/b27-reading-source.ts` 가 `COMPUTE_ALL_REFERENCE_NOW_ISO` 를 import 해 `computeAll(…, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO))` 로 부른다. TASK-4 가 상수를 지우므로 같은 값의 문자 상수(`new Date("2026-09-06T00:00:00.000Z")`)로 바꾼다. 다른 앞 에픽 인수 시험·지원 모듈에서 같은 import 를 모두 찾는다.
  - 옛 정의에 묶인 기대값: 앞 에픽 인수 시험 가운데 유형 이름·유형 키·E2·E3 특징 문장·고른 반응 항목 문장을 글자로 박은 단언을 찾는다. 단언이 보는 AC 의 뜻을 바꾸지 않고 기대값을 운영 함수(`typeNameFor`·결과 읽기·`pickReactionItems` 등)에서 읽는 꼴로 바꾼다. 이렇게 하면 이 task 머지 때와 TASK-2·3 머지 뒤 모두 green 이다.
  - 결과 화면 덩어리 목록: 접힘 밖 덩어리 수(NFR-result-expectation-gap-04, 5개 이하)를 보는 시험이 덩어리 Key 목록을 글자로 박았으면 `RESULT_BODY_CHUNK_ELEMENTS` 를 읽는 꼴로 바꾸고 상한 단언(5개 이하)은 그대로 둔다(테스트 계획 5절 둘째 줄).
  - 반응 묶음: result-expectation-gap 의 반응 항목 개수(3~4)·Key 시험이 `reaction_list` 의 자식 수를 세어 `03.reaction_item` 3~4개를 기대하면, 세는 대상을 `03.reaction_item` Key 요소로 좁힌다. 시기 항목(`02.timing_item`)과 진입이 같은 묶음에 들어와도 단언이 서게 한다(테스트 계획 5절 첫 줄). 「마지막 자식이 성격 특징 항목」 같은 배치 단언은 시기 항목이 끝에 오면 깨지므로 이 경우 바꾸지 않고 PR 본문 「남은 위험」 에 적고 상류(QA·PO)로 올린다.
  - 필수 칸 준비(ADR-0027 2.7, ADR-0028 7절 ④, 원문 사본 `context/TASK-1.md` 6·7절): TASK-5·6 이 `ResultReading.timing`·`typeKey`, `ResultBodyModel.timing`·`luckDeepEntryShown`, `assembleResultBody` 입력의 `luckDeepEntryShown` 을 필수로 바꾸고 채우기 전에 앞 에픽 인수 시험을 맞춘다. (ㄱ) 손으로 만든 `ResultReading` 객체(`result-expectation-gap/env.test.ts` 의 `stubReading` 류)에 `timing`(`{ band, text, source: { system: 'axis_e2', verdict: band, slot: 0 } }`)과 `typeKey`(`TYPE_KEYS` 의 값)를 채운다. (ㄴ) `assembleResultBody` 를 직접 부르는 곳(`result-expectation-gap/page-order.test.ts` 류)은 `luckDeepEntryShown` 을 그 시험이 본 문맥으로 명시해 넘긴다(산 결과면 `false`, 사지 않은 판매 열린 결과면 `true`). (ㄷ) 위 필수 칸이 든 객체(결과 읽기·본문 모델)를 통째로 견주는 단언(`toEqual`·`toStrictEqual`·스냅숏)은 기존 칸만 견주는 꼴(`toMatchObject` 나 기존 칸을 골라 낸 비교)로 바꾸고 기존 기대값은 바꾸지 않는다. 지금 칸이 선택 칸이라 이 고침은 이 task 머지 때와 TASK-5·6 머지 뒤 모두 green 이다.
  - TC-ID 앞머리와 단언이 보는 AC 의 뜻은 바꾸지 않는다(ADR-0026 2.8).
- 명시적 제외 (non-goals): 이 에픽 인수 시험(`**/acceptance/e2-e3-54-23/**`), `packages/**`·`apps/web/**`(단위 시험과 `selection-base.json` 포함, 엔지니어 task 몫), 앞 에픽 시험의 단언 뜻 변경, open-to-unlock·global-launch·seo-geo-aeo 시험(이 에픽 변경과 무관하면 건드리지 않는다), `vitest.config.ts`, Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 전부가 지금 epic root 에서 green 인 것, 이 에픽 TC 의 red·green 상태(TASK-0b V2 표).

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: 앞 에픽 시험 하나가 이 에픽 뒤에 성립할 수 없는 단언(뜻 자체가 옛 E2·E3 정의)을 담고 있으면 고치지 않고 PR 본문에 적어 이 task 를 blocked 로 둔다(그 에픽 테스트 계획의 CR 대상).

## 4. 검증 기준

- [ ] V1 [static]: `rg -n "COMPUTE_ALL_REFERENCE_NOW_ISO" test/acceptance integration_test/acceptance` 가 0줄이다.
- [ ] V2 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 테스트 명령)를 base(epic root)와 이 PR 에서 돌려 result-expectation-gap·fortune-calendar·epic-20261102 인수 시험의 통과 수가 같고 실패가 0 이다. 이 에픽 TC 의 통과·실패 집합이 base 와 같다. 두 실행의 요약 표가 PR 본문에 있다.
- [ ] V3 [static]: PR 본문에 고친 시험마다 파일·테스트 이름(TC-ID)·고치기 전 단언·고친 단언·고친 까닭(2절 네 갈래 가운데 무엇인지) 표가 있다. 찾은 명령(`rg -n "<유형 이름 글자>|reaction_item|RESULT_BODY_CHUNK|2026-09-06" test/acceptance/result-expectation-gap test/acceptance/fortune-calendar test/acceptance/epic-20261102 integration_test/acceptance/result-expectation-gap integration_test/acceptance/fortune-calendar integration_test/acceptance/epic-20261102` 류)과 출력도 함께 있다.
- [ ] V4 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 2절 영향 디렉터리와 이 task 의 구현 문서 밖의 경로를 내지 않는다. `corepack pnpm typecheck` 가 종료 코드 0 이다.
- [ ] V5 [static]: `rg -n "assembleResultBody\(" test/acceptance/result-expectation-gap test/acceptance/fortune-calendar test/acceptance/epic-20261102 integration_test/acceptance/result-expectation-gap integration_test/acceptance/fortune-calendar integration_test/acceptance/epic-20261102` 가 내는 호출마다 `luckDeepEntryShown` 이 명시돼 있고, `rg -n "ResultReading = |satisfies ResultReading|: ResultReading =>" test/acceptance/result-expectation-gap test/acceptance/fortune-calendar test/acceptance/epic-20261102 integration_test/acceptance/result-expectation-gap integration_test/acceptance/fortune-calendar integration_test/acceptance/epic-20261102` 가 내는 손으로 만든 결과 읽기마다 `timing` 과 `typeKey` 가 있다. 두 명령의 출력과 줄별 대조 표가 PR 본문에 있다(2절 「필수 칸 준비」).

## N. Notes

- 이 task 는 정의를 바꾸기 전에 머지되므로 고친 시험은 지금 판에서 green 이어야 한다(V2). 기대값을 함수에서 읽게 바꾼 시험이 정의 변경 뒤에도 green 인지는 TASK-2·3·5 의 V(앞 에픽 인수 시험 회귀 없음)가 본다.
- 2026-11-06 S4a 재계획에서 2절 「필수 칸 준비」 와 V5 를 더했다. 새 판 ADR-0027 2.7 은 필수 칸 추가에 따른 기존 시험 고침을 TASK-0a 에 맡겼지만 TASK-0a 는 그 절이 생기기 전 판으로 돌아 칸을 선택으로 두고 머지됐다. 앞 에픽 인수 시험 쪽 몫을 엔지니어 task 앞의 이 QA task 로 옮겼다(INDEX N절).
- 남은 위험: 반응 묶음의 배치 단언과 같이 기대값을 함수로 옮길 수 없는 단언은 이 task 에서 풀리지 않는다. 그런 단언이 있으면 PR 본문에 적고 INDEX N절 상류 확인 요청 3 으로 올린다.
