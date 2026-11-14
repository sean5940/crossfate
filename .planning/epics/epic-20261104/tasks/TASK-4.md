<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: done
epic-key: epic-20261104
task-id: TASK-4
deps: [TASK-0m]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261104-027, REQ-epic-20261104-028, REQ-epic-20261104-029, REQ-epic-20261104-030, REQ-epic-20261104-031, REQ-epic-20261104-032, UX-epic-20261104-09]
tested-by: [TC-epic-20261104-032, TC-epic-20261104-033, TC-epic-20261104-035]
decided-by: [ADR-0029, ADR-0030, UXDR-0023]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-4.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
related: []
supersedes: null
superseded-by: null
evidence: verify-epic-20261104-TASK-4-e031a622c2ef-r2
---

# TASK-4: 기존 문구 사전·결과 문장 사전의 한국어 화면 문장을 해요체·83건 판으로 고치고 재물 문장의 매매 권유를 걷으며 결과 골든을 다시 뽑고 문체 기준 문서와 해요체·재물 검사 도구를 둔다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.9(해요체 검사·83건·재물 문장·결과 계산 불변·다른 에픽 시험 맞추기의 비인수 부분·문체 기준 문서), ADR-0030 7절 「문장 고침 PR 묶음」, 운영자 검토 copy.md(원문 사본 `context/TASK-4.md` 2·3절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 홈·생년월일·결과·궁합·초대·그룹·유형 해설·바닥글·오류 문장이 해요체로 끝나고 운영자 검토 83건의 지적 문장이 고친 문장으로 보인다. 재물 풀이가 자산 매매·투자를 권하지 않는다. 결과 계산 값은 그대로다. 문체 기준 문서가 「화면 해요체, 약관 본문만 합니다체」 를 적는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 문구 값(지금 키 그대로 값만): `apps/web/i18n/ko/{ui,faq,systems,compares}.json`, `apps/web/i18n/{result-layout,result-reaction,result-timing,open-step,sale,…}.json` 의 ko 값(아래 제외 셋 밖), `apps/web/components/home/messages.ts`, `apps/web/components/fortune-calendar/{messages,group-messages}.ts`, `packages/narrate/src/locales/ko/**`(상품 문장 `products.json` 포함). 영어 판은 같은 키의 뜻이 바뀐 곳만 UXDR-0013 규칙으로 옮긴다.
  - 영문 대문자 라벨: `apps/web/app/[locale]/{system,compare,type,legal}/[slug]/page.tsx` 의 `CROSSFATE` 홈 링크(copy-review H4 행. 로캘별 브랜드 글자로).
  - 도구: `apps/web/lib/copy/{haeyo,investment-advice}.ts` 몸체(`listKoreanScreenSentences`·`LEGAL_BODY_SOURCES`·`findFormalEndings`·`HAEYO_ALLOWLIST`·`listMoneySentences`·`findInvestmentAdvice`), `apps/web/scripts/qa/haeyo-check.ts`, `apps/web/server/results/selection-snapshot.ts` 의 `diffSelectionSnapshots`.
  - 골든과 문체: `apps/web/server/results/__fixtures__/selection-base.json` 을 `apps/web/scripts/ops/dump-selection.ts` 로 다시 뽑기, `docs/conventions.md` 7절 줄 바꾸기, `apps/web/server/results/style-rules.ts` 의 `STYLE_RULES_KO` 출처 sha 맞추기.
  - 같은 PR 에서 고칠 비인수 시험(ADR-0030 7절 PR 묶음 ③): `context/TASK-4.md` 3절 「단위 시험」 목록과 그 밖에 바꾼 문장을 글자로 단언하는 `apps/web/**/__tests__`·`packages/**/__tests__` 시험을 운영 상수 import 꼴로, `scripts/smoke.mjs` 의 문장 기대값을 새 값으로. 흐름·뜻은 그대로다.
- 해요체 규칙: 문장 끝 「습니다」·「습니까」·「십시오」·받침 ㅂ + 「니다」·「니까」 를 해요체로 바꾼다. 결제 화면 법 고지의 지금 판(`apps/web/i18n/open-step-checkout.json`·`checkout-messages.ts` 의 지금 값)은 `open-to-unlock` 판이라 바꾸지 않고 `HAEYO_ALLOWLIST` 에 출처·키·이유(「법 고지 옛 판, 동의 기록 읽기와 뜻 대조에만 쓰인다」)로 적는다(테스트 계획 N절 5). 그 밖에 허용 목록에 넣지 않는다. fortune-calendar 결제 안내 본문(copy-review A20)은 약관 본문이 아니므로 뜻·조건·기한을 그대로 두고 끝맺음만 해요체로 고친다.
- 83건 규칙: `context/TASK-4.md` 3절 표의 행마다 「지금」 글이 화면에 남지 않게 고친다. 승인된 화면 명세가 정한 글이 있으면 화면 명세가 이긴다(같은 절 「S4a 결정」). 이 task 가 고칠 수 없는 자리(컴포넌트에 글자로 박힌 글: 결과 페이지 `CROSSFATE` H3 → TASK-5, 생년월일 `STEP 1` H1 → TASK-2, 홈 `CROSSFATE` H2 → TASK-3)는 그 task 가 맡고 남은 것은 TASK-6 이 TC-031 로 마저 닫는다.
- 명시적 제외 (non-goals): 이 에픽 새 키(`apps/web/i18n/epic-20261104-*.json`, TASK-1·2·5 몫), 결제 화면 법 고지 지금 판·새 판(TASK-1), 약관·처리방침·환불 정책 본문(`LEGAL_BODY_SOURCES`), 결과·궁합·결제·초대·생년월일 페이지와 컴포넌트 파일(다른 task 가 동시에 고친다), 결과 계산·유형 키·궁합 판정, 인수 시험 경로(TASK-0q), `package.json`.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): ADR-0019 골든 시험과 문체 시험(같은 PR 에서 맞춘다), 결과 계산 결과(TC-033 `baseline: green`), 오락 목적 안내의 뜻(AGENTS.md), 검색 노출 메타 설명의 뜻.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지)
- 외부 자원·결정: 법 검토자 몫이라고 적힌 행(A3·A19·F1)은 사실을 바꾸지 않고 끝맺음만 바꾼다. 사실까지 바꿔야 한다고 보이면 그 행을 PR 본문에 적고 바꾸지 않는다(INDEX N절 상류 확인 요청 4).

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령. 골든 시험·문체 시험·바꾼 문장을 단언하던 비인수 시험이 이 PR 에서 green 이다).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task4-copy` 에서 TC-epic-20261104-032·035 가 통과한다(재물 문장에 매매 권유 0, 문체 기준 문서 7절).
- [ ] V3 [golden]: `corepack pnpm test test/acceptance/epic-20261104/task4-selection-golden` 에서 TC-epic-20261104-033 이 통과한다(다시 뽑은 골든과 바꾸기 전 골든의 문장 밖 칸 차이 0, `baseline: green` 보존).
- [ ] V4 [static]: `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts`(같은 디렉터리 `scripts/ops/dump-selection.ts` 와 같은 실행 꼴)의 출력 가운데 이 task 가 고친 출처(위 2절 문구 값 파일)의 줄이 0이다. 남은 줄(이 에픽 새 키·다른 task 몫 파일)은 출처별 개수와 함께 PR 본문에 적는다. 골든도 `corepack pnpm exec node apps/web/scripts/ops/dump-selection.ts --out apps/web/server/results/__fixtures__/selection-base.json` 으로 다시 뽑는다.
- [ ] V5 [static]: `rg -n "섞어 쓴다" docs/conventions.md` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`packages/narrate/**`·`docs/conventions.md`·`scripts/smoke.mjs` 와 이 task 의 구현 문서 밖의 경로를 내지 않고, `apps/web/app/[locale]/{result,match,birth,invite}/**`·`apps/web/i18n/epic-20261104-*.json`·`apps/web/i18n/open-step-checkout.json` 을 담지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- TC-030(해요체 전체)·031(83건 전체)은 이 에픽 새 문구와 다른 task 가 고치는 컴포넌트 글까지 보므로 통합 task TASK-6 의 V 다. 이 task 는 V4 로 자기 몫을 먼저 비운다.
- 앞 에픽 인수 시험의 문장 단언이 이 PR 로 red 가 되는 것은 CIC-0002(비필수)에만 보인다. TASK-0q 가 진입 웨이브에서 그 단언을 운영 상수 import 꼴로 바꿔 두므로 대부분은 그대로 green 이다. 남는 것은 하네스의 시험 수정 경로(`needs_test_fix`)와 TC-034(S5 서명)가 본다.
- 남은 위험: `selection-base.json` 은 1.3MB 라 PR diff 가 크다. 문장 밖 칸 차이 0 은 TC-033 이 보고 리뷰는 `diffSelectionSnapshots` 출력 요약(문장 칸 차이 수)을 PR 본문에서 본다.

### blocked 사유 (2026-11-13)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: V4 와 V5 가 함께 서지 않습니다: `scripts/smoke-lib.mjs` 를 고쳐야 `purchase.devNotice` 를 해요체로 바꿀 수 있는데 V5 허용 경로 밖입니다. 앞 에픽 인수 시험 65건의 수정 요청 목록은 구현 문서 6.1 에 있습니다. · 세션 b516280a-7352-4e9a-81a7-4940dd94f725 · 기록: ultra_run_one (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현은 끝났고(게이트 green, V2~V5 충족, PR #483 에 push) 앞 에픽 인수 시험 65건이 이 task 가 의도해 바꾼 문장의 옛 기대값이라 QA 시험 수정이 필요하다 · 세션 015d1a43-568d-48a9-a140-4e533364f267 · 기록: ultra_run_one (2026-11-13)

### 시험 수정 요청 (2026-11-13)

QA 시험 수정 task TASK-12 를 만들었다. 대상: `test/acceptance/fortune-calendar/support/group-canonical.ts`, `test/acceptance/fortune-calendar/group-create-area.test.tsx`, `integration_test/acceptance/fortune-calendar`, `test/acceptance/fortune-calendar/__golden__`, `integration_test/acceptance/result-expectation-gap`, `test/acceptance/result-expectation-gap/__golden__`, `integration_test/acceptance/e2-e3-54-23/support/copy.ts`, `integration_test/acceptance/epic-20261102/support/copy.ts`, `test/acceptance/epic-20261102/__golden__`, `test/acceptance/seo-geo-aeo/__golden__`. 그 PR 은 이 task PR 가지 `feat/epic-20261104-TASK-4` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-13, TASK-12)

QA 시험 수정 task TASK-12 PR #492 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### base 충돌 되돌림 (2026-11-13)

무슨 일: 워커 뒤 검증 에서 PR 가지가 epic root 와 충돌했다. 막지 않고 task 를 todo 로 되돌렸다
다음: 다음 워커 기동 때 하네스가 병합 중 worktree 를 준비하고 그 task 를 집은 워커가 충돌을 푼다
근거: PR #483 · head bb35c8c · base epic/epic-20261104 · 검증: sdlc_task_verify (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 멈춘 이유: 하네스가 PR #483 에 epic root 를 합치며 QA 소유 결과 골든 9개가 충돌했고, epic root 판을 받자 이 task 가 의도해 바꾼 문장 때문에 골든을 쓰는 인수 시험 3개가 red 다(게이트는 green, 커밋 34431304). · 세션 98934ab0-71a8-4284-bc98-401cb1e61184 · 기록: ultra_run_one (2026-11-13)

### 시험 수정 머지 (2026-11-13, TASK-13)

QA 시험 수정 task TASK-13 PR #494 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### blocked 사유 (2026-11-13)

멈춘 이유: 다시 연 task 의 열린 PR 가지가 epic root 와 충돌하는데 하네스가 준비한 병합을 워커가 상한 횟수만큼 집고도 풀지 못했다 (`base_conflict`)
재개 조건: 사람이 PR 가지에 epic root 를 합쳐 충돌을 풀고 push 한 뒤 todo 로 되돌린다
근거: PR #483 · head c9b52e9 · base_conflict: {"attempts": 2, "base": "epic/epic-20261104"} · 검증: sdlc_task_verify (2026-11-13)

### base 충돌 되돌림 (2026-11-13)

무슨 일: 워커 뒤 검증 에서 PR 가지가 epic root 와 충돌했다. 막지 않고 task 를 todo 로 되돌렸다
다음: 다음 워커 기동 때 하네스가 병합 중 worktree 를 준비하고 그 task 를 집은 워커가 충돌을 푼다
근거: PR #483 · head c9b52e9 · base epic/epic-20261104 · 검증: sdlc_task_verify (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현과 게이트는 green이고 QA 소유 초대 페이지 골든 하나만 이 가지 위에서 다시 뽑으면 된다 · 세션 337ed24e-ab47-4865-90f3-88a08f30b9b3 · 기록: ultra_run_one (2026-11-13)

### 시험 수정 머지 (2026-11-13, TASK-15)

QA 시험 수정 task TASK-15 PR #498 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### base 충돌 되돌림 (2026-11-13)

무슨 일: 워커 뒤 검증 에서 PR 가지가 epic root 와 충돌했다. 막지 않고 task 를 todo 로 되돌렸다
다음: 다음 워커 기동 때 하네스가 병합 중 worktree 를 준비하고 그 task 를 집은 워커가 충돌을 푼다
근거: PR #483 · head a797827 · base epic/epic-20261104 · 검증: sdlc_task_verify (2026-11-13)

### blocked 사유 (2026-11-13)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: Implementation is done and the gate is green; the three goldens fail only on this branch because of the intended wording changes and need QA to regenerate them. · 세션 2a2e9877-2628-4748-9a69-acdb78b9255f · 기록: ultra_run_one (2026-11-13)

### 시험 수정 머지 (2026-11-13, TASK-16)

QA 시험 수정 task TASK-16 PR #500 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.

### S5 되돌림 1회차 (2026-11-14)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-003 (SGN-epic-20261104-01), S5 기기 서명 fail: TC-epic-20261104-034 (SGN-epic-20261104-02), S5 기기 서명 fail: TC-epic-20261104-038 (SGN-epic-20261104-03)
고칠 것: 실패 TC TC-epic-20261104-003, TC-epic-20261104-034, TC-epic-20261104-038 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 c3ec5421f1c2

### S5 되돌림 2회차 (2026-11-14)

다시 연 이유: S5 가 이 task 의 TC 로 결함을 재현했다. L0 가 done 에서 todo 로 다시 열었다
고칠 결함: S5 기기 서명 fail: TC-epic-20261104-034 (SGN-epic-20261104-06), S5 기기 서명 fail: TC-epic-20261104-047 (SGN-epic-20261104-08)
고칠 것: 실패 TC TC-epic-20261104-034, TC-epic-20261104-047 가 통과하도록 구현을 고친다. 인수 테스트와 테스트 실행 환경은 잠금 대상이라 고치지 않는다
근거: 상태 디렉토리 `stages/<epic>/S5.back-edge.json` · sha256 앞 12자 14f1eb436ce3
