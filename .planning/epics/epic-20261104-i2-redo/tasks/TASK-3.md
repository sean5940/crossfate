<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: todo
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
  - .planning/epics/epic-20261104-i2-redo/impl/TASK-0d.md
related:
  - .planning/epics/epic-20261104-i2-redo/tasks/TASK-2.md
supersedes: TASK-2
superseded-by: null
---

# TASK-3: 앞 에픽 인수 시험(카카오 버튼·초대 제출)과 낡은 결과 골든·TC-010 판정을 두 번째로 고친 테스트 계획 5절대로 맞춘다

## 1. 목적

dropped 된 TASK-2 를 대신한다. 이 task 의 첫 판은 TC-seo-geo-aeo-010 이 결과 골든 `private-result.ko.html` 때문에 red 인데 본문이 그 파일을 고치지 못하게 해 멈췄다(Q-epic-20261104-i2-redo-02, PR #976). S3 가 다시 열려 5절이 고쳐졌다. red 원인은 PR #913 뒤 낡은 결과 골든이고 초대 골든은 이미 맞는다. 이 QA task 가 새 5절대로 앞 에픽 인수 시험을 맞추고 TC-010 을 green 으로 만든다.

- 연결되는 brief 능력 (Capability): REQ-epic-20261104-i2-redo-004, AC-epic-20261104-i2-redo-007, 테스트 계획 TC-010·5절, ADR-0060 2.3(사본 `context/TASK-3.md`).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 사용자에게 보이는 변화는 없다. 앞 에픽 인수 시험의 `REQUIRED_TCS` 아홉과 이 에픽 인수 시험이 모두 green 이라 S5 가 막히지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정). 파일과 줄은 `context/TASK-3.md` 6절 표다.
  - 카카오 갈래: `test/acceptance/epic-20261104/task5-match-share.test.tsx`(TC-029·042)와 `test/acceptance/epic-20261104/support/share.ts`. 카카오 대역 자리를 `captureOutgoingShares(window, { kakao: 'ready' })` 나 `withKakaoKeyForTest(KAKAO_TEST_JS_KEY)` 로 바꾼다. TC-029 의 카카오 주소 기대값을 표지 없는 `matchShareUrl(location.origin, 'ko', matchId)` 로 둔다. `test/acceptance/epic-20261115-2/share-match-box.test.tsx`(TC-003)·`share-result-box.test.tsx`(TC-002)는 카카오 항목만 바꾼다.
  - TC-027: `test/acceptance/epic-20261104/__golden__/form-errors.json` 의 `invite_guest.store_fail.client` 한 항목만 지금 epic root 의 화면에서 다시 뽑은 값으로 바꾼다. 나머지 9 항목과 시험 코드는 그대로다.
  - TC-045: `test/acceptance/epic-20261104/task6-events.test.tsx` 의 두 번째 제출 입력만 P2′(P2 에서 `date` 를 `1985-11-04` 로 바꾼 값)로 바꾼다. 상수가 필요하면 같은 파일에 둔다.
  - TC-seo-geo-aeo-010: `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 하나만 `-u` 로 다시 뽑는다. cut base `f1de4ec1` 판과 바이트가 같을 때만 커밋한다.
  - TC-010: `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` 의 본 단언 둘(`failed` 가 빈 목록, `numFailedTests` 0)을 걷는다. `REQUIRED_TCS` 밖 실패는 시험 출력에 적게 바꾼다(테스트 계획 TC-010 관측 결과).
- 명시적 제외 (non-goals): 앱·패키지 소스와 `apps/web/test-support/`(엔지니어 소유). `task2-forms-golden.test.tsx`·`task2-invite-events.test.tsx`(TC-026·027·041 시험 코드). `form-errors.json` 의 다른 항목. `private-invite.ko.html`·`private-match.ko.html`. `golden-private.test.ts` 시험 코드. tc-010 밖의 이 에픽 인수 시험. `REQUIRED_TCS` 밖에서 red 인 앞 에픽 시험(예: TC-epic-20261104-034). `.github/`. `ultra.config.json`. Product 저장소.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 앞 에픽 시험의 복사·기기 공유 utm 단언, `match_share_box_view`·`match_share_click` 이름·매개변수·문턱·순서 단언, TC-045 의 기대값(새 궁합 1건, 300ms 안 이동), TC-027 다시 제출 단언, TC-010 의 먼저 단언, 초대·궁합 HTML 골든, CIC-0001 다섯 명령.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지), TASK-1(새 동작이 머지돼야 맞춘 시험이 green 이 된다). 둘 다 done 이다.
- 외부 자원·결정: 테스트 계획 TC-010·5절, ADR-0060 2.3, Q-epic-20261104-i2-redo-01·02 답(사본 `context/TASK-3.md`). TASK-0d 의 앞 에픽 기준선 `impl/TASK-0d.md`. 이 task 첫 판의 머지되지 않은 PR #976(참고용).

## 4. 검증 기준

- [ ] V1: `corepack pnpm test integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` 에서 TC-epic-20261104-i2-redo-010 이 통과하고 건너뜀이 0 이다. 그 자식 리포트에서 `REQUIRED_TCS` 아홉(TC-epic-20261104-026·027·029·041·042·045, TC-epic-20261115-2-002·003, TC-seo-geo-aeo-010)이 모두 `passed` 다.
- [ ] V2: 이 에픽 인수 시험 전부가 green 이다. `corepack pnpm test test/acceptance/epic-20261104-i2-redo integration_test/acceptance/epic-20261104-i2-redo` 가 실패 0, 건너뜀 0 이다.
- [ ] V3: 바뀐 파일이 범위 안뿐이다. `git diff --name-only epic/epic-20261104-i2-redo` 가 `test/acceptance/epic-20261104/`, `test/acceptance/epic-20261115-2/`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`, `integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts`, `.planning/epics/epic-20261104-i2-redo/impl/` 아래만 낸다. `__golden__/` 아래 바뀐 파일은 `form-errors.json`·`private-result.ko.html` 둘뿐이다. `git diff epic/epic-20261104-i2-redo -- test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html` 출력이 비어 있다.
- [ ] V4: TC-026·027·041 시험 코드를 고치지 않았다. `git diff epic/epic-20261104-i2-redo -- test/acceptance/epic-20261104/task2-forms-golden.test.tsx test/acceptance/epic-20261104/task2-invite-events.test.tsx` 출력이 비어 있다. `git diff epic/epic-20261104-i2-redo -- test/acceptance/epic-20261104/__golden__/form-errors.json` 의 바뀐 줄이 모두 `invite_guest` 의 `store_fail.client` 안이다. 다시 뽑은 값이 제출 버튼 바로 위 `role="alert"` 표시와 문구 사전 키 `invite.submitStoreError` 를 담는다.
- [ ] V5: TC-045 의 기대값을 바꾸지 않았다. `git diff epic/epic-20261104-i2-redo -- test/acceptance/epic-20261104/task6-events.test.tsx` 의 지운 줄이 두 번째 제출 입력 줄뿐이고 더한 줄은 P2′ 입력과 그 상수뿐이다.
- [ ] V6: TC-010 의 먼저 단언을 지우지 않았다. `git diff epic/epic-20261104-i2-redo -- integration_test/acceptance/epic-20261104-i2-redo/tc-010-prior-acceptance.test.ts` 의 지운 단언이 `expect(failed …)`·`expect(report.numFailedTests, "numFailedTests").toBe(0)` 두 줄뿐이다. `impl/TASK-3.md` 「판정 요약」 에 V1 실행에서 `REQUIRED_TCS` 밖 실패 시험 이름 목록(없으면 「없음」)을 적는다.
- [ ] V7: 결과 골든의 받아들이는 조건을 기록했다. `impl/TASK-3.md` 「판정 요약」 에 cut base `f1de4ec1` 에서 `-u` 로 뽑은 `private-result.ko.html` 의 sha256 과 이 task head 에서 뽑은 sha256 을 뽑은 명령과 함께 적는다. 두 값이 같고 커밋한 파일의 sha256(`shasum -a 256 test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`)과도 같다. PR 본문에 같은 두 값과 명령을 싣는다.
- [ ] V8: PR 본문에 고친 시험·골든 diff 덩어리마다 근거를 한 줄씩 적는다. 근거는 `context/TASK-3.md` 3절의 해당 줄, 출처는 ADR-0060 2.1 의 4·2.2 의 6·2.2 의 3.3·PR #913 가운데 하나다. `form-errors.json`·`private-result.ko.html` 두 골든 차이는 사람 확인을 요청하는 줄을 함께 둔다.
- [ ] V9: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 green 이다(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`). 둘째 명령이 인수 테스트를 필수 체크에서 뺀다(`plan-infra-07`).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/conventions.md`
- 첫 판과 다른 점: 다시 뽑는 HTML 골든이 `private-invite.ko.html` 이 아니라 `private-result.ko.html` 이다. 초대·궁합 골든은 바뀌면 안 된다. 받아들이는 조건(cut base 판과 바이트 같음)을 V7 로 두었다. 나머지 고침(카카오 갈래, TC-027 한 항목, TC-045 두 번째 입력, TC-010 본 단언 둘)은 첫 판과 같다.
- PR #976 기본 갈래: 그 브랜치에 첫 판 고침이 이미 있다. 이 task 브랜치에 같은 고침을 옮겨 시작하거나 그 브랜치를 이어 쓴다. 「판정 요약」 에 어느 길을 썼는지와 옮긴 커밋을 적는다. `private-invite.ko.html` 변경이 들어 있으면 옮기지 않는다(근거 `context/TASK-3.md` 6절 마지막 줄).
- cut base 판 뽑기 기본 갈래: `git worktree add` 로 `f1de4ec1` 을 저장소 안 `.worktrees/` 아래에 따로 꺼낸다. 거기서 설치 뒤 `corepack pnpm test test/acceptance/seo-geo-aeo/golden-private.test.ts -u` 를 돌리고 결과 골든의 sha256 을 잰다. 끝나면 그 worktree 를 지운다. 꺼낸 worktree 에서 명령을 돌릴 수 없으면 그 사유와 Q-epic-20261104-i2-redo-02 의 수리 세션 결과(두 판 바이트 같음)를 「판정 요약」 과 PR 본문에 적고 사람 확인을 요청한 채 진행한다(근거 테스트 계획 5절 seo-geo-aeo TC-010 줄, `context/TASK-3.md` 5절).
- 결과 골든 멈춤 갈래: `-u` 뒤 `private-invite.ko.html`·`private-match.ko.html` 이 바뀌거나 두 판의 결과 골든이 다르면 골든을 커밋하지 않는다. 차이를 「판정 요약」 에 적고 V1 실패로 끝낸다(테스트 계획 5절 멈춤 조건, Q-epic-20261104-i2-redo-02 답).
- TC-027 골든 다시 뽑기 기본 갈래: 추출기 `extract-forms.extract.tsx` 를 지금 epic root 에서 돌린다. 그 출력에서 `invite_guest.store_fail.client` 값만 옮긴다. 추출기가 원천 커밋 전용이라 지금 판에서 돌지 않으면 TC-027 의 그 시험이 화면에서 읽은 관측 값(`shown`)을 그대로 옮긴다. 어느 길을 썼는지 「판정 요약」 에 적는다(근거 테스트 계획 5절 TC-027 줄, ADR-0060 2.3).
- 다시 뽑은 `store_fail.client` 가 V4 의 셋(자리·`role`·문구 사전 키)과 다르면 TASK-1 구현이 ADR-0060 2.2 의 6 과 어긋난 것이다. 골든을 그 값으로 박제하지 않는다. 차이를 「판정 요약」 에 적고 V4 실패로 끝낸다.
- `REQUIRED_TCS` 밖 앞 에픽 시험이 red 면 고치지 않는다. 기준선(`impl/TASK-0d.md`)에 있던 실패인지 「판정 요약」 에 적고 진행한다(근거 테스트 계획 TC-010 관측 결과와 N절 11).
- TC-010 은 이 task 의 `tested-by` 다. `authors` 에 두지 않는다. 작성 task 는 TASK-0d 이고 이 task 는 테스트 계획이 바꾼 관측 결과에 시험을 맞출 뿐이다.
- ADR-0060 2.3 의 초대 골든 문장은 낡았다(테스트 계획 N절 13). 어긋나면 테스트 계획 5절을 따른다.
- 골든 갱신 명령은 V 줄에 넣지 않았다. 환경값 접두는 쓰지 않는다.
- 남은 위험: TC-010 은 자식 vitest 로 앞 에픽 시험을 다시 돌려 10분 가까이 걸린다(테스트 계획 4절). cut base 판 뽑기는 설치까지 따로 돌아 시간이 더 든다. TC-027·045 고침과 결과 골든 다시 뽑기는 선조치 답에 기댄다. 배포 뒤 사람이 확인한다(elicitation-log 2026-12-02T01:53, 03:19).

### blocked 사유 (2026-12-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 결과 골든은 테스트 계획 5절이 그대로 두라고 정했고, 다시 만들지는 사람이 정해야 TC-010 이 통과합니다. · 세션 3c3c0628-9d2b-41e6-bc37-35ea45b7b2ef · 기록: ultra_run_one (2026-12-02)

### 재계획으로 todo 로 되돌림 (2026-12-02)

- 위 blocked 사유의 재개 조건이 찼다. Q-epic-20261104-i2-redo-02 가 선조치로 답해졌고 S3 가 테스트 계획 5절·TC-010 설명을 고쳤다(테스트 계획 `f051b225`).
- 새 task(TASK-4)로 대신하려 했으나 단계 루프 증분 상한 게이트(increment_check)가 dropped task 까지 세어 묶음이 여섯이 되었다(S4a 반복 1 findings). dropped TASK-2 는 커밋된 파일이라 지울 수 없다. 그래서 이 task 를 todo 로 되돌리고 1·2·3·4절과 N절 앞부분을 새 5절에 맞춰 다시 썼다. 박제 규칙의 예외로 이 소절에 기록한다.
- 첫 판과 바뀐 V: V3(골든 범위를 `private-invite.ko.html` 에서 `private-result.ko.html` 로, 초대·궁합 골든 diff 비어 있음 추가), V7 새로 둠(결과 골든 받아들이는 조건), 옛 V7·V8 은 V8·V9 로 밀렸다. 첫 판 N절의 「`private-result.ko.html` 은 커밋하지 않는다」 갈래는 지웠다.
- 사본 `context/TASK-3.md` 도 테스트 계획 `f051b225` 기준으로 다시 썼다.
