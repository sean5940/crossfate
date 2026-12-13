<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-14
last-reviewed: 2026-12-14
status: draft
epic-key: ko-omikuji-2026-11-i2-redo
task-id: TASK-0d
input-docs:
  - .planning/epics/ko-omikuji-2026-11-i2-redo/brief.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/tasks/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/context/TASK-0d.md
  - .planning/epics/ko-omikuji-2026-11-i2-redo/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 시험 TC-001·002·003·004·006·007·011 작성

## 판정 요약

- 만드는 것: `integration_test/acceptance/ko-omikuji-2026-11-i2-redo/` 에 TC 마다 시험 파일 하나, 도우미 넷(`support/`), 환경 확인 `env.test.ts` 를 둔다. 제품 코드는 바꾸지 않는다.
- 지금 판정할 것: 없다. task V 와 다르게 간 결정이 없다. 아래 기본 갈래는 task N절이 정한 그대로다.
- 기본 갈래(task N절):
  - TC-011 대상은 `TC-epic-20261115-i2-008`(`checkout-view.test.tsx`)과 `TC-epic-20261115-i2-009`(`purchase-click.test.tsx`)다. 테스트 계획이 적은 `TC-epic-20261115-008·009` 는 Source 에 없다.
  - TC-011 은 자식 vitest 를 띄우지 않는다. 두 시험과 같은 대체·도우미·시나리오를 한 파일 안에 다시 그려 같은 단언을 한다. 「로딩 실패 0건」 은 그 파일이 import 오류 없이 돈 것으로 본다.
  - TC-002 의 `index: false, follow: true` 단언은 TASK-0a 확인 1 표의 대상 경로(`/birth`)에만 건다. 그 밖의 링크는 `hasNoindex`·`classifyLink` 판정만 본다.
  - 「페이지 metadata 를 렌더 HTML 머리로 옮긴 `ResponseView`」 는 `[locale]` 레이아웃과 페이지 metadata 를 합쳐 Next 자신의 해석 함수(`resolveRobots`·`resolveAlternates`·`resolveVerification`)로 풀어 만든다(`support/response-view.ts`). 페이지 찾기는 앞 에픽 `seo-geo-aeo/support/page-call.ts` 의 `pageCall` 을 쓴다.
- 남은 위험:
  - 첫 화면 주소는 사이트맵 `<loc>` 가 `https://crossfate.app/` 이고 Next 가 내는 canonical 은 `https://crossfate.app` 다(끝 슬래시 없음). TC-001 이 green 이 되려면 `checkSitemapUrl` 이 두 꼴을 같은 주소로 봐야 한다. 시험은 Next 가 실제로 내는 꼴을 그대로 옮긴 것이라 고치지 않는다.
  - 루트 `integration_test/` 는 typecheck 밖이다. 타입 오류는 런타임에서야 드러난다. 아래 6절 실행에서 import·TypeError 실패는 0건이다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 (커밋 1: 인수 시험·도우미·구현 문서) | V1 게이트 래퍼 결과는 PR 본문 확인 기록에 적는다 · V2 스텁 위 TC-001·002·003·004·006·007 이 모두 AssertionError 로 red(아래 실행 기록) · V3 TC-011 green, `tc-011*` 에 새 모듈 이름 0건 · V4 TC-ID 일곱 줄, device_manual TC-ID 0건 · V5 `fetch(`·`node:http(s)`·`globalThis.fetch` 0건, 소유 확인 값은 두 고정 값만 · V6 바뀐 경로가 시험 디렉터리와 이 문서뿐 | 쓰지 않음(도우미와 스텁 경로를 task·context 가 이미 적음) | 해당 없음. 스텁 위 red 가 곧 red-first 다. 뒷단 길(주소 116개 metadata 옮기기·결과 페이지·첫 화면 렌더)은 커밋하지 않은 탐침 시험으로 예외 없이 도는 것을 보고 지웠다 | 테스트: `integration_test/acceptance/ko-omikuji-2026-11-i2-redo/tc-001-sitemap.test.ts`, `tc-002-home-links.test.ts`, `tc-003-robots.test.ts`, `tc-004-index-check.test.ts`, `tc-006-verification.test.ts`, `tc-007-release-build.test.ts`, `tc-011-events.test.tsx`, `env.test.ts`<br>케이스 판단: TC 원문의 관측 결과 줄마다 단언 하나. 지금 동작과 같은 단언(TC-006 값 없음, TC-007 두 값 있음)은 같은 시험 안 판정 함수 단언 뒤에 둬 스텁 위 통과 시험이 생기지 않게 했다<br>주석 문체: 동료에게 말하는 평서문 |

### 스텁 위 실행 기록 (2026-12-14, 64b0ac37 위)

- 부분 게이트 `--only` 로 파일을 나눠 돌렸다. 직접 `pnpm test` 는 워커 권한 밖이다.
- TC-001: `AssertionError: 사이트맵 <loc> 수: expected 0 to be greater than 0`.
- TC-002: 첫 화면에서 뽑은 경로 수 단언에서 AssertionError.
- TC-003: `AssertionError: Sitemap 줄: expected [] to deeply equal [ 'https://crossfate.app/sitemap.xml' ]`.
- TC-004 두 시험: 요청 기록 단언에서 AssertionError(`/robots.txt`·`/sitemap.xml` × 두 user-agent 가 기록에 없음).
- TC-006: `AssertionError: 값이 있을 때 checkHomeVerification 문제: expected [ ' verification' ] to deeply equal []`.
- TC-007 네 시험: 첫째는 `REQUIRED_BUILD_ENV` 단언, 나머지 셋은 `expected null to be an instance of ReleaseBuildEnvError` 로 AssertionError.
- TC-011 두 시험: 통과(`GATE_PARTIAL_RESULT=green`).
- `env:` 8건: 통과.
- 탐침(커밋 안 함): 사이트맵 116개 가운데 115개가 200·robots 없음·자기 canonical 이다. 나머지 하나는 위 「남은 위험」 의 첫 화면 끝 슬래시다. 결과 페이지 robots 는 `noindex, nofollow` 다. 첫 화면 링크는 `/birth`·`/birth?start=match`·`/omikuji`·`/guides`·`/type`·체계 넷이다. 값을 넣은 첫 화면 머리에 두 소유 확인 `<meta>` 가 하나씩 있다. `/birth` 는 아직 robots 가 없다(TASK-1 몫).

## N. Notes

- 앞 에픽 도우미(`seo-geo-aeo/support/page-call.ts`·`request-host.ts`·`fixtures/private-pages.ts`, `open-to-unlock/support/*`, `test/acceptance/epic-20261115-i2/support/*`)는 import 만 하고 고치지 않았다.
- 머리 단언 규칙(`plan-qa-07`): 공통 머리에는 환경 값 넣기·호스트 정하기·저장소 초기화만 둔다. TASK-1 몫 판정은 각 TC 본문에서만 본다.
