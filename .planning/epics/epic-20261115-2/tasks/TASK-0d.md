<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-15
last-reviewed: 2026-11-15
status: done
epic-key: epic-20261115-2
task-id: TASK-0d
deps: [TASK-0a]
kind: scaffold
owner_function: qa
risk: medium
authors: [TC-epic-20261115-2-001, TC-epic-20261115-2-002, TC-epic-20261115-2-003, TC-epic-20261115-2-004, TC-epic-20261115-2-005, TC-epic-20261115-2-006, TC-epic-20261115-2-007, TC-epic-20261115-2-008, TC-epic-20261115-2-009, TC-epic-20261115-2-010, TC-epic-20261115-2-011, TC-epic-20261115-2-012, TC-epic-20261115-2-013, TC-epic-20261115-2-014, TC-epic-20261104-029, TC-scripts-smoke-mjs-db-003]
input-docs:
  - .planning/epics/epic-20261115-2/brief.md
  - .planning/epics/epic-20261115-2/context/TASK-0d.md
  - .planning/epics/epic-20261115-2/context/TASK-1.md
  - .planning/epics/epic-20261115-2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261115-2-TASK-0d-80b2a8ee451f
---

# TASK-0d: 인수 테스트 TC 열넷과 공유 기준 주소 골든을 쓰고 앞 에픽 인수 TC 둘의 기대값을 표지 꼴로 고치며 시험 실행 환경을 환경 시험으로 확인한다

## 1. 목적

- 연결되는 brief 능력 (Capability): 테스트 계획 2절 TC 열넷(AC-epic-20261115-2-001~008)과 5절 회귀 보존. 테스트 계획이 integration 층을 배정해 시험 실행 환경(Node 시험 서버, vitest 환경 머리, `server-only` 대체)을 이 task 가 맡는다. lite 에픽이지만 인수 테스트 경로가 QA 소유라 TASK-0a 대신 이 task 가 인수 테스트를 쓴다(INDEX N절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 구현 task 둘이 자기 TC 를 green 으로 만들면 끝난다는 기준이 epic root 에 있다. 골든이 「배포 전 main 이 같은 자리에서 내보낸 주소」(AC-epic-20261115-2-001)를 박제한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `integration_test/acceptance/epic-20261115-2/`: TC-001·006·008~014 와 환경 시험 `env.test.ts`. TASK-1 몫(001·006)과 TASK-2 몫(008~014) TC 를 같은 파일에 두지 않는다.
  - `test/acceptance/epic-20261115-2/`: TC-002·003·004·005·007, 골든 `__golden__/share-urls.before.json` 과 그것을 뽑는 스크립트(같은 디렉토리).
  - `test/acceptance/epic-20261104/task5-match-share.test.tsx` TC-epic-20261104-029: 140행 복사 주소 단언(`expectPlainMatchUrl`)을 `tagShareUrl(url, 'copy')` 와 글자까지 같다는 단언으로 바꾸고 카카오 인자도 `tagShareUrl(url, 'kakao')` 를 담는지 본다. 실패 표시·`share_native` 수·두 문맥 본문 같음 단언은 그대로다.
  - `integration_test/acceptance/scripts-smoke-mjs-db/smoke-run.test.ts` TC-scripts-smoke-mjs-db-003: 44·46행 기대값에 `'x-crossfate-smoke': '1'` 을 더한다(토큰 null 인 46행은 `{ 'x-crossfate-smoke': '1' }`). 다른 단언은 그대로다.
  - TASK-0a V4 표에 든 앞 에픽 인수 TC(새 Key 로 red 가 된 것): Key 목록 기대값에서 이 에픽 Key(`ux.epic_20261115_2.*`)를 빼고 견주게 고친다. 뜻은 바꾸지 않는다. 고친 TC-ID 를 PR 본문에 적는다.
- 명시적 제외 (non-goals): 제품 코드와 `apps/web/test-support/**`(TASK-0a 가 지었다. 고칠 일이 있으면 PR 본문에 적고 멈춘다). 스텁 몸체 채우기. CI workflow.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 인수 TC 가운데 위 셋 밖의 것(epic root 와 같은 결과), CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0a(6절 스텁·시험 도움 모듈·Key 를 import 하고 찾아야 TC 가 컴파일되고 돈다. 골든 커밋 sha 와 앞 에픽 red 목록은 TASK-0a 대응표에서 읽는다)
- 외부 자원·결정: 골든을 뽑을 커밋에 앞 에픽 렌더 진입점·픽스처가 없어 뽑을 수 없는 자리가 있으면 그 `spot` 을 PR 본문 첫머리에 적어 사람에게 알리고 그 자리 TC 의 골든 대조만 빼지 않는다(멈춘다, `spec_gap`).

## 4. 검증 기준

- [ ] V1 [integration·widget]: `corepack pnpm test test/acceptance/epic-20261115-2 integration_test/acceptance/epic-20261115-2` 에서 TC-epic-20261115-2-001~005·008~014 가 모두 assertion 실패(컴파일·import 오류·시간 초과 아님)이고 TC-006·007(`baseline: green`)이 통과하며 `env:` 시험이 모두 통과한다. TC 마다 결과와 첫 실패 단언 한 줄을 적은 표가 PR 본문에 있다. 테스트 이름이 TC-ID 로 시작한다.
- [ ] V2 [static]: `test/acceptance/epic-20261115-2/__golden__/share-urls.before.json` 의 `source_commit` 이 TASK-0a 대응표의 갈라진 main 커밋 sha 이고 `extracted_by` 명령을 그 커밋 worktree 에서 두 번 돌린 결과가 글자까지 같다(재현성, plan-qa-09). 항목에 `spot` 여섯(`result`·`match_locked`·`match_unlocked`·`invite_owner`·`group_page`·`group_result_area`)이 모두 있고 어느 `urls` 에도 `utm_` 이 없다. 골든 한 항목의 `urls` 글자 하나를 바꾸면 그 자리 TC 의 골든 대조 단언이 실패함을 확인한 기록(되돌린 뒤)이 PR 본문에 있다.
- [ ] V3 [widget·integration]: `corepack pnpm test test/acceptance/epic-20261104 integration_test/acceptance/scripts-smoke-mjs-db` 에서 고친 TC-epic-20261104-029 와 TC-scripts-smoke-mjs-db-003 이 assertion 실패이고, 같은 두 디렉토리의 다른 TC 결과가 epic root 와 같다. TASK-0a V4 표에 든 TC 는 고친 뒤 통과한다(`corepack pnpm test test/acceptance integration_test/acceptance` 결과를 epic root 와 견준 표에서 새 실패가 이 에픽 TC 와 위 두 TC 뿐이다).
- [ ] V4 [static]: `env.test.ts` 가 `// @vitest-environment node` 에서 `node:http` 서버를 `127.0.0.1` 빈 포트에 띄워 전역 `fetch` 의 `POST` 본문·`Authorization` 을 기록하고, `vi.mock('server-only', () => ({}))` 아래 `@/server/landing/landing-fetch` 와 `scripts/smoke-lib.mjs` 를 import 할 수 있음을 확인하며 통과한다. Grep `process\.env\.[A-Z_]+ *=` 와 `process\.env\.TZ` 를 `integration_test/acceptance/epic-20261115-2`·`test/acceptance/epic-20261115-2` 에 돌린 결과가 각각 0 줄이다. 같은 두 디렉토리에서 Grep `fetch\(` 로 찾은 호출마다 주소가 테스트 파일 안 시험 서버 주소 변수라는 목록이 PR 본문에 있다.
- [ ] V5 [static]: CIC-0001 명령 다섯이 모두 종료 코드 0 이다(인수 테스트는 `--exclude '**/acceptance/**'` 로 빠진다). `git diff --name-only origin/epic/epic-20261115-2...HEAD` 가 `integration_test/acceptance/**`·`test/acceptance/**` 밖 경로를 담지 않는다.

## N. Notes

- 테스트 계획은 골든을 「TASK-0b」 가 뽑는다고 적었다. 이 에픽은 lite 라 TASK-0b 가 없고 인수 테스트를 쓰는 QA task 가 이 task 라서 이 task 가 뽑는다(INDEX N절).
- TC 원문은 `context/TASK-1.md` 5절(001~007)과 `context/TASK-2.md` 6절(008~014)이다. TC 문장이나 오라클을 task 글로 바꾸지 않는다. 문장대로 쓸 수 없으면 `spec_gap` 으로 멈춘다.
- 카카오: Source 의 궁합 보내기 상자는 `Kakao.Share.sendScrap({ requestUrl })` 를 부른다. TC-003 의 「카드·버튼의 모든 링크」 는 `captureOutgoingShares` 가 모은 `urls` 로 읽는다(`sendScrap` 이면 `requestUrl` 하나).
- 남은 위험: TC-014 3의 소스 글 검사는 `scripts/smoke.mjs` 하나만 본다. 연기 테스트가 다른 파일에서 문맥을 만들게 바뀌면 이 검사가 그것을 보지 못한다.

### blocked 사유 (2026-11-15)

멈춘 이유: 인수 테스트가 assertion 실패로만 red 가 아니거나 테스트가 없는 TC 가 있거나 --exclude-tags acceptance 실행이 green 이 아니다 (`red_first_missing`)
재개 조건: 인수 테스트를 assertion 실패로 red 가 되게 고치고 나머지 테스트를 green 으로 맞춘 뒤 todo 로 되돌린다
근거: PR #593 · head ab1ec03 · tests: {"counts": {"TC-epic-20261104-029": 1, "TC-epic-20261115-2-001": 1, "TC-epic-20261115-2-002": 1, "TC-epic-20261115-2-003": 1, "TC-epic-20261115-2-004": 1, "TC-epic-20261115-2-005": 1, "TC-epic-20261115-2-006": 1, "TC-epic-20261115-2-007": 1, "TC-epic-20261115-2-008": 9, "TC-epic-20261115-2-009": 3, "TC-epic-20261115-2-010": 2, "TC-epic-20261115-2-011": 4, "TC-epic-20261115-2-012": 2, "TC-epic-2026… · 검증: sdlc_task_verify (2026-11-15)
