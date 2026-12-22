<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-22
last-reviewed: 2026-12-22
status: todo
epic-key: global-reach-10k
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-global-reach-10k-001, TC-global-reach-10k-002, TC-global-reach-10k-003, TC-global-reach-10k-004, TC-global-reach-10k-005, TC-global-reach-10k-006, TC-global-reach-10k-008, TC-global-reach-10k-009, TC-global-reach-10k-010, TC-global-reach-10k-011, TC-global-reach-10k-012, TC-global-reach-10k-013, TC-global-reach-10k-014, TC-global-reach-10k-015, TC-global-reach-10k-016, TC-global-reach-10k-017, TC-global-reach-10k-018, TC-global-reach-10k-019, TC-global-reach-10k-021]
decided-by: [ADR-0076]
input-docs:
  - .planning/epics/global-reach-10k/brief.md
  - .planning/epics/global-reach-10k/context/TASK-0d.md
  - .planning/epics/global-reach-10k/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 인수 시험 TC 열아홉 작성, 고정 파일 넷, 앞 에픽 기대값 고침

## 1. 목적

테스트 계획의 자동 TC 열아홉을 인수 시험으로 옮긴다. 고정 파일 넷(확인 주소·유입 판정 표·틀 문구 선택자·공유 링크)을 둔다. ADR-0076 2.7 로 기대가 바뀌는 앞 에픽 인수 시험을 새 꼴로 고친다. 이 저장소에서 인수 시험 경로는 QA 소유라 TASK-0a 대신 이 task 가 쓴다(INDEX N절).

- 연결되는 brief 능력 (Capability): 테스트 계획 1절 공통 규칙·1.1~1.3 표, 2절 TC-global-reach-10k-001~006·008~019·021, 4절 실행 환경, 5절 회귀 보존.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task(TASK-1·2)가 green 으로 만들 기준이 생긴다. TC 열아홉 가운데 TC-013 만 처음부터 green 이고(`baseline: green`) 나머지는 스텁을 상대로 assertion 실패(red)다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 새 `test/acceptance/global-reach-10k/`:
    - SEO 쪽(node): `sitemap.test.ts`(TC-001·002), `hreflang.test.ts`(TC-003·004), `language-links.test.ts`(TC-021), `body-overlap.test.ts`(TC-005·006), `related.test.ts`(TC-008~010).
    - 공유·측정 쪽: `share-marker.test.ts`(node, TC-011·013), `share-links.test.tsx`(jsdom, TC-012), `entry.test.ts`(node, TC-014), `entry-beacon.test.tsx`(jsdom, TC-015·016), `share-events.test.tsx`(jsdom, TC-017), `consent.test.tsx`(jsdom, TC-018·019).
    - 고정 파일 `fixtures/check-urls.json`(1.1 표), `fixtures/entry-cases.json`(1.2 표), `fixtures/template-selectors.json`(1.3 표, T03·T06·T07 선택자는 `impl/TASK-0a.md` 값), `fixtures/share-links.json`(네 공유 화면의 상자·props·받는 쪽 주소, `impl/TASK-0a.md` 값). 공통 도우미 `support/`(앱 응답 수집 fetcher, 렌더 HTML 도우미).
  - 앞 에픽 인수 시험 고침: `impl/TASK-0a.md` 확인 8 표가 적은 파일만. 나가는 공유 주소·화면에 보이는 주소 기대값을 `withShareMarker(<지금 기대값>, <surface>)` 로, 사이트맵 주소 목록 기대값에서 빠진 영어 주소만 지운다(ADR-0076 2.7, 테스트 계획 5절).
  - 구현 문서 `.planning/epics/global-reach-10k/impl/TASK-0d.md`.
- 테스트 루트: 테스트 계획 4절은 `apps/web/test/acceptance/global-reach-10k-*.test.ts` 를 적었다. Source 의 인수 시험 자리는 루트 `test/acceptance/<에픽>/` 이고 `apps/web/test/` 디렉토리는 없다. 그래서 루트 `test/acceptance/global-reach-10k/` 에 두고 고정 파일도 그 아래 `fixtures/` 다. CIC-0001 의 `--exclude '**/acceptance/**'` 가 빼고 CIC-0002 의 `test/acceptance` 인자가 돌린다.
- 파일 나누기: 테스트 계획 4절의 파일 아홉을 jsdom·node 환경으로 다시 갈랐다(위 목록). TC 와 파일의 짝은 같다.
- 파일 나누기 규칙(plan-qa-07): SEO 쪽 파일은 `@/lib/share/`·`@/lib/analytics/entry-source`·`EntryViewBeacon`·`ShareViewTracker` 를 import 하지 않는다. 공유·측정 쪽 파일은 `@/server/seo/`·`@/server/guides/cluster-related`·`@/lib/i18n/language-links`·`body-overlap` 을 import 하지 않는다. TASK-1 과 TASK-2 가 서로의 몫 없이 자기 TC 를 green 으로 만들게 하려는 것이다. 공통 머리(`beforeAll`·`afterEach`)에는 렌더·정리·가짜 설치만 둔다.
- 앱 응답 수집: TC-001·003 의 fetcher 는 앞 에픽 도우미(`integration_test/acceptance/seo-geo-aeo/support/page-call.ts` 의 `renderUrl`, `apps/web/test-support/result-app-server.ts` 의 `resultAppServer`)로 앱 응답을 만들어 `ResponseView` 로 바꾼다. 네트워크를 부르지 않는다.
- 명시적 제외 (non-goals): 제품 코드(`apps/`·`packages/`), 엔지니어 소유 단위 시험(`apps/web/**/__tests__/`), `.github/`. 확인 8 표에 없는 앞 에픽 인수 시험은 고치지 않는다. TC-007·020(device_manual, post_deploy)은 시험 코드가 없다.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 고치지 않는 앞 에픽 인수 시험은 이 task 뒤에도 green 이다(테스트 계획 5절).

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼과 `indexability.ts`·페이지 요소 진입점, 확인 표의 고정 파일 값).
- 외부 자원·결정: 승인된 테스트 계획(`context/TASK-0d.md` 2절 원문).

## 4. 검증 기준

- [ ] V1: `~/.ai-config/rust-bin/aic-gate-verify run` 이 green 이다. CIC-0001 다섯 명령이고 인수 시험은 `--exclude '**/acceptance/**'` 로 빠진다. 층: static·unit.
- [ ] V2: red-first. `corepack pnpm test test/acceptance/global-reach-10k` 에서 이름이 TC-global-reach-10k-001~006·008~012·014~019·021 로 시작하는 시험이 모두 실패한다. 실패 원인은 모두 assertion(`AssertionError`·`expect(...)` 실패)이다. import 오류·`TypeError: ... is not a function`·문법 오류로 실패한 시험이 0건이다. 층: integration·widget.
- [ ] V3: baseline. 같은 실행에서 `TC-global-reach-10k-013` 은 통과한다. 승인된 테스트 계획이 이 TC 에 `baseline: green` 을 달았다. 층: integration.
- [ ] V4: 앵커. `git grep -hoE "TC-global-reach-10k-0(0[1-9]|1[0-9]|2[01])" -- test/acceptance/global-reach-10k | sort -u` 가 열아홉 줄이고 007·020 이 없다. 각 TC-ID 는 `it(`·`test(` 이름 문자열 앞머리에 있다. 층: static.
- [ ] V5: 파일 나누기. 두 grep 이 모두 0건이다. 층: static.
  - `git grep -nE "lib/share/|entry-source|EntryViewBeacon|ShareViewTracker" -- test/acceptance/global-reach-10k/sitemap.test.ts test/acceptance/global-reach-10k/hreflang.test.ts test/acceptance/global-reach-10k/language-links.test.ts test/acceptance/global-reach-10k/body-overlap.test.ts test/acceptance/global-reach-10k/related.test.ts`
  - `git grep -nE "server/seo/|cluster-related|language-links|body-overlap" -- 'test/acceptance/global-reach-10k/share-*' 'test/acceptance/global-reach-10k/entry*' test/acceptance/global-reach-10k/consent.test.tsx`
- [ ] V6: 고정 파일. `fixtures/check-urls.json` 이 20행(C01~C20)이고 `entry-cases.json` 이 18행(E01~E18)이다. 행 값이 테스트 계획 1.1·1.2 표와 글자까지 같다. `template-selectors.json` 이 T01~T07 일곱 행이다. `share-links.json` 의 값이 `impl/TASK-0a.md` 「QA 에게 넘길 값」 과 같다. 층: static.
- [ ] V7: 앞 에픽 고침. `corepack pnpm test test/acceptance integration_test/acceptance` 에서 `global-reach-10k` 밖의 실패한 시험이 모두 `impl/TASK-0a.md` 확인 8 표에 적힌 TC 이고 원인이 assertion 이다. 그 밖의 앞 에픽 TC 는 green 이다. 고친 TC 목록을 `impl/TASK-0d.md` 판정 요약에 적는다. 층: integration·widget.
- [ ] V8: 변경 범위. `git diff --name-only epic/global-reach-10k...HEAD` 의 모든 경로가 셋 가운데 하나다: `test/acceptance/global-reach-10k/` 아래, `impl/TASK-0a.md` 확인 8 표에 적힌 앞 에픽 시험 파일, `.planning/epics/global-reach-10k/impl/` 아래. 층: static.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/conventions.md
- 기본 갈래: 테스트 계획은 인수 시험 작성 task 를 TASK-0b 로 부른다. 이 저장소에서는 TASK-0d 가 그 자리다(INDEX N절). 고정 파일도 QA 소유 경로라 이 task 가 쓴다. 값은 TASK-0a 확인 표에서 옮긴다(테스트 계획 N절 「TASK-0a 가 fixture 에 적는다」).
- 기본 갈래: 테스트 계획 1절은 운영 주소를 `https://crossfate.app` 로 적었다. 앞 에픽 support 의 `PROD_ORIGIN` 은 `https://crossfate.example` 이다. 이 에픽 시험은 계획대로 `NEXT_PUBLIC_SITE_URL=https://crossfate.app` 를 `stubEnvs` 로 넣는다(앞 에픽 `tc-helpers.ts` 의 `stubEnvs`). CI job env 에는 넣지 않는다.
- 기본 갈래: TC-021 의 「영어 판이 없는 한국어 해설 글」 slug 는 `impl/TASK-0a.md` 「QA 에게 넘길 값」 에서 읽는다. 그런 글이 없으면 그 행을 건너뛰고 시험 이름 뒤에 그 사실을 남긴다(테스트 계획 TC-021 동작).
- 기본 갈래: TC-012·017 의 공유 상자는 Source 자리 `components/ShareBar.tsx`·`components/invite/SendLinkBox.tsx`·`components/omikuji/OmikujiShareBox.tsx` 를 쓴다(ADR 6절의 `components/share/` 는 없다. TASK-0a 확인 표 5).
- 기본 갈래: 테스트 계획 1절 「공유 표지 이름은 share 다」. TASK-0a 확인 6 이 `cf_share` 로 바꿨으면 모든 시험의 `share` 를 그 이름으로 읽는다.
- 기본 갈래: TC-005 의 대상 페이지는 상류 확인 2(INDEX N절)의 답이 오기 전에는 좁히지 않는다(테스트 계획 N절).
- 남은 위험: 루트 `test/` 는 typecheck 밖이라 타입 오류가 런타임에서야 드러난다. V2 가 import·TypeError 실패 0건을 본다.
- 남은 위험: TC-001·003 은 사이트맵 주소(약 116)와 hreflang 대상의 응답을 모두 만든다. 한 번이 길다. 같은 파일 안에서 응답을 한 번만 만들어 나눠 쓴다.
