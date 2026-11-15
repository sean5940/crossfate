<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: epic-20261115-2
task-id: TASK-0d
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/tasks/TASK-0d.md
  - .planning/epics/epic-20261115-2/context/TASK-0d.md
  - .planning/epics/epic-20261115-2/context/TASK-1.md
  - .planning/epics/epic-20261115-2/context/TASK-2.md
related:
  - .planning/epics/epic-20261115-2/impl/TASK-0a.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0d 인수 TC 열넷·공유 기준 주소 골든·앞 에픽 인수 TC 고침·시험 실행 환경

## 판정 요약

- 만드는 것: 테스트 계획 2절 TC 열넷을 `integration_test/acceptance/epic-20261115-2/`(001·006·008~014)와 `test/acceptance/epic-20261115-2/`(002~005·007)에 쓰고 환경 시험 `env.test.ts` 를 둔다. 공유 기준 주소 골든 `test/acceptance/epic-20261115-2/__golden__/share-urls.before.json` 과 그것을 뽑는 스크립트를 같은 디렉토리에 둔다. 앞 에픽 인수 TC 여섯(029·smoke-mjs-db-003 기대값, TASK-0a N.4 표의 넷)을 고친다.
- 지금 판정할 것: task·brief 와 다르게 가는 결정은 없다. 이 문서에서 정한 것은 A2(골든 추출 실행 길)·A4(TASK-0a 표 넷의 고침 방법) 둘이다.
- 남은 위험: 골든을 뽑는 커밋(`4ef657cb`)에는 이 에픽 Key 와 `captureOutgoingShares` 가 없어 추출 스크립트가 버튼을 접근 이름과 앞 에픽 Key 로 찾고 자기 공유 대역을 쓴다. TC 쪽은 `captureOutgoingShares` 를 쓰므로 두 대역이 같은 링크를 모으는지는 base 목록 대조로만 본다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 (UI task 판정): UI task 가 아니다. 제품 코드와 화면을 바꾸지 않고 인수 시험·골든만 쓴다.
- A2 (골든 추출 실행 길): 추출 스크립트는 `*.test.*` 이름을 쓰지 않아 루트 vitest 설정(CIC-0001·0002)에 잡히지 않는다. 같은 디렉토리의 전용 vitest 설정 파일로만 돈다. `extracted_by` 는 그 명령 글자 그대로다. 골든 커밋 worktree 에는 이 스크립트가 없으므로 스크립트·설정·support 파일을 그 worktree 에 옮겨 놓고 돌린다(커밋하지 않는다). 두 번 돌린 결과 파일을 글자로 견준다(V2).
- A3 (red-first 자리): 스텁 기본값(`context/TASK-0a.md` 2.2)이 red 자리다. 스텁이 던지는 함수는 없어서 TC 는 반환값을 기대값과 견주는 단언에서 실패한다.
- A4 (TASK-0a N.4 표 넷의 고침): TC-fortune-calendar-025·050·051 과 TC-seo-geo-aeo-010 은 HTML 을 이 에픽 전 골든과 글자로 견준다. 차이는 TASK-0a 가 단 `data-ux-key="ux.epic_20261115_2.*"` 속성뿐이라 견주기 직전에 그 속성만 지운다. 골든 파일은 다시 뽑지 않는다(뜻을 바꾸지 않는다). task 2절 「Key 목록 기대값에서 이 에픽 Key 를 빼고 견주게 고친다」 를 HTML 골든에 옮긴 꼴이다.
- A5 (파일 나눔): TASK-1 몫(001~007)과 TASK-2 몫(008~014) TC 를 한 파일에 섞지 않는다. 머리 단언은 그 TC 가 쓰는 상수만 TC 안에서 본다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 |
|---|---|---|
| `test/acceptance/epic-20261104/task5-match-share.test.tsx` | 수정 | TC-epic-20261104-029 기대값을 `tagShareUrl` 꼴로 |
| `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` | 수정 | TC-scripts-smoke-mjs-db-003 기대값에 `x-crossfate-smoke` |
| `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`·`golden-non-korean.test.tsx`, `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts` | 수정 | A4 |
| `integration_test/acceptance/epic-20261115-2/env.test.ts` | 신규 | V4 환경 시험 |
| `integration_test/acceptance/epic-20261115-2/*.test.ts` | 신규 | TC-001·006(TASK-1 몫), 008~014(TASK-2 몫) |
| `test/acceptance/epic-20261115-2/*.test.tsx` | 신규 | TC-002~005·007 |
| `test/acceptance/epic-20261115-2/__golden__/share-urls.before.json`, 추출 스크립트·설정·support | 신규 | 골든(V2) |
| `.planning/epics/epic-20261115-2/impl/TASK-0d.md` | 신규 | 이 문서 |

**손대지 말 것**: 제품 코드, `apps/web/test-support/**`, `.github/**`, `ultra.config.json`, 앞 에픽 골든 파일.

## 3. Commit 로드맵

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 앞 에픽 인수 TC 여섯 고침 | 2절 수정 파일 여섯 | 고친 029·003 이 assertion red, 넷은 통과 |
| 2 | 착지·연기 표지 TC 와 환경 시험 | `env.test.ts`, TC-008~011·014 파일 | V1(TASK-2 몫)·V4 |
| 3 | 보고 스크립트 TC | TC-012·013 파일 | V1 |
| 4 | 표지 함수·비공개 페이지 TC | TC-001·006 파일 | V1(006 green) |
| 5 | 공유 기준 주소 골든과 공유 화면 TC | 골든·추출 스크립트·TC-002~005·007 | V1·V2 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 |
|---|---|---|---|
| V1 | 2~5 | integration·widget | `corepack pnpm test test/acceptance/epic-20261115-2 integration_test/acceptance/epic-20261115-2` JSON 리포트로 TC 마다 결과·첫 실패 단언 |
| V2 | 5 | static | 골든 커밋 worktree 에서 추출 두 번, 글자 대조. 골든 글자 하나 바꿔 TC red 확인 뒤 되돌림 |
| V3 | 1 | widget·integration | epic root 와 이 브랜치의 `corepack pnpm test test/acceptance integration_test/acceptance` 실패 testcase 이름 대조 |
| V4 | 2 | static | `env.test.ts` 통과, Grep 세 가지 |
| V5 | 끝 | static | 게이트 래퍼 green, `git diff --name-only` 범위 |

## 5. 리스크·트레이드오프

- 골든 추출 대역과 TC 대역(`captureOutgoingShares`)이 서로 다른 코드라 같은 버튼에서 다른 링크를 모을 수 있다. 공유 대상은 클립보드 글·`navigator.share` 의 `url`·카카오 `requestUrl` 셋뿐이라 같은 규칙으로 쓴다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V3(고친 TC 둘) 충족 · `corepack pnpm test` 여섯 파일: TC-epic-20261104-029 「보낸 주소가 tagShareUrl 결과와 같음: expected 'https://crossfate.app/match/…' to be ''」, TC-scripts-smoke-mjs-db-003 「expected { …(2) } to deeply equal { 'x-crossfate-smoke': '1', …(2) }」 둘 다 assertion 실패. TC-fortune-calendar-025·050·051·TC-seo-geo-aeo-010 통과(TASK-0a N.4 에서 실패였다) | skip: 시험 파일만 고쳤다 | 스텁 위에서 red 가 곧 red-first 확인이다 | 테스트: 기존 TC 여섯의 기대값만 고침(새 testcase 없음) — `test/acceptance/epic-20261104/task5-match-share.test.tsx`(029)·`integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts`(003)·`test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(025)·`test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(050)·`integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(051)·`test/acceptance/seo-geo-aeo/golden-private.test.ts`(010) ← V3 |
| 2 | V1(TASK-2 몫 008~011·014)·V4 충족 · env 시험 4건 통과, TC-008(9건)·009(3)·010(2)·011(4)·014(9) 모두 assertion 실패. V4 Grep: `process\.env\.[A-Z_]+ *=` 0줄, `process\.env\.TZ` 0줄, `fetch\(` 는 `env.test.ts` 40행 한 곳(주소 `baseUrl` = 같은 시험 안 `http://127.0.0.1:<빈 포트>/sql`) | skip: 시험 파일만 새로 썼다 | 스텁이 red 자리다. TC 마다 원문 기대와 대조했다 | 테스트: `integration_test/acceptance/epic-20261115-2/env.test.ts`·`landing-record.test.ts`·`landing-classify.test.ts`·`smoke-landing.test.ts` ← V1·V4 |
| 3 | V1(012·013) 충족 · TC-012(2건)·013(3건) assertion 실패. 시험 서버는 파일 안 `127.0.0.1` 빈 포트, `runTrafficReport` 에 `env` 객체와 전역 `fetch` 참조만 넘긴다 | skip: 시험 파일만 | 스텁이 red 자리다 | 테스트: `integration_test/acceptance/epic-20261115-2/traffic-report.test.ts` ← V1 |
| 4 | V1(001·006) 충족 · TC-001 assertion 실패(「shareCampaignOf 열 곳: expected [ null, … ] to deeply equal [ 'result', … ]」), TC-006 통과(baseline green). 006 의 표지 판 경로를 일부러 틀리게 바꾸면 「/result/R 페이지 결과 종류: expected 'notFound' to be 'drawn'」 로 실패하고 되돌린 뒤 통과 | skip: 시험 파일만 | 006 은 일부러 틀린 기대로 red 확인 뒤 되돌림 | 테스트: `integration_test/acceptance/epic-20261115-2/share-tag.test.ts`·`private-pages-utm.test.ts` ← V1 |
| 5 | V1(002~005·007)·V2 충족 · TC-002~005 assertion 실패(표지 단언, 예: 「결과 공유 상자(navigator.share 있음) 「공유」 링크의 표지: expected {} to deeply equal { source: 'native', … }」), TC-007 통과. 골든은 `4ef657cb` detached worktree 에서 `extracted_by` 명령을 두 번 돌려 결과 파일이 글자까지 같았다. spot 여섯 항목 22개, `utm_` 0. 골든 `result`·「공유」·native 항목 `urls` 의 `MEFSY3SF` 를 `MEFSY3SG` 로 바꾸면 TC-002 의 골든 대조 단언(「「공유」 링크 base 가 골든 urls 와 글자까지 같다」)이 실패하고 되돌린 뒤 원래 파일과 같음을 확인했다 | skip: 시험 파일만 | 골든 글자 바꾸기로 red 확인 뒤 되돌림 | 테스트: `test/acceptance/epic-20261115-2/share-result-box.test.tsx`·`share-match-box.test.tsx`·`share-invite-box.test.tsx`·`share-group-box.test.tsx`·`share-tag-events.test.tsx` ← V1·V2 |
| 끝 | V1 전체: `corepack pnpm test test/acceptance/epic-20261115-2 integration_test/acceptance/epic-20261115-2` JSON 리포트 43건 중 통과 6(env 4·TC-006·007), 실패 37 모두 `AssertionError`, 수집 오류·skip·todo 0. V3: 아래 N.2. V5: 게이트 래퍼 `--base origin/epic/epic-20261115-2` GATE_VERIFY_RESULT=green checks=5 | - | - | - |
| 재개(2026-11-15, `red_first_missing`) | 검증이 PR head `ab1ec03` 을 `red_first_missing` 으로 막았다. 이 에픽 두 디렉토리와 고친 앞 에픽 파일 둘을 한 번에 돌린 JSON 리포트에서 TC-epic-20261104-029 가 assertion 이 아니라 `Error: STACK_TRACE_ERROR`(첫 `beforeEach` 의 `resetFixtureWorld`, `task5-match-share.test.tsx:64`)로 실패했다. vitest 기본 훅 한도 10초 시간 초과다. 같은 훅을 쓰는 042 는 통과해 멈춤이 아니라 첫 픽스처 모듈 싣기가 느린 것이다. 파일 단독 실행에서도 같았다. `vi.setConfig` 에 `hookTimeout: 60_000` 을 더해(이 에픽 공유 상자 시험 다섯과 같은 값) 다시 돌리니 029 가 「잠긴 궁합 복사 보낸 주소가 tagShareUrl 결과와 같음: expected 'https://crossfate.app/match/…' to be ''」 assertion 실패, 042 통과. 다른 authors TC 는 모두 `AssertionError` 였다 | skip: 시험 파일 한 줄 | 스텁 위 red 가 곧 red-first 확인이다 | 테스트: `test/acceptance/epic-20261104/task5-match-share.test.tsx`(029, 훅 한도만) ← V1·V3 |

## N. Notes

- 골든 커밋: `4ef657cbdebe8f708939f708b201a9f13733f846`(TASK-0a 대응표 N.2 첫 행).

### N.1 원문과 다르게 읽은 곳

- TC-005 「`invitePath('ko', G)`(`/group/<G>/join`)」: 괄호 안 경로와 달리 함수는 `/ko/group/<G>/join` 을 낸다. 단언은 함수 값으로 한다(골든도 같은 값이다).
- TC-005 그룹 화면(07)은 페이지 전체가 아니라 `GroupInviteLink` 를 그린다. 결과 화면 그룹 자리(05 created)는 `GroupArea` 를 그린 뒤 그룹 만들기를 눌러 만든다(앞 에픽 `group-create-area.test.tsx` 꼴).
- TC-006 의 `/group/G/join` 은 seo-geo-aeo `pageCall` 이 나머지 경로 페이지로 보내므로 `app/[locale]/group/[id]/join/page.tsx` 를 직접 부른다. 결과·궁합·초대는 seo-geo-aeo 픽스처(`r-seo`·`m-seo`·`i-seo`)이고 그룹은 시험 안 메모리 그룹이다. `/en/result/R` 은 영어를 켜 그려지는 데까지 본다.
- TC-013 「사람이 읽는 줄에 두 게시처 줄이 없다」: 게시처 줄의 글 모양을 원문이 정하지 않아 `news.hada.io`·`x.com`·`twitter.com`·`t.co`·단독 `x` 가 없고 `geeknews` 가 든 줄은 출처 나눔 줄뿐인지로 본다.
- 결과·초대 골든의 복사 버튼 이름은 앞 에픽 문구(「초대 링크 복사」)다. TC 는 골든 이름 집합과 견준다.
- TC-003 은 원문에 없는 「상자 안 버튼 이름 집합이 골든과 같다」 를 002·004·005 와 맞춰 함께 본다. 버튼 구성은 ADR 상 그대로라 올바른 구현은 통과한다.
- TC-014 1 의 `smokeBrowserContextOptions` 는 원문이 「내보내면」 이라 조건부지만 지금 판이 내보내고 TC-scripts-smoke-mjs-db-003 도 그 함수를 부르므로 늘 부른다.
- V5 의 diff 범위에는 이 구현 문서(`.planning/epics/epic-20261115-2/impl/TASK-0d.md`)가 더 든다. QA 워커 규칙이 이 한 경로를 이 task 소유로 둔다.
- 사전 리뷰 반영: TC-009 (3) 의 키 목록을 순서 없이 견주게 고쳤다(원문은 이름 일곱만 요구). TC-001 의 `map` 에 함수를 바로 넘기던 두 곳을 화살표로 감쌌다(둘째 인자 오작동 방지).

### N.2 V3 인수 시험 견주기(epic root `8c40dea2` 와 이 브랜치)

이 브랜치는 `corepack pnpm test test/acceptance integration_test/acceptance` 전체, epic root 는 아래 표의 파일만 detached worktree 에서 돌려 실패 testcase 이름으로 견줬다.

| TC-ID | epic root | 이 브랜치 | 까닭 |
|---|---|---|---|
| TC-epic-20261104-029 | 통과 | 실패(assertion) | 기대값을 `tagShareUrl` 꼴로 고침. TASK-1 이 green 으로 만든다 |
| TC-scripts-smoke-mjs-db-003 | 통과 | 실패(assertion) | 기대값에 `x-crossfate-smoke` 를 더함. TASK-2 가 green 으로 만든다 |
| TC-fortune-calendar-025·050·051, TC-seo-geo-aeo-010 | 실패 | 통과 | TASK-0a 가 단 Key 속성만 지우고 견줌(A4) |
| TC-epic-20261104-034, TC-result-expectation-gap-035, TC-scripts-smoke-mjs-db-005·006·007·008 | 실패 | 실패 | base 부터 red(TASK-0a N.4 와 같다). 이번에 고치지 않은 파일이다 |

이 에픽 TC 와 위 두 TC 밖의 새 실패는 0 이다.

### N.3 TC 마다 결과와 첫 실패 단언(V1, 마지막 실행)

| TC | 결과 | 첫 실패 단언 |
|---|---|---|
| 001 | assertion 실패 | shareCampaignOf 열 곳: expected [ null, … ] to deeply equal [ 'result', … ] |
| 002 | assertion 실패 | 결과 공유 상자 「공유」 링크의 표지: expected {} to deeply equal { source: 'native', … } |
| 003 | assertion 실패 | 잠긴 궁합 「카카오톡으로 보내기」 링크의 표지: expected {} to deeply equal { source: 'kakao', … } |
| 004 | assertion 실패 | 초대 링크 상자 「공유」 링크의 표지: expected {} to deeply equal { source: 'native', … } |
| 005 | assertion 실패 | 그룹 화면 초대 링크 상자 「공유」 링크의 표지: expected {} to deeply equal { source: 'native', … } |
| 006·007 | 통과(baseline green) | - |
| 008(9건) | assertion 실패 | (A) 기본 요청 쓰인 수: expected +0 to be 1 |
| 009(3건) | assertion 실패 | expected [] to have a length of 1 but got +0 |
| 010(2건) | assertion 실패 | thrower 호출 수: expected +0 to be 1 |
| 011(4건) | assertion 실패 | ?utm_medium=share + 구글 Referer: expected '' to be 'share' |
| 012(2건) | assertion 실패 | requests: expected +0 to be 1 |
| 013(3건) | assertion 실패 | 시험 서버 요청 수: expected [] to have a length of 1 but got +0 |
| 014(9건) | assertion 실패 | landingSkipHeaders: expected {} to deeply equal { 'x-crossfate-smoke': '1' } |
| env 4건 | 통과 | - |

`fetch(` 목록(V4): `integration_test/acceptance/epic-20261115-2/env.test.ts` 40행 한 곳, 주소는 같은 시험 안 시험 서버 주소 변수 `baseUrl`(127.0.0.1 빈 포트). 보고 스크립트 TC 는 전역 `fetch` 참조와 시험 서버 주소 `serverUrl` 을 담은 env 객체만 넘긴다.
