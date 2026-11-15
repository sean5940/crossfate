<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-2
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-epic-20261104-020, REQ-epic-20261104-021, REQ-epic-20261104-022, REQ-epic-20261104-023, REQ-epic-20261104-024, REQ-epic-20261104-037, UX-epic-20261104-02, UX-epic-20261104-06]
tested-by: [TC-epic-20261104-022, TC-epic-20261104-023, TC-epic-20261104-024, TC-epic-20261104-025, TC-epic-20261104-026, TC-epic-20261104-027, TC-epic-20261104-041]
decided-by: [ADR-0029, UXDR-0024]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-2.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-2-f2cc8103adda-r1
---

# TASK-2: 생년월일·초대 폼을 개인정보 요약 → 생년월일 칸 → 나머지 칸 → 안내 전문 → 제출 순서로 옮기고 초대 화면을 소유 쿠키로 가른 역할별 배치와 invite_view·invite_submit 이벤트로 그린다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.7·2.12(초대 줄), UXDR-0024, 화면 명세 UX-epic-20261104-02·06(원문 사본 `context/TASK-2.md` 2·3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 받은 사람은 초대 화면 첫 화면에서 「내 생년월일」 칸을 바로 채운다. 초대를 만든 사람은 보낼 링크 상자를 먼저 본다. 두 폼은 개인정보 요약과 처리방침 링크를 첫 칸 앞에, 안내 전문을 제출 버튼 바로 앞에 두고 보내는 칸·오류 처리는 그대로다. 초대 보기·제출이 역할 값과 함께 GA4 에 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/forms/PrivacySummary.tsx`, `apps/web/i18n/epic-20261104-forms.json`(formPrivacy·invite.formTitleGuest·formTitleOwner·loading 값 ko·en. en 은 UXDR-0013 규칙으로 옮긴다).
  - 생년월일 폼·초대 폼 컴포넌트(경로는 TASK-0a 대응표)와 `apps/web/app/[locale]/birth/page.tsx`(폼 앞 안내 카드 셋 지우기, 시작 표시 테두리 걷기, 영문 대문자 라벨 `STEP 1` 빼기 — copy-review H1 행), `apps/web/app/[locale]/invite/[id]/page.tsx`.
  - `apps/web/server/invite/invite-role.ts`, `apps/web/components/invite/{InvitePageBody,SendLinkBox,InviteFormClient}.tsx`, 초대 제출 처리기(지금 redirect 면 `{ ok, matchPath }` 를 돌려주는 꼴로. 서버 처리·보내는 칸은 그대로).
  - 시험 도움 `apps/web/test-support/epic-20261104/forms.ts`(`birthPageElement`·`invitePageElement`, 처리기 꼴이 바뀌면 TASK-0a 의 `submitInviteFormForTest` 를 같은 PR 에서 맞춘다).
  - 같은 PR 에서 고칠 비인수 시험: 폼 마크업·초대 페이지를 단언하는 `apps/web/**/__tests__` 의 시험과 `scripts/smoke.mjs` 의 초대 단계 Key·문장 기대값(테스트 계획 5절 smoke 줄. 흐름은 그대로).
- 명시적 제외 (non-goals): 기존 문구 키 값의 해요체·83건 고침(`ui.json` 의 `birth.*`·`invite.*` 지금 값 → TASK-4), 결과·궁합·결제 화면(TASK-1·5), 불러오는 중 `loading.tsx` 의 Key·문구 그리기(TASK-6. 문구 값 `invite.loading` 은 이 task 가 채운다), 새 쿠키, 저장 데이터 구조, 입력 칸 `name`·검증 규칙, `package.json`, 인수 시험 경로.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 생년월일 제출 → 결과 만들기와 초대 제출 → 궁합 만들기(TC-026·027 이 `baseline: green`), 시작 표시(`BirthIntentNotice`) Key·문구, `InviteLink` 공유·복사 동작, 초대 페이지 동적 렌더(공유 캐시에 싣지 않음).

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: 초대 기록에 만든 결과 아이디 칸이 없다는 TASK-0a 대응표가 나오면 이 task 를 blocked 로 두고 INDEX N절 상류 확인 요청 2 의 답을 기다린다(ADR-0029 N절 조건부 확인).

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task2-forms` 에서 TC-epic-20261104-022·023·024·025 가 통과한다(받은 사람 배치·만든 사람 배치·역할 판정, 개인정보 요약과 전문 자리, 생년월일 첫 칸).
- [ ] V3 [golden]: `corepack pnpm test test/acceptance/epic-20261104/task2-forms-golden` 에서 TC-epic-20261104-026·027 이 통과한다(보내는 칸 이름 목록과 오류 표시가 골든과 같다, `baseline: green` 보존).
- [ ] V4 [widget]: `corepack pnpm test test/acceptance/epic-20261104/task2-invite-events` 에서 TC-epic-20261104-041 이 통과한다(`invite_view`·`invite_submit` 역할 값, 제출 이벤트가 이동보다 먼저).
- [ ] V5 [static]: `rg -n "STEP 1" apps/web/app/\[locale\]/birth/page.tsx` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`scripts/smoke.mjs` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 시험 파일 머리 문구 단언은 `assertInviteCopy`(이 task 가 채우는 `getInviteFormMessages`)만 부른다(INDEX 3절).
- device_manual TC-epic-20261104-003 의 초대 화면 측정(375×667 에서 「내 생년월일」 칸이 첫 화면 안)은 S5 에서 사람이 잰다. 이 task 의 화면 batch 를 끝낼 때 `ui-quality.md` 5절 순서로 375·1280 폭을 한 번 찍어 PR 본문에 붙인다.
- 남은 위험: 처리방침 링크 높이 44px·본문 크기 글은 클래스로만 정해지고 자동 TC 가 보지 않는다. S5 대비·첫 화면 검사가 본다.

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현과 draft PR 은 끝났고 QA 소유 초대 HTML 골든(TC-seo-geo-aeo-010)만 다시 뽑으면 된다 · 세션 f1b5a4fc-8170-4011-8b8c-649e3d58b5f2 · 기록: ultra_run_one (2026-11-13)

### 시험 수정 요청 (2026-11-13)

QA 시험 수정 task TASK-7 를 만들었다. 대상: `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html`. 그 PR 은 이 task PR 가지 `feat/epic-20261104-TASK-2` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-13, TASK-7)

QA 시험 수정 task TASK-7 PR #475 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### base 충돌 되돌림 (2026-11-13)

무슨 일: 워커 뒤 검증 에서 PR 가지가 epic root 와 충돌했다. 막지 않고 task 를 todo 로 되돌렸다
다음: 다음 워커 기동 때 하네스가 병합 중 worktree 를 준비하고 그 task 를 집은 워커가 충돌을 푼다
근거: PR #473 · head f5ffca6 · base epic/epic-20261104 · 검증: sdlc_task_verify (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: PR 이 이 task 역할의 소유 범위 밖이나 다른 역할 소유 경로를 바꿨다(또는 세션이 메인 체크아웃·상태를 바꿨다) (`scope_violation`)
재개 조건: 범위 밖 변경을 PR 에서 빼거나 소유 역할의 task 로 옮긴 뒤 todo 로 되돌린다
근거: PR #473 · head 1832786 · scope: {"git_only": [], "own": [".planning/epics/epic-20261104/impl/TASK-2.md", ".planning/epics/epic-20261104/impl/TASK-7.md"], "partial": false, "paths": 19, "role": "engineer", "violations": [{"kind": "foreign_owned", "path": "test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html", "repo": "source"}]} · 검증: sdlc_task_verify (2026-11-13)

### 시험 수정 머지 (2026-11-13, TASK-11)

QA 시험 수정 task TASK-11 PR #489 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### S5 되돌림 1회차 (2026-11-14)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-003 (SGN-epic-20261104-01), S5 기기 서명 fail: TC-epic-20261104-034 (SGN-epic-20261104-02), S5 기기 서명 fail: TC-epic-20261104-038 (SGN-epic-20261104-03)
고칠 것: 실패 TC TC-epic-20261104-003, TC-epic-20261104-034, TC-epic-20261104-038 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 c3ec5421f1c2

### blocked 사유 (2026-11-14)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #508 · head f644798 · tests: {"red": ["TC-epic-20261104-026", "TC-epic-20261104-027"]} · {"assigned": ["TC-epic-20261104-022", "TC-epic-20261104-023", "TC-epic-20261104-024", "TC-epic-20261104-025", "TC-epic-20261104-026", "TC-epic-20261104-027", "TC-epic-20261104-041"], "counts": {"TC-epic-20261104-022": {"run": 2, "skipped": 0}, "TC-epic-20261104-023": {"run": 2, "skipped": 0}, "TC-epic-20261104-024": {"run": 6, "skipped": 0}, "TC-epic-20261104-025": {"run": 4, "skipped": 0}, "TC-ep… · 검증: sdlc_task_verify (2026-11-14)

### blocked 사유 (2026-11-14)

멈춘 이유: 메인 루트 설정으로 다시 돌린 게이트가 red 다 (`gate_red`)
재개 조건: 게이트 red 원인을 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #508 (https://github.com/sean5940/crossfate/pull/508) · head 69e6e25 · 게이트: GATE_VERIFY_RESULT=red checks=5 sha=69e6e25d tree=3eaf526a098a191c347446f06d916a6e70e4b396 tests=unset · 실패: gate: corepack pnpm test --exclude '**/acceptance/**' · 검증: ultra_verify (2026-11-14)
