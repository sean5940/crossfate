<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-0d-bd7c51c5a68c
---

# TASK-0d: 결과 읽기 픽스처·브라우저 문맥·저장소 대체·반응 다리·HTML 도우미를 QA 경로의 지원 모듈로 두고 테스트 실행 환경을 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙(`READINGS`, `R_MAIN`·`R_SECOND`·`k1`·`k2`, 브라우저 문맥 셋, 저장소 대체, 구매 상태, 반응 다리, 문구 상수 확인, 문서 순서·숨김 판정)과 4절 실행 환경(`context/TASK-0b.md` 2절). 테스트 계획이 integration 층을 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 TC 32개에서 공통 도우미를 다시 만들지 않고 가져다 쓴다. 그 도우미가 이 저장소에서 서는지(모듈 대체가 페이지 렌더까지 닿는지, 반응 다리가 `hold`·`offline` 대로 도는지) TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/result-expectation-gap/support/` 와 `test/acceptance/result-expectation-gap/support/` 의 지원 모듈(파일 이름에 `.test.` 가 없다).
  - 결과 읽기 픽스처: `SELECTION_FIXTURE_INPUTS` 마다 결과 id `r-reg-<입력 id>` 를 두고 `getResultReadingSource` 모듈 대체가 그 입력의 `buildResultReading(input, locale, SELECTION_REFERENCE_TIME)` 을, 모르는 id 에 null 을 내게 하는 원천 만들기. `buildResultReading` 은 대체하지 않는다. `R_MAIN`·`R_SECOND`·`k1`·`k2` 를 1절 규칙대로 고르는 함수(읽기 목록을 받아 고르므로 스텁 동안에는 빈 값을 낸다).
  - 브라우저 문맥: `readRequestCookieHeader` 모듈 대체와 창작자 문맥·다른 브라우저 문맥 (가) null, (나) 다른 결과의 소유 쿠키, (다) 서명 끝 글자 하나를 바꾼 값을 만드는 도우미. 소유 쿠키 HMAC 키는 기존 시험이 쓰는 시험 값 방식을 따른다(TASK-0a 대응표).
  - 저장소 대체: `getReactionStore`·`getPurchaseStore` 를 메모리 구현으로 바꾸는 도우미와 구매 상태 셋(사지 않음·열기 전·연 구매) seed. luck-deep 행 꼴과 리포트 섹션 본문 금지 목록은 open-to-unlock 지원 모듈의 것을 가져다 쓴다.
  - 반응 다리 `reactionBridge`: 1절 원문대로 전역 `fetch` 를 바꿔 `handleReactionRequest(request, deps)` 에 닿게 하고, 항목 키별 호출 수, 실제 시각을 기록하는 `Clock`, `hold()`·`release()`, `offline()`(처리기를 부르지 않고 `TypeError('Failed to fetch')` 로 reject, `navigator.onLine` false)을 낸다.
  - HTML 도우미: `react-dom/server` 렌더 문자열을 `JSDOM` 으로 읽어 `[data-ux-key]` 로 찾기, 문서 순서 판정(`compareDocumentPosition`), "보이지 않음"(그 요소나 조상에 `hidden`) 판정, 텍스트·속성 값 모으기.
  - 문구 상수 확인 도우미: 1절 문구 값 목록(원문 그대로)과 상수 견주기.
  - 환경 확인 테스트 `integration_test/acceptance/result-expectation-gap/env.test.ts`(`// @vitest-environment node`)와 `test/acceptance/result-expectation-gap/env.test.tsx`(`// @vitest-environment jsdom`)에 `env:` 로 시작하는 테스트를 둔다. TC-ID 를 쓰지 않는다. 스텁 몸체에 기대지 않는 것만 확인한다.
- 명시적 제외 (non-goals): TC 본문(TASK-0b). 공유 vitest 설정 파일과 `vitest.config.ts`(테스트 계획 4절). `package.json` 의존성. `apps/web/**`·`packages/**`. 다른 에픽의 지원 모듈 고치기(가져다 쓰기만 한다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 필수 체크가 인수 테스트 경로를 돌리지 않는 것, 앞 에픽 인수 TC 와 `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 `buildResultReading`·`SELECTION_FIXTURE_INPUTS`·`handleReactionRequest`·`createMemoryReactionStore`·`creatorCookieHeader`·`readRequestCookieHeader` 와 타입을 import 하고, 소유 쿠키 시험 키·`Clock` 꼴·구매 저장소 이름을 TASK-0a 대응표에서 읽는다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 소스 쓰기 범위가 `dart_test.yaml`·`flutter_test_config.dart` 를 담아 nextjs 와 맞지 않을 수 있다. 이 task 는 `test/acceptance/**`·`integration_test/acceptance/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 이 에픽 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `result-reading-source` 모듈 대체 뒤 `getResultReadingSource().reading('r-unknown', 'ko')` 가 null 이고 픽스처 id 에는 `buildResultReading` 을 부른다(호출 감시), (b) `readRequestCookieHeader` 대체가 문맥마다 다른 값을 내고 (가)·(나)·(다) 세 값이 서로 다르며 (다)가 창작자 값과 끝 글자 하나만 다르다, (c) `getReactionStore` 대체가 넘긴 메모리 저장소를 내고 `failNext` 가 다음 호출 하나만 throw 한다, (d) 반응 다리에 처리기 대역을 넣었을 때 `hold()` 동안 응답이 미뤄지고 `release()` 뒤 풀리며 `offline()` 이면 처리기 호출 0회·`TypeError` reject·`navigator.onLine` false 다, (e) node 파일에서 HTML 문자열을 `JSDOM` 으로 읽어 `[data-ux-key="x"]` 를 찾고 문서 순서·숨김 판정이 손으로 짠 조각에서 맞다.
- [ ] V2 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다.
- [ ] V3 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 `test/acceptance/result-expectation-gap/**`·`integration_test/acceptance/result-expectation-gap/**` 와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-0d.md` 밖의 경로를 담지 않는다. 앞 에픽 `env:` 테스트가 이름 그대로 남아 통과한다.

## N. Notes

- nextjs 스택이라 `dart_test.yaml`·`flutter_test_config.dart` 에 해당하는 공유 설정을 두지 않는다. 테스트 계획 4절이 환경을 파일 머리 주석·`vi.mock` 으로 정했기 때문이다. 대신 그 환경이 서는지와 공통 픽스처를 이 task 가 맡는다.
- 스텁 동안 `SELECTION_FIXTURE_INPUTS` 가 비어 `READINGS` 가 빈 목록이다. `env:` 테스트는 그 목록의 길이를 단언하지 않는다.
