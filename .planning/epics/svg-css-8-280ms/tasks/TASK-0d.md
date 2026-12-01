<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-29
last-reviewed: 2026-11-29
status: done
epic-key: svg-css-8-280ms
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-svg-css-8-280ms-001, TC-svg-css-8-280ms-002, TC-svg-css-8-280ms-003, TC-svg-css-8-280ms-004, TC-svg-css-8-280ms-005, TC-svg-css-8-280ms-006, TC-svg-css-8-280ms-007, TC-svg-css-8-280ms-008, TC-svg-css-8-280ms-009, TC-svg-css-8-280ms-010]
decided-by: [ADR-0056]
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0d.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0a.md
  - .planning/epics/svg-css-8-280ms/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-svg-css-8-280ms-TASK-0d-452b8e4057e6
---

# TASK-0d: 안내 기준 파일을 B 에서 뽑고 테스트 계획의 자동 TC 열과 시험 실행 환경 확인을 인수 테스트로 쓴다

## 1. 목적

인수 시험 경로(`test/acceptance/`)는 이 저장소에서 QA 소유다. lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 엔지니어 PR 이 이 경로를 고치면 `foreign_owned` 라 이 QA task 가 쓴다(앞 에픽 ko-omikuji-2026-11 TASK-0d 선례). 테스트 계획이 integration 층(TC-010)을 배정해 시험 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`).

- 연결되는 brief 능력 (Capability): AC-svg-css-8-280ms-001~008 의 자동 TC(사본 `context/TASK-0d.md` 2·3절). 안내 기준 파일과 `disclaimer-baseline.ts`(ADR-0056 2.6·6절, 사본 `context/TASK-0a.md` 3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TC-001~006·009 는 assertion 으로 red 다. `baseline: green` 인 TC-007·008·010 은 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 모두 `test/acceptance/svg-css-8-280ms/` 아래다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다. 파일 이름과 작성 규칙은 `context/TASK-0d.md` 5절이다.
  - 시험 도움 `disclaimer-baseline.ts`(반환 꼴은 `context/TASK-0d.md` 5절)와 기준 파일 `disclaimer-baseline.json`(B 에서 한 번 뽑는다).
  - TC-001~009(jsdom), TC-010(node).
  - env 시험 `env.test.ts`(node)·`env.test.tsx`(jsdom), 이름 앞머리 `env:`. jsdom 에 `Element.prototype.animate`·`DeviceMotionEvent` 가 없다는 것, 시험 도움 셋을 import 할 수 있다는 것, `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 할 수 있다는 것을 본다.
  - 이 에픽 전용 도우미는 `test/acceptance/svg-css-8-280ms/support/` 에 둔다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유, TASK-0a·TASK-1). TC-011(device_manual, 사람 서명). 앞 증분 인수 시험 고치기(TASK-2). Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험 전부와 그 지원 파일(import 로만 쓴다), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 스텁 심볼, 시험 도움 셋, 확인 기록 `impl/TASK-0a.md`).
- 외부 자원·결정: 테스트 계획 1~5절(사본 `context/TASK-0d.md`). TASK-0a 확인 2(표본 꼴)·7(브라우저 실행기 없음).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/svg-css-8-280ms` 에서 TC-svg-css-8-280ms-001·002·003·004·005·006·009 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-007·008·010 은 통과한다(승인된 테스트 계획의 `baseline: green`). import 오류·타입 오류·`TypeError`·`ENOENT` 로 서는 TC 가 0개다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 TC 의 머리 단언(독립 상수, `stubAnimate`·`rotationDeg` 성질, 기준 파일 꼴)은 통과한다. 머리 단언이 다른 task 몫 값(`data-paper`, 겹 Key, `page_view`, 새 `STAGE_MOTION` 값)을 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: 기준 파일이 B 에서 뽑혔고 지금 판과 같다. `disclaimer-baseline.json` 의 `sourceCommit` 이 `git merge-base epic/svg-css-8-280ms origin/main` 의 40자 sha 와 같다. 이 task 브랜치에서 `dumpOmikujiDisclaimerBaseline()` 결과가 기준 파일의 `drawScreen`·`resultScreen` 과 깊게 같다. 그 결과를 PR 본문에 적는다.
- [ ] V4: 앞 에픽 인수 시험을 건드리지 않았다. `git diff --name-only epic/svg-css-8-280ms` 가 `test/acceptance/svg-css-8-280ms/`·`.planning/epics/svg-css-8-280ms/impl/` 아래만 낸다. `impl/TASK-0d.md` 「앞 증분 기준선」 에 이 task 를 시작할 때 epic root 에서 `corepack pnpm test test/acceptance/epic-20261119 test/acceptance/epic-20261119-i2 test/acceptance/epic-20261119-i3` 로 얻은 실패 이름 목록(없으면 「없음」)이 있다.
- [ ] V5: CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령 `corepack pnpm test --exclude '**/acceptance/**'` 가 이 디렉터리의 red 인수 시험을 필수 체크에서 뺀다.

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 「실은 값」(TC-007·009)은 `context/TASK-0d.md` 5절 해석을 따른다. 공통 전송이 덧붙이는 문맥 키 때문에 글자 그대로는 어떤 구현에서도 실패한다. 해석과 근거(테스트 계획 TC-007 전제, `apps/web/lib/analytics/client.ts:46-60`)를 파일 머리 주석과 「판정 요약」 에 적고 진행한다.
- TC-007 은 S3 재개(Q-svg-css-8-280ms-01)로 승인된 테스트 계획에서 `baseline: green` 이 됐다. 이 task 시점에 green 이 맞다. 관측 단언을 비틀지 않는다.
- 이어받기: 첫 워커가 남긴 draft PR #932 브랜치를 이어서 마친다. 그 PR 의 두 번째 질문(TC-004 에 브라우저 실측을 더할지)은 기본 갈래로 닫는다. TC-004 는 jsdom 판정 하나로 두고 실측을 더하지 않는다(`context/TASK-0d.md` 5절, 근거 ADR-0056 7절 CIC-0002 명령과 테스트 계획 4절). 「판정 요약」 에 적고 멈추지 않는다.
- jsdom 시험이 `@/test-support/omikuji` 를 부르면 파일마다 `vi.mock("@/lib/__tests__/sqliteD1", …)` 를 둔다(`impl/TASK-0a.md` 「남은 위험」). 없으면 import 오류로 서서 V1 에 걸린다.
- TC-001 은 테스트 계획 새 판의 미끼 소수 표본(`WEAK`·`STRONG`·`BAIT_TEXT`)과 관측 (5) 를 따른다(`context/TASK-0d.md` 3절).
- TC-001~006·009 가운데 이 task 시점에 green 인 것이 있으면 단언을 다시 읽어 독립 상수로 견주는지 본다. 그래도 green 이면 시험을 비틀지 않는다. TC 이름과 까닭을 「판정 요약」 에 적고 `needs_human` 으로 끝낸다. 검증은 S3 승인본의 `baseline: green` 칸만 읽어 이 task 안에서 풀 길이 없다.
- TC-008·010 이 red 면 시험을 비틀지 않는다. TC-008 은 기준 파일 덤프와 렌더가 같은 판에서 같은지 먼저 다시 본다. TC-010 이 red 면 실패 이름을 「판정 요약」 에 적고 진행한다. 앞 증분 시험의 red 는 이 증분 범위 밖이다.
- TC-010 은 자식 vitest 를 띄워 300초까지 걸린다. 제한 시간 330000ms 를 그 TC 에만 준다.
- 남은 위험: 기준 파일 B 덤프와 TC 열을 한 세션(3600초)에 못 끝낼 수 있다. 기준 파일·env 시험·baseline TC 부터 커밋하고 이어받게 PR 에 적는다.

### blocked 사유 (2026-11-29)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-007 이 작성 시점에 green 이고 테스트 계획에 baseline: green 표지가 없어 red-first 미리보기가 막힘(draft PR https://github.com/sean5940/crossfate/pull/932, TC-004 브라우저 실측 추가 여부도 사람 판단) · 세션 5064fad9-8357-4252-a738-bb55672705f4 · 기록: ultra_run_one (2026-11-29)

### blocked 사유 (2026-11-29)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #932 · head e2965a2 · tests: {"counts": {"TC-svg-css-8-280ms-001": 1, "TC-svg-css-8-280ms-002": 1, "TC-svg-css-8-280ms-003": 1, "TC-svg-css-8-280ms-004": 1, "TC-svg-css-8-280ms-005": 1, "TC-svg-css-8-280ms-006": 1, "TC-svg-css-8-280ms-007": 1, "TC-svg-css-8-280ms-008": 1, "TC-svg-css-8-280ms-009": 1, "TC-svg-css-8-280ms-010": 1}, "exclude_failed": ["번역 파일 ar 는 기준본과 키·자리 표시·태그가 같고 한글이 남지 않는다", "번역 파일 en 는 기준본과 키·자리 표시·태그가 같고 한… · 검증: sdlc_task_verify (2026-11-29)

### blocked 사유 (2026-11-29)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 멈춘 이유: red_first_missing 의 원인은 main 부터 빠진 `apps/web/i18n/<8개 언어>/home-omikuji-entry.json`·영어 키 9건뿐이다. 엔지니어 소유 경로라 QA task 범위 밖이다(TC 열 개 판정은 기대대로, draft PR #932). · 세션 553fb11c-8b67-4ff1-9fd7-c16f96047dea · 기록: ultra_run_one (2026-11-29)
