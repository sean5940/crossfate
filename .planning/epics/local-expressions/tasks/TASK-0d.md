<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: done
epic-key: local-expressions
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-local-expressions-001, TC-local-expressions-002, TC-local-expressions-003, TC-local-expressions-004, TC-local-expressions-005, TC-local-expressions-006, TC-local-expressions-007, TC-local-expressions-008, TC-local-expressions-009, TC-local-expressions-010, TC-local-expressions-011, TC-local-expressions-012, TC-local-expressions-013, TC-local-expressions-014, TC-global-launch-035]
decided-by: [ADR-0074]
input-docs:
  - .planning/epics/local-expressions/brief.md
  - .planning/epics/local-expressions/context/TASK-0d.md
  - .planning/epics/local-expressions/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-local-expressions-TASK-0d-7fe5c4b955e9
---

# TASK-0d: 인수 시험 TC-001~014 작성, 기준 값 고정 파일, 앞 에픽 진입 이동 시험 고침

## 1. 목적

테스트 계획의 TC 열넷을 인수 시험으로 옮긴다. TASK-0a 가 기록한 기준 응답을 고정 파일로 둔다. ADR-0074 2.2 로 기대가 바뀌는 앞 에픽 인수 시험 TC-global-launch-035 를 새 꼴로 고친다. 이 저장소에서 인수 시험 경로는 QA 소유라 TASK-0a 대신 이 task 가 쓴다(INDEX N절).

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙·규칙 표, 2절 TC-local-expressions-001~014 와 출처 확인 기록, 3절 흉·건강 문구 기준표, 4절 실행 환경, 5절 회귀 보존.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task(TASK-1·2)가 green 으로 만들 기준이 생긴다. TC 열넷과 고친 TC-global-launch-035 는 스텁을 상대로 모두 assertion 실패(red)다. `baseline: green` 을 단 TC 는 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 `test/acceptance/local-expressions/`:
    - 언어 판정(node): `locale-route-auto.test.ts`(TC-001), `locale-route-pref.test.ts`(TC-002), `locale-route-path.test.ts`(TC-003·004), `locale-route-prefetch.test.ts`(TC-013).
    - 비콘(jsdom): `locale-beacon-signals.test.tsx`(TC-009·010·011), `locale-beacon-client-nav.test.tsx`(TC-012), `locale-beacon-consent.test.tsx`(TC-014).
    - 표현 자료(node): `expressions-omikuji.test.ts`(TC-005), `expressions-draw.test.ts`(TC-006), `expressions-features.test.ts`(TC-007), `expressions-sources.test.ts`(TC-008).
    - 고정 파일 `fixtures/baseline.json`(TASK-0a 확인 표의 기준 응답), 공통 도우미 `support/`(쿠키 통, 규칙 표 R01~R14, 출처 확인 기록 주소 목록, 흉·건강 기준표 낱말).
  - 앞 에픽 `integration_test/acceptance/global-launch/entry-routing.test.ts` 의 TC-global-launch-035 고침(`context/TASK-0d.md` 3절 표).
  - 구현 문서 `.planning/epics/local-expressions/impl/TASK-0d.md`.
- 테스트 루트: 테스트 계획 4절은 `apps/web/test/acceptance/local-expressions/` 를 적었다. Source 의 인수 시험 자리는 루트 `test/acceptance/<에픽>/` 이고 `apps/web/test/` 디렉토리는 없다. 그래서 루트 `test/acceptance/local-expressions/` 에 둔다. CIC-0001 의 `--exclude '**/acceptance/**'` 가 빼고 CIC-0002 의 `test/acceptance` 인자가 돌린다(4절 실행 환경의 뜻과 같다).
- 파일 나누기 규칙(plan-qa-07): 언어 판정·비콘 파일은 `@/content/expressions`·`@/server/omikuji/localized-draw` 를 import 하지 않는다. 표현 자료 파일은 `@/i18n/locale-route`·`LocaleSignalBeacon` 을 import 하지 않는다. TASK-1 과 TASK-2 가 서로의 몫 없이 자기 TC 를 green 으로 만들게 하려는 것이다. 공통 머리(`beforeAll`·`afterEach`)에는 렌더·정리·가짜 설치만 둔다.
- 명시적 제외 (non-goals): 제품 코드(`apps/`·`packages/`), 엔지니어 소유 단위 시험(`apps/web/**/__tests__/`), `.github/`. TC-global-launch-035 밖의 앞 에픽 인수 시험(036·041, english-pages TC-global-launch-001 등)은 고치지 않는다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 가운데 TC-global-launch-035 밖의 TC 는 이 task 뒤에도 green 이다. epic-20261220 뽑기 인수 시험도 그대로다(테스트 계획 5절).

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼, `entryResponseForTest` 새 칸, `localeRouteResponseForTest`, 헤더 상수 셋, `seedOfRequestKey`, 확인 표의 기준 응답과 주소 상태 코드).
- 외부 자원·결정: 승인된 테스트 계획(`context/TASK-0d.md` 2절 원문).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. CIC-0001 다섯 명령이고 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다. 층: static·unit.
- [ ] V2: red-first. `corepack pnpm test test/acceptance/local-expressions` 에서 이름이 `TC-local-expressions-001`~`014` 로 시작하는 시험이 모두 실패한다. 실패 원인은 모두 assertion(`AssertionError`·`expect(...)` 실패)이다. import 오류·`TypeError: ... is not a function`·문법 오류로 실패한 시험이 0건이다. 층: integration·widget.
- [ ] V3: 앵커. `git grep -hoE "TC-local-expressions-0(0[1-9]|1[0-4])" -- test/acceptance/local-expressions | sort -u` 가 열네 줄이다. 각 TC-ID 는 `it(`·`test(` 이름 문자열 앞머리에 있다. 층: static.
- [ ] V4: 파일 나누기. `git grep -nE "content/expressions|localized-draw" -- 'test/acceptance/local-expressions/locale-*'` 가 0건이다. `git grep -nE "i18n/locale-route|LocaleSignalBeacon" -- 'test/acceptance/local-expressions/expressions-*'` 도 0건이다. 층: static.
- [ ] V5: 앞 에픽 고침. `corepack pnpm test integration_test/acceptance/global-launch` 에서 실패한 시험 이름이 모두 `TC-global-launch-035` 로 시작하고 실패 원인이 assertion 이다. 지금 코드는 `ko-KR` 뿌리 요청을 통과시키므로 red 가 정상이다. 그 밖의 TC 는 green 이다. 층: integration.
- [ ] V6: 고정 파일. `test/acceptance/local-expressions/fixtures/baseline.json` 이 헤더 없는 `/`, `/ja`, `/ja/omikuji` 세 요청의 상태 코드와 Location(없으면 null)을 담는다. 값이 `impl/TASK-0a.md` 확인 표와 같다. 층: static.
- [ ] V7: 변경 범위. `git diff --name-only epic/local-expressions...HEAD` 의 모든 경로가 셋 가운데 하나 아래다: `test/acceptance/local-expressions/`, `integration_test/acceptance/global-launch/entry-routing.test.ts`, `.planning/epics/local-expressions/impl/`. 층: static.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md
- 기본 갈래: 테스트 계획은 인수 시험 작성 task 를 TASK-0b·「TASK-0a 가 만든다」 로 부른다. 이 저장소에서는 TASK-0d 가 그 자리다(INDEX N절). 기준 값 파일도 QA 소유 경로라 이 task 가 쓴다. 값은 TASK-0a 확인 표에서 옮긴다(테스트 계획 1절 공통 규칙 마지막 불릿).
- 기본 갈래: TC-003·004 주소가 TASK-0a 확인 표에서 200 이 아니면 같은 언어의 다른 등록 화면으로 바꾼다. 바꾼 뒤에도 `/ko` 쪽 여섯·`/en` 쪽 다섯 이상, 합 열 곳 이상을 지킨다(테스트 계획 TC-003 끝 불릿, TC-004 전제). `/ja/omikuji` 는 바꾸지 않는다. 바꾼 주소를 판정 요약에 적는다.
- 기본 갈래: Vitest 환경은 파일 머리 `// @vitest-environment node`·`jsdom` 으로 정한다(테스트 계획 4절). jsdom 파일의 주소는 `history.replaceState` 나 환경 옵션으로 `https://crossfate.app/...` 에 둔다.
- 기본 갈래: TC-012 의 `usePathname` 은 `vi.mock('next/navigation')` 으로 시험이 바꿀 수 있게 둔다(테스트 계획 TC-012 전제). 비콘이 라우터 가짜 밖의 길로 경로를 읽으면 TASK-1 이 맞춘다.
- 기본 갈래: TC-006 은 테스트 계획 문장 그대로 세 언어 3,000건으로 카이제곱을 구한다. 상류 확인 1(INDEX N절)의 답이 오기 전에는 고치지 않는다(테스트 계획 N절 상류 확인 1).
- 기본 갈래: TC-global-launch-035 는 `context/TASK-0d.md` 3절 표대로 고친다. `ENTRY_REDIRECT_HEADERS` 상수를 그대로 견주는 단언은 남긴다(ADR-0074 2.2 「`ENTRY_REDIRECT_HEADERS` 를 그대로 단다」, 응답 `Vary` 만 `Cookie` 를 더한다). 고친 까닭을 커밋 본문에 AC-local-expressions-001 로 적는다(테스트 계획 5절).
- 남은 위험: 루트 `test/` 는 typecheck 밖이라 타입 오류가 런타임에서야 드러난다. V2 가 import·TypeError 실패 0건을 본다.
- 남은 위험: TC-003·004·013 은 `localeRouteResponseForTest` 가 개발 서버(`resultAppServer()`)를 띄워 HTML 을 받는다. 한 번이 길다. TC-004 의 108번 요청은 같은 서버를 나눠 쓴다.
