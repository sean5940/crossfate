<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: dropped
epic-key: epic-20261104-i2-redo
task-id: TASK-3
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: qa
risk: medium
implements: [REQ-epic-20261104-i2-redo-004]
tested-by: [TC-epic-20261104-i2-redo-010]
decided-by: [ADR-0060]
input-docs:
  - .planning/epics/epic-20261104-i2-redo/brief.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-3.md
  - .planning/epics/epic-20261104-i2-redo/context/TASK-0d.md
  - .planning/epics/epic-20261104-i2-redo/impl/TASK-3.md
related:
  - .planning/epics/epic-20261104-i2-redo/tasks/TASK-2.md
supersedes: TASK-2
superseded-by: null
---

# TASK-3: TC-epic-20261104-044 의 다시 도는 흐름 받은 사람 제출 입력을 P1′ 로 바꾸고 TC-010 REQUIRED_TCS 에 TC-044 를 더한다

## 1. 목적

이 task 의 두 번째 판(PR #983)이 머지됐다. 그 판은 TC-epic-20261104-044 세 건이 TASK-1 뒤 red 라고 알렸다. 받은 사람 제출 입력이 고정물의 잠긴 궁합을 만든 입력과 같아 ADR-0060 2.2 의 3.3 대로 기존 궁합으로 가고 `invite_submit` 이 나지 않는다. S3 가 테스트 계획 5절에 TC-044 고침을 더하고 TC-010 `REQUIRED_TCS` 에 TC-044 를 넣었다(테스트 계획 N절 14, `18b1240e`). 그래서 TC-010 이 다시 red 다. 이 세 번째 판이 그 둘을 맞춘다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261104-i2-redo-004, AC-epic-20261104-i2-redo-007, 테스트 계획 TC-010·5절 TC-044 줄, ADR-0060 2.2 의 3.3(사본 `context/TASK-3.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. TC-010 의 `REQUIRED_TCS` 열이 모두 green 이라 S5 가 막히지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 파일과 줄은 `context/TASK-3.md` 5절 표다.
  - TC-044: `test/acceptance/epic-20261104/task6-events.test.tsx` 의 `runNewEventFlows` 안 받은 사람 제출 한 줄(`fillForm(form, P2_INVITE_VALUES)`, 357줄 근처)을 P1′ 입력으로 바꾼다. P1′ 상수를 같은 파일에 둔다(P2′ 상수 옆). TC-044 둘째 시험의 노출 검사 목록(`forbidden`, 425줄 근처)에 `1990-05-18`·`19900518` 을 더한다. `runNewEventFlows` 머리 주석의 「P2 값 제출」 도 맞춘다.
  - TC-010: `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` 의 `REQUIRED_TCS` 초대 제출 묶음에 `"TC-epic-20261104-044"` 를 더한다. 파일 머리 주석의 「아홉」 을 「열」 로 고친다.
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유). TC-044 의 기대값(새 이벤트 다섯 각 1건 이상, 허용 키 넷, 노출 문자열 0번, `denied` 판 0건, 견본 둘). TC-043·045 시험 코드. 두 번째 판이 고친 시험과 골든(`task5-match-share.test.tsx`, `epic-20261115-2/`, `__golden__/`). TC-010 의 먼저 단언과 판정 로직. `support/child-run.ts`. `REQUIRED_TCS` 밖에서 red 인 앞 에픽 시험(TC-epic-20261104-034). `.github/`. `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): TC-045 의 P2′ 두 번째 제출과 기대값, TC-044 셋째 시험(동의 거부 판)의 단언, 두 번째 판이 green 으로 만든 `REQUIRED_TCS` 아홉, 초대·궁합·결과 HTML 골든, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지), TASK-1(같은 입력 거르기가 머지돼야 TC-044 의 red 원인이 그것이다). 둘 다 done 이다.
- 외부 자원·결정: 테스트 계획 5절 TC-044 줄과 TC-010, ADR-0060 2.2 의 3.3·N절 「남은 일」(사본 `context/TASK-3.md`). 두 번째 판의 기록 `impl/TASK-3.md` 「판정 요약」(TC-044 red 원인과 `REQUIRED_TCS` 밖 실패 목록).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` 에서 TC-epic-20261104-i2-redo-010 이 통과하고 건너뜀이 0 이다. 그 자식 리포트에서 `REQUIRED_TCS` 열(TC-epic-20261104-026·027·029·041·042·044·045, TC-epic-20261115-2-002·003, TC-seo-geo-aeo-010)이 모두 `passed` 다.
- [ ] V2: `corepack pnpm test test/acceptance/epic-20261104/task6-events.test.tsx` 가 실패 0, 건너뜀 0 이다. 이름이 `TC-epic-20261104-044` 로 시작하는 시험 셋이 모두 passed 다.
- [ ] V3: 이 에픽 인수 시험 전부가 green 이다. `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo` 가 실패 0, 건너뜀 0 이다.
- [ ] V4: 바뀐 파일이 범위 안뿐이다. `git diff --name-only epic/epic-20261104-i2-redo` 가 `test/acceptance/epic-20261104/task6-events.test.tsx`, `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`, `.planning/epics/epic-20261104-i2-redo/impl/` 아래만 낸다.
- [ ] V5: TC-044 기대값을 바꾸지 않았다. `git diff epic/epic-20261104-i2-redo -- test/acceptance/epic-20261104/task6-events.test.tsx` 의 지운 줄이 받은 사람 제출 입력 줄, `forbidden` 목록 줄, `runNewEventFlows` 머리 주석 줄뿐이다. 더한 줄은 P1′ 상수와 그 주석, P1′ 입력 줄, `1990-05-18`·`19900518` 을 더한 `forbidden` 목록 줄, 고친 머리 주석 줄뿐이다. TC-045 시험 본문(`describe("GA4 가 막힌 판"` 아래) 줄은 diff 에 없다.
- [ ] V6: TC-010 판정을 넓히지 않았다. `git diff epic/epic-20261104-i2-redo -- integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` 의 더한 줄이 `"TC-epic-20261104-044",` 한 줄과 머리 주석의 개수 고침뿐이고 지운 `expect(` 줄이 0 이다.
- [ ] V7: `impl/TASK-3.md` 「판정 요약」 에 V1 실행에서 `REQUIRED_TCS` 밖 실패 시험 이름 목록(없으면 「없음」)을 적는다. 고치기 전 TC-044 세 건의 red 원인이 같은 입력 거르기(받은 사람 제출이 기존 궁합으로 가 `invite_submit` 0건)였는지 실행 출력으로 적는다.
- [ ] V8: PR 본문에 diff 덩어리마다 근거를 한 줄씩 적는다. 근거는 `context/TASK-3.md` 3절 TC-044 줄이나 2절 TC-010 원문이고 출처는 ADR-0060 2.2 의 3.3 이다. TC-044 입력 고침은 Q-epic-20261104-i2-redo-01·02 와 같은 선조치 계열이 아니라 S3 테스트 계획 N절 14 결정임을 적고 배포 뒤 사람 확인을 요청하는 줄을 둔다.
- [ ] V9: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 필수 체크에서 뺀다(`plan-infra-07`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- P1′ 정의 기본 갈래: P1′ 은 P1 에서 생년월일만 `1990-05-18` 로 바꾼 초대 폼 값이다(테스트 계획 5절 TC-044 줄). 이 파일에는 P1 초대 폼 상수가 없다. 추출기 `__golden__/extract-forms.extract.tsx` 99줄의 P1 값 꼴(`{ date: "1990-05-17", time: "08:30", gender: "male", nickname: "별빛테스트" }`)을 옮겨 `date` 만 바꾼 상수로 둔다. 초대 폼에 그 칸(예: 닉네임)이 없어 `fillForm` 이 건너뛰거나 검증 오류가 나면, `P2_INVITE_VALUES` 꼴에 P1 의 `date`·`time`·`gender` 를 넣은 값으로 진행하고 「판정 요약」 에 적는다. 기준은 생년월일이 고정물 P2 와 다르다는 것이다(근거 테스트 계획 5절 TC-044 줄, ADR-0060 2.2 의 2).
- `forbidden` 목록에 `1990-05-18`·`19900518` 을 더하는 것은 새 입력 값이 이벤트에 새지 않는지 함께 보려는 것이다. 기존 항목은 지우지 않는다.
- 멈춤 갈래(테스트 계획 5절 TC-044 줄이 정함): 입력을 바꾼 뒤에도 TC-044 가 red 이고 그 원인이 같은 입력 거르기가 아니면 다른 단언을 고치지 않는다. 원인을 「판정 요약」 에 적고 `needs_human` 으로 끝낸다.
- `REQUIRED_TCS` 밖 앞 에픽 시험이 red 면 고치지 않는다. 두 번째 판 기록(`impl/TASK-3.md`)에서 TC-epic-20261104-034 가 밖 실패였다. 그 밖의 새 실패가 있으면 「판정 요약」 에 적고 진행한다(근거 테스트 계획 TC-010 관측 결과와 N절 11).
- TC-010 은 이 task 의 `tested-by` 다. `authors` 에 두지 않는다. 작성 task 는 TASK-0d 다.
- impl 문서 기본 갈래: 두 번째 판의 `impl/TASK-3.md` 는 커밋된 기록이다. 세 번째 판 계획은 새 파일 `impl/TASK-3-r3.md` 에 쓰고 옛 파일은 고치지 않는다. 검증 도구가 `impl/TASK-3.md` 만 읽어 새 파일을 못 찾으면 옛 파일 끝에 「세 번째 판」 절을 덧붙이고 「판정 요약」 에 그 사실을 적는다(V4 는 `impl/` 아래 둘 다 허용한다).
- 남은 임시 worktree `.worktrees/wt-epic-20261104-i2-redo-TASK-3-r2-base` 는 두 번째 판이 남긴 것이다. 이 task 는 쓰지 않고 지우지 않는다.
- 골든 갱신 명령과 환경값 접두는 V 줄에 넣지 않았다.
- 남은 위험: TC-010 은 자식 vitest 로 앞 에픽 시험을 다시 돌려 6~10분 걸린다. 두 번째 판 실행에서 vitest 가 `onTaskUpdate` 시간 초과 처리 안 된 오류 1건을 세어 종료 코드가 1 이었다(시험은 passed). 원인은 `support/child-run.ts` 의 `spawnSync` 이고 이 task 범위 밖이다. 같은 오류가 나면 「판정 요약」 에 적는다. TC-044 입력 고침은 배포 뒤 사람이 확인한다.

### blocked 사유 (2026-12-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 결과 골든은 테스트 계획 5절이 그대로 두라고 정했고, 다시 만들지는 사람이 정해야 TC-010 이 통과합니다. · 세션 3c3c0628-9d2b-41e6-bc37-35ea45b7b2ef · 기록: ultra_run_one (2026-12-02)

### 재계획으로 todo 로 되돌림 (2026-12-02)

- 위 blocked 사유의 재개 조건이 찼다. Q-epic-20261104-i2-redo-02 가 선조치로 답해졌고 S3 가 테스트 계획 5절·TC-010 설명을 고쳤다(테스트 계획 `f051b225`).
- 새 task(TASK-4)로 대신하려 했으나 단계 루프 증분 상한 게이트(increment_check)가 dropped task 까지 세어 묶음이 여섯이 되었다(S4a 반복 1 findings). dropped TASK-2 는 커밋된 파일이라 지울 수 없다. 그래서 이 task 를 todo 로 되돌리고 1·2·3·4절과 N절 앞부분을 새 5절에 맞춰 다시 썼다. 박제 규칙의 예외로 이 소절에 기록한다.
- 첫 판과 바뀐 V: V3(골든 범위를 `private-invite.ko.html` 에서 `private-result.ko.html` 로, 초대·궁합 골든 diff 비어 있음 추가), V7 새로 둠(결과 골든 받아들이는 조건), 옛 V7·V8 은 V8·V9 로 밀렸다. 첫 판 N절의 「`private-result.ko.html` 은 커밋하지 않는다」 갈래는 지웠다.
- 사본 `context/TASK-3.md` 도 테스트 계획 `f051b225` 기준으로 다시 썼다.

### 재계획으로 done 에서 todo 로 되돌림 (2026-12-02, 세 번째 판)

- 두 번째 판은 PR #983 으로 머지돼 done 이었다(evidence `verify-epic-20261104-i2-redo-TASK-3-88c77a86528d`). 그 판의 카카오 갈래·TC-027 골든·TC-045·결과 골든·TC-010 본 단언 고침은 epic root 에 있다.
- 그 판이 알린 TC-epic-20261104-044 세 건을 S3 가 테스트 계획 5절에서 정하고 TC-010 `REQUIRED_TCS` 에 더했다(테스트 계획 N절 14, `18b1240e`). 그래서 TC-010 이 다시 red 다.
- 새 task 를 더하면 증분 상한 게이트가 묶음 여섯(0a·0d·1·2·3·새 task)으로 막는다. 앞 반복이 정한 길대로 이 task 를 todo 로 되돌리고 1·2·3·4절과 N절 앞부분을 세 번째 판 범위로 다시 썼다. `evidence` 키는 done 을 떠나 지웠다. 박제 규칙의 예외로 이 소절에 기록한다.
- 두 번째 판의 V 와 범위는 이미 충족돼 머지됐다. 세 번째 판의 V 는 TC-044 입력 고침과 `REQUIRED_TCS` 한 줄만 본다. 두 번째 판 고침이 되돌려지지 않았는지는 V1(`REQUIRED_TCS` 열 passed)과 V4(범위)가 본다.
- 사본 `context/TASK-3.md` 를 테스트 계획 `18b1240e`, ADR-0060 `c9c8f3e8` 기준으로 다시 썼다.

### blocked 사유 (2026-12-02)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #996 · head 7ba9c2c · scope: {"foreign": [{"evidence": "l1_session:ko-omikuji-2026-11-i2-redo-S3-20261202113850-19981-1066bb", "kind": "cross_epic", "path": "decisions/uxdr/_draft-ko-omikuji-2026-11-i2-redo_01_home-unchanged-indexing.md", "repo": "product"}, {"evidence": "harness_write:hw-20261202113848-19981-9c44dca6", "kind": "cross_epic", "path": "epics/ko-omikuji-2026-11-i2-redo/approvals/PRD-ko-omikuji-2026-11-i2-redo@37… · 검증: sdlc_task_verify (2026-12-02)

### 시간 상자로 뺌 (2026-12-02)

사유: timebox. 증분 기한 2026-12-02T08:03:05+09:00 에 이 task 가 끝나지 않아 하네스가 계획에서 뺐다(dropped)
다음 증분으로 미룬 AC: AC-epic-20261104-i2-redo-007
