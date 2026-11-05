<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-05
last-reviewed: 2026-11-05
status: done
epic-key: e2-e3-54-23
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-0d.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-0d-ef33d1b733d1
---

# TASK-0d: e2-e3-54-23 TC 가 함께 쓸 픽스처·Key 상수·문구 기대값·GA4·관찰자·반응 요청 대역과 시간대 자식 프로세스 실행을 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙과 4절 실행 환경(원문 사본 `context/TASK-0d.md` 2·3절). 테스트 계획이 integration 층을 TC 열아홉(001~005·008·009·011·013~017·019~021·024·033·034)에 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 TC 마다 같은 픽스처·대역·상수를 다시 만들지 않고 가져다 쓴다. 그 환경(`server-only` 대체, 영어 켬과 판매 여부 모듈 대체, 결과를 만든 브라우저·다른 브라우저 쿠키 문맥, `getNow()` 대체, `Date` 만 바꾸는 시계, `TZ` 를 준 자식 프로세스, `IntersectionObserver` 대역, `fetch` → `handleReactionRequest` 대역, `expectTypeOf` 를 typecheck 가 보는지)이 이 저장소에서 실제로 서는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/e2-e3-54-23/support/` 와 `test/acceptance/e2-e3-54-23/support/`(파일 이름에 `.test.` 가 없는 지원 모듈), 환경 확인 테스트 `integration_test/acceptance/e2-e3-54-23/env.test.ts`(node)와 `test/acceptance/e2-e3-54-23/env.test.tsx`(jsdom). 환경 확인 테스트 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.
  - 출생 입력 픽스처 P1~P6(테스트 계획 1절)과 기준 시각 상수 `R0`·2027-06-15·2040-01-01·2027-09-06·2027-01-01·t1·t2 의 KST 값. `withoutGender` 는 구현(TASK-0a 스텁)을 쓰지 않고 지원 모듈 안에 같은 뜻의 함수를 따로 둔다(성별 칸만 지운다).
  - 구간 픽스처 B 를 찾는 함수(표본을 훑어 성별 있음·없음 집단에서 `early`·`mid`·`late` 첫 사람을 고르고 여섯을 다 찾았는지 단언).
  - Key 상수: 이 에픽 Key 열하나(`brief.md` 5.1·5.2 절 표의 `uxkey:` 를 뗀 값)와 기존 Key(`ux.result_expectation_gap.03.reaction_list`·`.03.reaction_item`·`.01.paid_checkout_entry`), `TYPE_NAME_KEY`(TASK-0a 대응표의 값). 구현 상수를 import 하지 않는다.
  - 문구 기대값: 화면 명세 3절 표(`brief.md` 5.1·5.2절 인용)를 글자 그대로 옮긴 상수(시기 특징 문장 ko·en 여섯, 진입 문구 둘, 반응 항목 문구 ko·en). 테스트 계획 1절 「문구」 의 머리 단언(이 상수 = `TIMING_SENTENCES`·`getTimingMessages` 값)을 하는 함수를 둔다. TC 파일이 `beforeAll` 에서 부른다. 스텁 단계에서는 실패한다.
  - 결과 만들기 도우미: `sqliteD1()` 에 `submitBirthForm({ locale, birth })` 로 결과를 만들고 `resultId` 를 내는 함수, 결과를 만든 브라우저·다른 브라우저 문맥 모듈 대체(`readRequestCookieHeader`), `getNow()` 대체, 영어 켬(`enabledLocales`)·판매 여부(`isPaidSaleOpen`) 모듈 대체와 되돌리기. 앞 에픽 지원 모듈(result-expectation-gap·epic-20261102·global-launch)을 import 해 쓰고 고치지 않는다.
  - luck-deep 결제 확인 기록 넣기 도우미(TASK-0a 대응표의 기존 결제 확인 기록 경로로 (가) 열기 전, (나) 연 뒤, (다) match-deep 만).
  - 「바로 다음 요소」 함수(자손을 건너뛴 문서 순서상 첫 요소, `TreeWalker`).
  - GA4 대역 도우미: `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent, measurementId: 'G-TEST1234', callbackDelayMs: 0 })`, `command === 'event'` 세기, 사용자 정의 매개변수 거르기(테스트 계획 1절 기본 칸 여섯 빼기).
  - 관찰자 대역: `IntersectionObserver` 를 바꾸고 인스턴스·`observe` 대상·`threshold` 를 기록하며 `fire(target, { isIntersecting, intersectionRatio })` 로 콜백을 부른다. 끝에서 되돌린다.
  - 반응 요청 대역: 전역 `fetch` 를 `POST /api/result-reactions` 요청을 `handleReactionRequest` 로 넘기는 대역, 저장소 쓰기 오류 주입, 오프라인(`TypeError('Failed to fetch')`) 주입.
  - 결제 흐름 대역: `checkoutFlowScreenElement` 에 넘길 새 `MemoryPurchaseStore`·`opener`(호출 기록, `{ kind: 'paid', paymentId: 'pay-test' }`)·`startCalls`. epic-20261102 지원 모듈에 같은 것이 있으면 그것을 쓴다.
  - 시간대 자식 프로세스 실행기: TC-e2-e3-54-23-011 의 `tz-probe` 를 환경 `TZ=UTC`·`TZ=Asia/Seoul` 인 자식 프로세스로 돌리는 함수. lockfile 에 이미 있는 TypeScript 실행 도구로 `node` 자식 프로세스를 띄운다. 쓸 도구가 없으면 vitest 를 `TZ` 를 준 자식 프로세스로 그 파일 하나만 다시 돌리는 꼴로 둔다(테스트 계획 4절). 새 의존을 더하지 않는다. 고른 방법을 PR 본문에 적는다.
- 명시적 제외 (non-goals): TC 본문과 골든 파일(TASK-0b), `vitest.config.ts` 나 다른 공유 설정 파일(테스트 계획 4절), `package.json` 의존성, `packages/**`·`apps/web/**`, 앞 에픽 지원 모듈과 인수 시험 고침(TASK-1).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것(`--exclude '**/acceptance/**'`), 앞 에픽 인수 테스트와 `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 `BirthInput`·`TimingIndicators`·`TypeSeenStore`·`installGtagProbe`·`handleReactionRequest` 등의 타입과 스텁을 import 하고, `TYPE_NAME_KEY`·결제 확인 기록 경로·`submitBirthForm` 꼴을 TASK-0a 대응표에서 읽는다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 쓰기 범위 이름(`dart_test.yaml`·`flutter_test_config.dart`)이 nextjs 와 맞지 않는 것은 앞 에픽과 같다. 이 task 는 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/e2-e3-54-23 integration_test/acceptance/e2-e3-54-23` 에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/result-view/result-reading` 을 import 할 수 있다, (b) `getNow()`·`readRequestCookieHeader()`·`enabledLocales()`·`isPaidSaleOpen` 을 `vi.mock` 으로 바꾸고 되돌릴 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (e) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 누름이 처리된다, (f) 자식 프로세스 실행기가 `TZ=UTC`·`TZ=Asia/Seoul` 로 돈 두 출력의 `new Date(0).getTimezoneOffset()` 이 각각 0·−540 이다.
- [ ] V2 [widget]: 지원 모듈 확인 테스트(`env:` 접두)가 관찰자 대역에 `fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` 를 주면 등록한 콜백이 한 번 불리고 기록된 `threshold` 를 돌려주며, 반응 요청 대역이 오프라인 주입 때 `TypeError` 로 reject 하는 것을 단언하고 통과한다(대역이 늘 아무것도 하지 않아 거짓 통과하는 일을 막는다).
- [ ] V3 [static]: TC-e2-e3-54-23-002 의 `expectTypeOf` 를 CIC-0001 의 `corepack pnpm typecheck` 가 보는지 확인한다. 인수 테스트 디렉터리에 틀린 `expectTypeOf(1).toEqualTypeOf<string>()` 한 줄을 둔 임시 파일로 typecheck 를 돌려 실패하는지 보고(파일은 커밋하지 않는다) 결과를 PR 본문에 적는다. 보지 않으면 TASK-0b 가 그 단언을 `vitest --typecheck` 로 도는 인수 파일에 두도록 PR 본문에 적는다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다. Key 상수 열하나에 중복이 0, 문구 기대값 상수에 빈 문자열이 0 인 것을 `env:` 테스트가 단언한다.
- [ ] V5 [static]: `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/e2-e3-54-23/**`·`integration_test/acceptance/e2-e3-54-23/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다.

## N. Notes

- nextjs 스택에는 `dart_test.yaml`·`flutter_test_config.dart` 에 해당하는 공유 설정을 두지 않는다. 테스트 계획 4절이 환경을 파일 머리 주석·`vi.mock` 으로 정했기 때문이다. 대신 그 환경이 서는지와 공통 대역을 이 task 가 맡는다(앞 에픽 TASK-0d 와 같은 읽기).
- 문구 머리 단언은 TASK-0a 스텁에서 실패한다. 그래서 `env:` 테스트에는 넣지 않고 TC 파일이 부르는 함수로만 둔다. `env:` 테스트가 스텁에서 green 이어야 V1~V4 가 선다.
- Key 상수 열하나는 화면 01 셋(`timing_block`·`timing_text`·`luck_deep_entry`)과 02 여덟이다. 레지스트리와 다르면 레지스트리가 이기고 PR 본문에 적는다.
