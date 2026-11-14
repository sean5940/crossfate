<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-0d-6a6f44eaa847
---

# TASK-0d: epic-20261104 TC 가 함께 쓸 픽스처·Key·문구 상수와 GA4·관찰자·공유·네트워크 대역을 QA 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙과 4절 실행 환경(원문 사본 `context/TASK-0d.md` 2·3절). 테스트 계획이 integration 층을 TC 스물일곱(001·002·004·006·008~011·013~019·022~025·028·030~032·035~037·046)에 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b·0p·0q 가 TC 마다 같은 픽스처·대역·상수를 다시 만들지 않고 가져다 쓴다. 그 환경(`server-only` 대체, 영어 켬·판매 여부·접속 나라 모듈 대체, 결과를 만든 브라우저·다른 브라우저 쿠키 문맥, `Date` 만 바꾸는 시계, 관찰자·클립보드·`navigator.share`·카카오 대역, 네트워크 기록 대역, GA4 대역)이 이 저장소에서 실제로 서는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/epic-20261104/support/` 와 `test/acceptance/epic-20261104/support/`(파일 이름에 `.test.` 가 없는 지원 모듈), 환경 확인 테스트 `integration_test/acceptance/epic-20261104/env.test.ts`(node)와 `test/acceptance/epic-20261104/env.test.tsx`(jsdom). 환경 확인 테스트 이름은 `env:` 로 시작하고 TC-ID 를 쓰지 않는다.
  - 출생 입력 픽스처 P1~P3 과 결과 만들기 도우미(`sqliteD1()` 에 `submitBirthForm({ locale, birth })`), 두 브라우저 문맥 모듈 대체(`readRequestCookieHeader`), 영어 켬(`enabledLocales`)·판매 여부(`isPaidSaleOpen`)·판매가 꺼진 나라 요청 모듈 대체와 되돌리기. 앞 에픽 지원 모듈(result-expectation-gap·epic-20261102·e2-e3-54-23·global-launch)을 import 해 쓰고 고치지 않는다.
  - 초대·잠긴 궁합·연 궁합·산 결과 픽스처 도우미: TASK-0a 가 실제로 둔 `seedInviteForTest`·`submitInviteFormForTest`·`seedPurchaseForTest` 를 테스트 계획 1절 순서로 부르고 `outcome.ok`·`created` 를 먼저 단언한다.
  - 시각 상수 `T_OLD`·`T_NEW`(테스트 계획 1절 정의로 `CHECKOUT_LEGAL_EDITIONS`·`HAEYO_EDITION_LIVE_AT` 에서 셈).
  - Key 상수: 이 에픽 Key(레지스트리 값, `context/TASK-0a.md` 2절과 화면 명세 4절에서 `uxkey:` 를 뗀 값)와 기존 Key, `TOC_KEY`·`ANYONE_OPENS_KEY`·`OPEN_BUTTON_KEY`·`DELETE_KEY`(TASK-0a 대응표의 값). 구현 상수를 import 하지 않는다.
  - 문구 기대값: `context/TASK-0d.md` 4절 글을 글자 그대로 옮긴 상수. 운영 상수와 같은지 보는 머리 단언 함수는 운영 상수별로 따로 둔다(`assertResultCopy`→`getResultSectionGroupMessages`, `assertGuideCardCopy`→`getGuideCardMessages`, `assertInviteCopy`→`getInviteFormMessages`, `assertLegalCopy`→`CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`·`RECEIPT_WITHDRAWAL_KO`). TC 파일은 자기 `tested-by` task 가 채우는 상수의 함수만 부른다(INDEX 3절 「TC 와 파일 배치」). 스텁 단계에서는 실패한다.
  - 「바로 다음 요소」 함수(`TreeWalker`), 「접힌 영역」 판정 함수.
  - GA4 대역 도우미: `resetAnalyticsForTest()` 뒤 `installGtagProbe({ consent, measurementId: 'G-TEST1234', callbackDelayMs: 0 })`, `command === 'event'` 세기, 사용자 정의 매개변수 거르기(기본 칸 여섯 빼기), 파일 머리 거짓 통과 방지(`trackEvent('result_section_open', { section: 'love' })` 1건). 차단 판(gtag.js 요청 실패·수집 호출 throw)은 epic-20261102 AC-024 시험이 쓰는 방식을 그대로 쓴다.
  - 관찰자 대역(`fire(target, { isIntersecting, intersectionRatio })`, `threshold` 기록), 공유 대역(클립보드 기록·reject, 카카오 SDK 자리 기록, `navigator.share` 두기·지우기), 네트워크 기록 대역(`fetch`·`XMLHttpRequest.prototype.open`·`navigator.sendBeacon`·`EventSource` 를 기록하고 실패), `location.assign` 기록 대역.
  - 누름·키보드 도우미: `@testing-library/user-event` 가 lockfile 에 없으므로 새 의존을 더하지 않고 `@testing-library/dom` 의 `fireEvent` 로 click·Enter keydown/keyup·focus 를 흉내 내는 함수를 둔다.
- 명시적 제외 (non-goals): TC 본문과 골든 파일(TASK-0b·0p·0q), `vitest.config.ts` 나 다른 공유 설정 파일(테스트 계획 4절), `package.json` 의존성, `apps/web/**`·`packages/**`, 앞 에픽 지원 모듈과 인수 시험 고침(TASK-0q).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것(`--exclude '**/acceptance/**'`), 앞 에픽 인수 테스트와 `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 6절 타입·스텁과 실제로 둔 픽스처·분석 상수를 import 하고, 기존 Key 넷과 카카오 SDK 자리를 TASK-0a 대응표에서 읽는다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 쓰기 범위 이름(`dart_test.yaml`·`flutter_test_config.dart`)이 nextjs 와 맞지 않는 것은 앞 에픽과 같다. 이 task 는 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/epic-20261104` 에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/result-view/assemble` 과 `apps/web/test-support/epic-20261104` 를 import 할 수 있다, (b) `readRequestCookieHeader()`·`enabledLocales()`·`isPaidSaleOpen` 을 `vi.mock` 으로 바꾸고 되돌릴 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (e) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 `fireEvent` 누름·Enter 가 처리된다, (f) P1 결과로 초대를 만들고 P2 값으로 잠긴 궁합을 만드는 픽스처 도우미가 `outcome.ok` true·`created` 1 을 낸다.
- [ ] V2 [widget]: 지원 모듈 확인 테스트(`env:` 접두)가 관찰자 대역에 `fire(target, { isIntersecting: true, intersectionRatio: 0.6 })` 를 주면 콜백이 한 번 불리고 기록된 `threshold` 를 돌려주며, 네트워크 대역이 `fetch('/x')` 직접 호출을 1건으로 기록하고, GA4 대역 머리 단언이 `result_section_open` 1건을 세며, 클립보드 대역이 reject 판에서 reject 하는 것을 단언하고 통과한다(대역이 늘 아무것도 하지 않아 거짓 통과하는 일을 막는다).
- [ ] V3 [static]: Key 상수에 중복이 0, 문구 기대값 상수에 빈 문자열이 0 이고 `context/TASK-0d.md` 4절 글과 글자가 같은 것을 `env:` 테스트가 단언한다. `T_OLD < Date.parse(HAEYO_EDITION_LIVE_AT) < T_NEW` 를 단언한다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다.
- [ ] V5 [static]: `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `test/acceptance/epic-20261104/**`·`integration_test/acceptance/epic-20261104/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다.

## N. Notes

- nextjs 스택에는 `dart_test.yaml`·`flutter_test_config.dart` 에 해당하는 공유 설정을 두지 않는다. 테스트 계획 4절이 환경을 파일 머리 주석·`vi.mock` 으로 정했기 때문이다. 대신 그 환경이 서는지와 공통 대역을 이 task 가 맡는다(앞 에픽 TASK-0d 와 같은 읽기).
- 문구 머리 단언은 TASK-0a 스텁(빈 문자열)에서 실패한다. 그래서 `env:` 테스트에는 넣지 않고 TC 파일이 부르는 함수로만 둔다. 함수를 운영 상수별로 나눈 까닭은 한 TC 파일 머리가 다른 구현 task 몫 상수를 견주지 않게 하려는 것이다(`plan-qa-07`).
- 테스트 계획 4절은 `@testing-library/user-event` 를 도구로 적었지만 lockfile 에 없다. 패키지 추가는 무인 워커가 할 수 없고 테스트 계획이 「Source lockfile 의 기존 고정 판을 따른다」 고 적었으므로 `fireEvent` 도우미로 대신한다. TC 의 관측 결과(누름·키보드로 펼침)는 그대로다.
