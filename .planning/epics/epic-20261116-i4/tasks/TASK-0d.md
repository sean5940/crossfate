<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-27
last-reviewed: 2026-11-27
status: todo
epic-key: epic-20261116-i4
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261116-i4-001, TC-epic-20261116-i4-002, TC-epic-20261116-i4-003, TC-epic-20261116-i4-004, TC-epic-20261116-i4-006, TC-epic-20261116-i4-007, TC-epic-20261116-i4-008, TC-epic-20261116-i4-009]
decided-by: [ADR-0053]
input-docs:
  - .planning/epics/epic-20261116-i4/brief.md
  - .planning/epics/epic-20261116-i4/context/TASK-0d.md
  - .planning/epics/epic-20261116-i4/context/TASK-0a.md
  - .planning/epics/epic-20261116-i4/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# TASK-0d: 테스트 계획의 자동 TC 여덟을 인수 테스트로 쓰고, B 실패 목록과 기대값 변경 목록 파일을 두며, TASK-0a 가 기준 파일을 바꿔 깨진 기존 인수 시험을 고친다

## 1. 목적

인수 시험 경로(`test/acceptance/`·`integration_test/acceptance/`)는 QA 소유다. lite 는 TASK-0a 가 인수 테스트를 쓰게 하지만 엔지니어 PR 이 이 경로를 고치면 `foreign_owned` 라서 이 QA task 가 쓴다. 테스트 계획이 integration 층을 TC 넷(001·004·007·009)에 배정해 테스트 실행 환경 확인 시험도 이 task 가 둔다(`plan-qa-05`). 자동 TC 여덟이 모두 이 task 의 `authors` 다. 스물을 넘지 않아 TASK-0p 로 나누지 않는다. TC-005 는 device_manual(`phase: post_deploy`)이라 시험 코드가 없다.

- 연결되는 brief 능력 (Capability): AC-epic-20261116-i4-001~004·006 의 인수 테스트와 AC-005 의 배포 전 짝(테스트 계획 2절, 사본 `context/TASK-0d.md` 2·3절). ADR-0053 2.5 의 B 실패 목록과 기대값 변경 목록.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 자동 TC 여덟이 시험 파일로 있다. TC-001·003·009 는 assertion 으로 red 다. `baseline: green` 인 TC-002·004·006·007·008 은 green 이다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): TC 원문·공통 규칙은 `context/TASK-0d.md` 2·3절이다. TC 하나에 파일 하나이고 테스트 이름 앞머리에 TC-ID 를 둔다.
  - 인수 테스트(새 파일, 이 에픽 디렉터리 `epic-20261116-i4`). 작성 순서는 테스트 계획 4절대로 baseline TC 먼저다.
    - `test/acceptance/epic-20261116-i4/regression.test.ts`(TC-002, node)
    - `integration_test/acceptance/epic-20261116-i4/acceptance-baseline.test.ts`(TC-004, node)
    - `test/acceptance/epic-20261116-i4/events.test.tsx`(TC-006, jsdom)
    - `test/acceptance/epic-20261116-i4/kept-sentences.test.ts`(TC-008, node)
    - `integration_test/acceptance/epic-20261116-i4/type-page-overlap.test.ts`(TC-001, node)
    - `test/acceptance/epic-20261116-i4/share-image-baseline.test.ts`(TC-003, node. TASK-0a 의 `test:share-image:linux` 가 이 경로를 돌린다)
    - `integration_test/acceptance/epic-20261116-i4/type-page-ux-key.test.ts`(TC-007, node)
    - `integration_test/acceptance/epic-20261116-i4/four-pages.test.ts`(TC-009, node)
  - 목록 파일(새 파일): `integration_test/acceptance/epic-20261116-i4/baseline-red.json` 은 TASK-0a 가 B 에서 뽑아 확인 기록 폴더에 남긴 같은 이름 파일을 같은 바이트로 옮긴다(원본은 읽기만 한다). `integration_test/acceptance/epic-20261116-i4/acceptance-diff.md` 는 표 머리(`| 시험 파일 | 시험 이름 | B 와 달라진 기대값 | 근거 AC |`)와 구분선으로 시작하고 아래 기존 시험 고치기의 행만 담는다.
  - 공통 도움(새 파일): 두 루트의 `epic-20261116-i4/support/`. 픽스처 결과 F, 표본 유형별 인원 셈, GA4 대역 머리 단언, `overlapGroups`, 다섯 절 찾기(절 제목 상수는 TASK-0a 확인 9), TC-007 의 `REG` 상수(값은 `context/TASK-0d.md` 3절 끝).
  - env 시험: `integration_test/acceptance/epic-20261116-i4/env.test.ts`(node)와 `test/acceptance/epic-20261116-i4/env.test.tsx`(jsdom). 이름 앞머리는 `env:` 다. vitest 가 두 루트를 CIC-0002 명령으로 줍는지, `vi.mock('server-only', () => ({}))` 가 서는지, `resultPageElement` 를 `sqliteD1()` 과 F 로 렌더할 수 있는지, 6절 심볼과 `installGtagProbe`·`checkoutPageElement`·`birthPageElement` 를 import 할 수 있는지 본다.
  - 기존 인수 시험 고치기(`context/TASK-0d.md` 4절 규칙): TASK-0a 가 기준 파일에서 공유 그림 해시 칸을 빼고 다섯 절 칸을 넣어 새로 red 가 된 시험만 고친다(예상: i2·i3 의 공유 그림 시험과 기준 파일 칸을 읽는 시험). 시작할 때 epic root 에서 인수 시험 전체를 돌려 `baseline-red.json` 밖 red 를 센다. 고친 시험마다 `acceptance-diff.md` 에 행 하나(근거 AC 는 `AC-epic-20261116-i4-002` 나 `AC-epic-20261116-i4-003`)를 쓴다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유). 기준 파일 둘과 덤프 스크립트(TASK-0a). Product 저장소의 모든 파일(TC-007 의 레지스트리 값은 시험 안 상수다). `baseline-red.json` 에 든 B red 고치기. 아직 글이 바뀌지 않은 유형 페이지 문장 시험의 기대값(TASK-2·3 에서 깨지면 시험 수정 task 가 고친다).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 시험과 골든, 앞 증분 결정성·32 유형 TC(epic-20261116 TC-001·005, e2-e3-54-23 TC-033·034·035), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 심볼·스텁·시험 도움·기준 파일 둘·`impl/baseline-red.json`·확인 기록).
- 외부 자원·결정: 테스트 계획 1·2·4·5절(사본 `context/TASK-0d.md`). TASK-0a 확인 기록 `impl/TASK-0a.md`(확인 9 절 제목, 확인 10·11 컴포넌트 자리와 인자 꼴, 확인 6 B red). 워커 머신의 docker(TC-003 은 컨테이너 래퍼로 돈다).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test test/acceptance/epic-20261116-i4 integration_test/acceptance/epic-20261116-i4` 에서 TC-epic-20261116-i4-001·009 가 각각 실패하고 실패 사유가 assertion(`AssertionError`·`expect`)이다. TC-002·004·006·007·008 은 통과한다(승인된 테스트 계획의 `baseline: green`). `corepack pnpm --filter @crossfate/web test:share-image:linux` 에서 TC-003 이 CI 이미지 일치 단언(ci.yml 에 컨테이너 줄이 아직 없다)으로 실패한다. import 오류·타입 오류·`TypeError`·`ENOENT` 로 실패하는 TC 가 0개다. env 시험(`env:` 앞머리)은 실패 0, 건너뜀 0, 통과 1 이상이다.
- [ ] V2: 실패한 TC 가 모두 같은 첫 단언에서 멈추지 않는다(`plan-qa-07`). 각 파일 머리 단언은 통과한다: TC-001 의 `TYPE_PAGE_SECTIONS`·`before` 모양·`overlapGroups` 거짓 통과 방지 셋, TC-003 의 기준 파일 칸 꼴, TC-009 의 네 유형 찾기와 경로 대조. 머리 단언이 다른 task 몫 값(새 문장, `followTypePageSentences` 결과, ci.yml 컨테이너 줄)을 견주지 않는다. PR 본문에 TC 별 첫 실패 단언을 한 줄씩 적는다.
- [ ] V3: baseline TC 가 거짓 통과하지 않는다. TC-002 머리 단언 (마)(한 칸씩 바꾼 사본 아홉 가지), TC-004 머리 단언(가짜 리포트·임시 저장소·없는 커밋), TC-006 의 GA4 대역 머리 단언(`result_section_view` 1건)이 그 파일에서 돈다. TC-002·006 이 나눌 수 있는·없는 대유형 픽스처를 실제로 견준다(갈래별로 견준 수를 PR 본문에 적는다). `cmp .planning/epics/epic-20261116-i4/impl/baseline-red.json integration_test/acceptance/epic-20261116-i4/baseline-red.json` 이 종료 0 이다.
- [ ] V4: 기존 인수 시험 고치기가 동작을 바꾸지 않는다. `corepack pnpm test test/acceptance integration_test/acceptance --exclude '**/epic-20261116-i4/**'` 의 실패 이름이 모두 `baseline-red.json` 의 `failures` 안에 있다(새로 red 인 시험 0개). `git diff --name-only epic/epic-20261116-i4 -- test/acceptance integration_test/acceptance` 에서 이 에픽 디렉터리를 뺀 파일 집합이 `acceptance-diff.md` 의 `시험 파일` 집합과 같다. 행마다 근거 AC 칸이 `AC-epic-20261116-i4-001`·`002`·`003` 가운데 하나다. 고칠 곳이 없으면 표 머리만 있다.
- [ ] V5: 바뀐 파일이 `test/acceptance/`·`integration_test/acceptance/` 아래뿐이다. `git diff --stat epic/epic-20261116-i4 -- apps packages .github .planning` 출력이 비어 있다. Product 저장소에 이 task 의 커밋이 없다. CIC-0001 다섯 명령이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`).

## N. Notes

- TC-007: 승인된 테스트 계획(S3 재개 판 2acec07)이 `baseline: green` 을 달았다(Q-epic-20261116-i4-01 답). B 에 `typePageUxKey` 가 있어(TASK-0a 확인 4) 작성 직후 green 이 맞다. 단언을 일부러 깨지게 바꾸지 않는다. 이 일로 다시 멈추지 않는다. 링크 줄과 머리 단언은 `context/TASK-0d.md` 2절 새 판을 따른다(TC-003 에 `arch === 'arm64'` 가 더해졌다).
- 이어받기: 지난 세션이 TC-007 밖 일곱 TC 와 목록 파일을 draft PR 로 커밋했다(아래 blocked 사유). 새 세션은 그 가지와 PR 을 이어 쓴다. TC-007 시험을 더하고(지난 세션이 써 두었으면 그대로 커밋한다), TC-003 머리 단언에 `arch === 'arm64'` 를 더하며, V1~V5 를 다시 돈 뒤 draft 를 푼다.
- TC-001·003·009 가 이 task 시점에 green 이면 시험을 고치지 말고 `BLOCK_REASON=spec_gap` 으로 멈춘다. TC-003 은 ci.yml 에 컨테이너 줄이 들어오기 전에는 red 여야 한다(TASK-1).
- 목록 행: ADR-0053 2.5 가 목록 파일을 QA 쓰기 범위 안에 두었다. 앞 증분 i3 TASK-0d 는 목록이 엔지니어 경로에 있어 두 번 멈췄다. 이 증분은 이 task 와 뒤의 시험 수정 task(QA)가 행을 쓴다.
- TC-004 의 하위 실행은 인수 시험 전체(이 에픽 디렉터리 제외)를 한 번 돈다. 앞 증분은 약 10분이었다. 그 파일 안에서 시간 제한을 정하고 job 명령은 바꾸지 않는다.
- TC-003 은 컨테이너 래퍼(`test:share-image:linux`)나 CIC-0002 컨테이너 안에서만 green 이 될 수 있다. 래퍼 밖에서는 「기준 환경 밖」 사유로 실패한다(테스트 계획 N절). 하네스 검증이 래퍼로 돌려면 Source `ultra.config.json` 의 `tc_runners` 에 `wrap` 이 있어야 한다(INDEX N절 사람 대기 2).
- B red 는 17건이다(TASK-0a 확인 6, i3 의 14건과 다르다). `baseline-red.json` 을 옮길 때 값을 고치지 않는다.
- 남은 위험: TC-001·007·009 는 유형 페이지 64장을 렌더하고 TC-002 는 604명 표본을 기준 시각 셋으로 두 번씩 계산한다. 한 세션(3600초)에 못 끝내면 baseline TC 와 목록 파일까지 커밋하고 이어받게 PR 에 적는다.

### blocked 사유 (2026-11-27)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-007 baseline green CR 필요 — TC-007 이 작성 때 green 인데 승인된 테스트 계획에 baseline: green 이 없다(TASK-0a 확인 4: typePageUxKey 가 B 에 이미 있음). 나머지 일곱 TC 와 목록 파일은 커밋해 draft PR https://github.com/sean5940/crossfate/pu · 세션 ce4b4db3-4e76-469d-b48d-dc6ca3dbae5d · 기록: ultra_run_one (2026-11-27)
