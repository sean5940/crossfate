<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-02
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-10
deps: [TASK-0m]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-result-expectation-gap-029]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
related:
  - .planning/epics/result-expectation-gap/tasks/TASK-7.md
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-10-c99ba624b27f
---

# TASK-10: global-launch 의 공통 영어 판이 epic root 에 든 뒤 TC-result-expectation-gap-029 를 ko·en 둘 다 통과 조건으로 다시 쓴다

## 1. 목적

- 연결되는 brief 능력 (Capability): 2026-11-02 S3 재진입 판 테스트 계획의 TC-result-expectation-gap-029(`context/TASK-0b.md` 2절 사본)와 ADR-0020 2절 「작업 대기」(`context/TASK-0a.md` 2.5). AC-result-expectation-gap-025 의 인수 테스트다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 처리방침 항목 task(TASK-7)가 한국어 판과 공통 영어 판 `GLOBAL.en` 두 쪽에서 반응 기록 항목을 그리는지를 TC 하나로 판정할 수 있다. 영어 판을 빼고 한국어 판만으로 통과하는 길이 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - TC-result-expectation-gap-029 가 든 테스트 파일 하나(`integration_test/acceptance/result-expectation-gap/` 아래, TASK-0b 가 둔 자리). 머리 `// @vitest-environment node` 는 그대로다.
  - 재진입 판 TC 글대로 고친다. 전제: `ko` 는 TASK-0a 대응표의 개인정보처리방침 판(`KR.ko` 와 다른 `<국가>.ko`)마다 기존 판 고르기 시험이 나라를 주는 방식으로, `en` 은 `GLOBAL.en` 판으로 돈다. `en` 이 켜진 문맥은 이 테스트 파일 안에서 `isGlobalLaunchEnabled` 를 `vi.mock` 해 true 를 내게 하고 파일 끝에서 되돌린다(global-launch 시험이 스위치를 주는 방식, ADR-0015 7절). CI job 환경 값(`GLOBAL_LAUNCH`·`ENABLED_LOCALES`)에 기대지 않는다.
  - 관측: `ko`·`en` 판마다 `04.reaction_privacy_item` 정확히 하나, 「이전 판」 접힘 밖, 네 Key 텍스트가 그 로캘 `REACTION_PRIVACY_MESSAGES` 값과 같음(조항 번호 머리 뒤), `en` 항목 텍스트가 `REACTION_PRIVACY_MESSAGES.ko` 와 다름, JSON 과 상수가 같고 `ko`·`en` 두 키가 네 칸, 대조 페이지(이용약관·환불 정책)에 `04.*` Key 0개.
  - TC 는 지금처럼 `it` 하나로 둔다. 판과 로캘은 그 안에서 돈다. 진입 웨이브에서 얼린 TC 별 테스트 수(TC-029 는 1)를 바꾸지 않는다.
  - `en` 판 렌더가 `notFound()` 로 끝나면 assertion 이 아니다. 모듈 대체를 건 뒤 `en` 렌더가 페이지를 내는지 먼저 단언해 실패가 assertion 으로 나게 한다.
- 명시적 제외 (non-goals): `apps/web/**`·`packages/**`·CI·`vitest.config.ts`·공유 설정 파일, 다른 TC, 지원 모듈(`support/**`, TASK-0d 소유. 모자라면 PR 본문에 적는다). 처리방침 항목 구현(TASK-7). `en` 경우를 `skip`·`todo` 로 두거나 `ko` 만 먼저 쓰기.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): global-launch 약관 시험(영어가 꺼진 지금 운영 동작, `en` 약관 404)의 기대값. `isGlobalLaunchEnabled` 대체는 이 파일 안에서만 건다. 이 에픽의 다른 인수 TC 와 앞 에픽 인수 TC 의 결과.

## 3. 의존성

- 선행 task: TASK-0m
- 외부 자원·결정: global-launch 의 공통 영어 판 약관 코드(ADR-0014 `GLOBAL.en` 판 고르기, `apps/web/i18n/legal/GLOBAL.en.json`, `isGlobalLaunchEnabled`)가 main 에 머지되고 epic root `epic/result-expectation-gap` 가 그 커밋을 담아야 시작한다(ADR-0020 2절 「작업 대기」, 테스트 계획 TC-029 「작성 시점」). 2026-11-02 계획 시점에는 epic root 에 없다(`context/TASK-0a.md` 3절 마지막 행). 없으면 이 task 를 시작하지 않고 그 사실을 적어 멈춘다. epic root 에 main 을 들이는 머지는 사람이 한다.

## 4. 검증 기준

- [ ] V1 [static] 착수 조건: 이 PR base 의 epic root 에 `apps/web/i18n/legal/GLOBAL.en.json` 이 있고, global-launch 의 그 파일을 더한 main 커밋을 `git merge-base --is-ancestor <그 커밋> origin/epic/result-expectation-gap` 가 참으로 낸다. 그 커밋 sha 를 PR 본문에 적는다. `git diff --name-only origin/epic/result-expectation-gap...HEAD` 가 TC-029 가 든 테스트 파일 하나와 이 task 의 구현 문서 `.planning/epics/result-expectation-gap/impl/TASK-10.md` 밖의 경로를 담지 않고, 세션이 Product 저장소에 쓴 파일이 0개다.
- [ ] V2 [integration] red-first: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-029 가 실행 1·skip 0 이고 실패 사유가 assertion 실패(`AssertionError`·`expect` 불일치, 항목 없음)다. `NEXT_NOT_FOUND`·`ENOENT`·모듈 import 오류로 끝나면 assertion 실패가 아니다. 실패 메시지에 `ko` 와 `en` 판이 모두 나온다(한쪽 판만 돌고 끝나지 않는다). 이 에픽의 다른 TC 와 앞 에픽 인수 TC 의 결과는 base 와 같다. vitest 요약과 판·로캘별 결과 표가 PR 본문에 있다.
- [ ] V3 [static]: 그 테스트 파일에서 `rg -n "TC-result-expectation-gap-029"` 가 `it`/`test` 이름 앞머리 한 곳을 낸다. `rg -n "isGlobalLaunchEnabled"` 가 `vi.mock` 과 되돌리는 줄(`vi.doUnmock`·`vi.resetModules` 등)을 함께 낸다. `rg -n "\.skip|\.todo|\.only|GLOBAL_LAUNCH|ENABLED_LOCALES"` 결과가 0줄이다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이고(CIC-0001 명령), 두 번째 명령의 실행 파일 목록(`--reporter=verbose`)에 `acceptance` 가 든 경로가 0개다.

## N. Notes

- 이 task 는 TASK-0b 가 쓴 TC-029 첫 판(영어 판이 404 라 red, TASK-7 의 두 번째 막힘)을 재진입 판 테스트 계획 글로 바꾸는 일이다. TASK-0b 는 done 이고 다시 열지 않는다. TC 작성은 QA 소유 경로라 처리방침 항목 task(TASK-7, 엔지니어)와 나눴다. TASK-7 은 이 task 뒤에 그 TC 로 검증한다.
- 승인된 테스트 계획에 `baseline: green` 이 없다. 이 PR 에서 TC-029 가 green 이면(처리방침 항목이 먼저 epic root 에 들어간 경우) task 글로 풀지 않고 PR 본문에 적어 멈춘다(`plan-qa-04`).
- PR #278(TASK-7 draft)은 이 task 의 브랜치가 아니다. 그 브랜치의 TC 파일 변경을 가져오지 않는다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: global-launch의 공통 영어 판 약관 파일(GLOBAL.en.json, main 커밋 a08363c)이 epic root origin/epic/result-expectation-gap(0b55509)에 아직 없음. task 명세가 epic root에 main을 들이는 머지를 사람에게 맡겨 둠 · 세션 0806c3a7-2ca1-467c-9092-215129a544b0 · 기록: ultra_run_one (2026-11-02)
