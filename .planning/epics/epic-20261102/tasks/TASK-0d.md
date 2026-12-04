<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-03
last-reviewed: 2026-11-03
status: done
epic-key: epic-20261102
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: low
input-docs:
  - .planning/epics/epic-20261102/brief.md
  - .planning/epics/epic-20261102/context/TASK-0b.md
  - .planning/epics/epic-20261102/context/TASK-0d.md
  - .planning/epics/epic-20261102/context/TASK-1.md
  - .planning/epics/epic-20261102/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261102-TASK-0d-e3c56ec77c12
---

# TASK-0d: epic-20261102 TC 가 함께 쓸 Key 상수·문구 기대값·결과 수 원천 대역·GA4 요청 세기·동의 감쌈·결제 흐름 대역을 QA 경로 지원 모듈에 두고 이 저장소에서 서는지 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙과 4절 실행 환경(원문 사본 `context/TASK-0b.md` 1절, `context/TASK-0d.md` 4절). 테스트 계획이 integration 층을 TC 열셋(001·002·004·006·008~013·017·029·039)에 배정해 두는 테스트 실행 환경 task 다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: TASK-0b 가 TC 마다 같은 상수·대역·감쌈을 다시 만들지 않고 가져다 쓴다. 그 환경(`server-only` 대체, 결과 수 원천 모듈 대체, 영어 켬, 소유 쿠키 문맥, jsdom 주소와 쿠키, `ResizeObserver` 대역, 실제 타이머와 `Date` 만 바꾸는 시계)이 이 저장소에서 실제로 서는지 TC 를 쓰기 전에 확인된다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): `integration_test/acceptance/epic-20261102/support/` 와 `test/acceptance/epic-20261102/support/`(파일 이름에 `.test.` 가 없는 지원 모듈).
  - Key 상수: 이 에픽 Key 마흔둘(`brief.md` 5절 표의 `uxkey:` 를 뗀 값)과 기존 Key(`ux.open_to_unlock.04.*`, `ux.fortune_calendar.05.group_title`·`.create_button`, `ux.open_to_unlock.04.pay_progress`·`.pay_error`), `MATCH_INVITE_BUTTON`(TASK-0a 대응표의 값). 구현 상수를 import 하지 않는다.
  - 문구 기대값: 화면 명세 3절 표(`context/TASK-1.md`)를 글자 그대로 옮긴 상수와 제한 사실 문장 상수 `'열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.'`. 테스트 계획 1절 「문구」 의 머리 단언(이 상수 = ADR 상수)을 하는 함수를 둔다(TC 파일이 `beforeAll` 에서 부른다. 스텁 단계에서는 실패한다).
  - 결과 수 원천 대역 (가)~(마): 고정 값·throw·지연 대역(부른 수를 센다), `sqliteD1()` 위 `createD1ReadingCountSource`, 임시 디렉터리 위 `createFileReadingCountSource` 와 그 픽스처 넣기 도우미(TASK-0a 대응표의 결과·궁합 저장 메서드로 넣는다. 테스트 계획 N절 3).
  - 영어 켬·소유 쿠키·그룹 표지 모듈 대체 조각(기존 global-launch·fortune-calendar 지원 모듈을 import 해 쓰고 고치지 않는다).
  - GA4 세기: 테스트 계획 1절 「동의 문맥」 의 (ㄱ) `script` 요소 수, (ㄴ) `window.dataLayer` 의 `config`·`event` 항목 수, (ㄷ) `fetch`·`sendBeacon`·`XMLHttpRequest.prototype.open`·`Image.src` 대역의 GA4 주소 호출 수와 그 합, 보기 이벤트 n건 세기. 「새 문서처럼 초기화」 도우미(테스트 계획 4절).
  - `renderWithConsent(element, { locale, initialConsent })`: 테스트 계획 1절 「동의 문맥」 의 감쌈(ADR-0024 실제 `ConsentProvider`·`CookieSettingsButton`, `main tabIndex={-1}`). TASK-0a 대응표에 루트 레이아웃의 실제 감쌈 순서가 다르면 그 순서를 따르고 PR 본문에 적는다.
  - 결제 흐름 대역: `checkoutFlowScreenElement` 에 넘길 `opener`(호출·인자 기록, 차례 응답), `startCalls`, 새 `MemoryPurchaseStore`, 대역 호출과 이동·결제창 열기를 한 배열에 쌓는 기록기, `location.assign`·`reload`·`replace` 기록 대역.
  - 생년월일 픽스처(`1990-05-17`·`08:30`·`Seoul`)와 시각 픽스처(`2026-11-02T10:00:00+09:00`).
  - 환경 확인 테스트 `integration_test/acceptance/epic-20261102/env.test.ts`(node)와 `test/acceptance/epic-20261102/env.test.tsx`(jsdom)에 `env:` 로 시작하는 테스트. TC-ID 를 쓰지 않는다.
- 명시적 제외 (non-goals): TC 본문과 골든 파일(TASK-0b), `vitest.config.ts` 나 다른 공유 설정 파일(테스트 계획 4절), `package.json` 의존성, `apps/web/**`, 앞 에픽 지원 모듈 고침, open-to-unlock 인수 시험 고침(TASK-0b).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): CIC-0001 이 인수 테스트 경로를 돌리지 않는 것, 앞 에픽 인수 테스트와 `env:` 테스트가 green 인 것.

## 3. 의존성

- 선행 task: TASK-0a(지원 모듈이 `ReadingCountSource`·`AnalyticsConsent`·`ConsentProvider`·`CookieSettingsButton`·`installGtagProbe`·`createD1ReadingCountSource` 등의 타입과 스텁을 import 하고, Key·저장 메서드·레이아웃 감쌈 값을 TASK-0a 대응표에서 읽는다)
- 외부 자원·결정: Product `pipeline.yaml` 의 QA 쓰기 범위 이름(`dart_test.yaml`·`flutter_test_config.dart`)이 nextjs 와 맞지 않는 것은 앞 에픽과 같다. 이 task 는 `test/acceptance/epic-20261102/**`·`integration_test/acceptance/epic-20261102/**` 안에서만 쓴다.

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 `env:` 테스트가 모두 통과한다. 확인하는 것: (a) `vi.mock('server-only', () => ({}))` 뒤 `apps/web/server/home/reading-count` 를 import 할 수 있다, (b) `vi.mock` 으로 `reading-count-source` 의 `getReadingCountSource` 를 대역으로 바꿀 수 있다, (c) node 파일에서 `new JSDOM(html).window.document` 로 `[data-ux-key="x"]` 를 찾는다, (d) jsdom 파일에서 주소를 `https://crossfate.app/` 로 두고 `document.cookie = '_ga=1; Domain=crossfate.app; Path=/'` 가 읽힌다, (e) `vi.useFakeTimers({ toFake: ['Date'] })` 아래에서 `setTimeout(…, 10)` 이 실제로 끝난다, (f) jsdom 파일에서 `@testing-library/react` 로 버튼을 렌더하고 누름이 처리된다.
- [ ] V2 [widget]: 지원 모듈 확인 테스트(`env:` 접두)가 GA4 세기 도우미에 손으로 만든 상태(`script` 요소 하나, `dataLayer` 에 `config`·`event` 둘, GA4 주소 `fetch` 하나)를 주면 (ㄱ)·(ㄴ)·(ㄷ) 이 1·2·1 이고, 「새 문서처럼 초기화」 뒤 셋이 0 이며 쿠키는 남는 것을 단언하고 통과한다(세기 도우미가 늘 0 을 내 거짓 통과하는 일을 막는다).
- [ ] V3 [integration]: 지원 모듈 확인 테스트가 Key 상수 개수(이 에픽 Key 마흔둘)와 중복 0, 문구 기대값 상수에 빈 문자열이 0 이고 제한 사실 문장 상수가 위 문장과 같은 것을 단언하고 통과한다.
- [ ] V4 [static]: `corepack pnpm test --exclude '**/acceptance/**' --reporter=verbose`(CIC-0001 의 테스트 명령)의 실행 파일 목록에 이 task 가 더한 파일이 0개이고 종료 코드 0 이다.
- [ ] V5 [static]: `git diff --name-only origin/epic/epic-20261102...HEAD` 가 `test/acceptance/epic-20261102/**`·`integration_test/acceptance/epic-20261102/**` 와 이 task 의 구현 문서 밖의 경로를 담지 않는다.

## N. Notes

- nextjs 스택에는 `dart_test.yaml`·`flutter_test_config.dart` 에 해당하는 공유 설정을 두지 않는다. 테스트 계획 4절이 환경을 파일 머리 주석·`vi.mock`·`vi.stubEnv` 로 정했기 때문이다. 대신 그 환경이 서는지와 공통 대역을 이 task 가 맡는다(앞 에픽 TASK-0d 와 같은 읽기).
- 문구 머리 단언과 `renderWithConsent` 는 TASK-0a 스텁에서 실패하거나 빈 화면을 낸다. 그래서 `env:` 테스트에는 넣지 않고 TC 파일이 부르는 함수로만 둔다. `env:` 테스트가 스텁에서 green 이어야 V1~V3 이 선다.
- Key 상수 마흔둘은 화면 01 열셋, 02 셋, 03 둘, 04 넷, 05 여섯, 06 열넷이다(`brief.md` 5절 표). 레지스트리(`ux/keys.md`)와 다르면 레지스트리가 이기고 PR 본문에 적는다.

### blocked 사유 (2026-11-03)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #336 · head d2facd8 · scope: {"git_only": [], "own": [".planning/epics/epic-20261102/impl/TASK-0d.md"], "partial": false, "paths": 52, "role": "qa", "violations": [{"kind": "outside_owned", "path": ".planning/epics/epic-20261102/impl/TASK-0a.md", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/app/[locale]/page.tsx", "repo": "source"}, {"kind": "outside_owned", "path": "apps/web/components/analytics/AnalyticsLo… · 검증: sdlc_task_verify (2026-11-03)

### blocked 사유 (2026-11-03)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #336 (https://github.com/sean5940/crossfate/pull/336) · head e3c56ec · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=e3c56ec7 tree=5d10d1d212c00b44d9ad22f4efb395e0d45096e8 tests=unset · 검증: ultra_verify (2026-11-03)

### blocked 사유 (2026-11-03)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #336 (https://github.com/sean5940/crossfate/pull/336) · head e3c56ec · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=e3c56ec7 tree=5d10d1d212c00b44d9ad22f4efb395e0d45096e8 tests=unset · 검증: ultra_verify (2026-11-03)
