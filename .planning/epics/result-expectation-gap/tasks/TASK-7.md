<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-02
status: done
epic-key: result-expectation-gap
task-id: TASK-7
deps: [TASK-0m, TASK-10]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-result-expectation-gap-021, UX-result-expectation-gap-04]
tested-by: [TC-result-expectation-gap-029]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-7-105c86037fba
---

# TASK-7: 개인정보처리방침 지금 판 본문에 결과 반응 기록 항목을 별도 문구 파일에서 끼워 그리고 개정일과 지난 판을 처리한다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0020 2절 처리방침 반응 기록 항목(그리는 곳·문구 파일·자리·개정일), UXDR-0017, brief.md 5.4(UX-result-expectation-gap-04). REQ-result-expectation-gap-021.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 지원하는 언어 판마다 개인정보처리방침에서 반응 기록 항목(모으는 값, 쓰는 목적, 결과를 지우거나 같은 답을 다시 누르면 지운다는 보관 기간)을 읽는다. 약관 판 본문 파일은 바뀌지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/i18n/legal/result-reaction-privacy.json`(`{ ko: {...}, en: {...} }`)과 `apps/web/components/reactions/privacy-messages.ts`(`REACTION_PRIVACY_MESSAGES` 는 JSON 과 엄격히 같고 `getReactionPrivacyMessages` 가 JSON 을 읽는다). 문구 값은 UX-result-expectation-gap-04 3절 표가 정본이고 S4b 사본에는 제목 `결과 반응 기록` 과 머리말 `모으는 항목:`·`쓰는 목적:`·`보관 기간:` 만 있다(INDEX N절 상류 확인 요청 3). 사람이 그 표를 PR 에 주기 전에는 이 task 를 blocked 로 둔다.
  - `ReactionPrivacyItem.tsx`(훅 없음, Key 04 다섯, 기존 조항과 같은 클래스, `clauseNumberPrefix`).
  - 약관 라우트 `apps/web/app/[locale]/legal/[slug]/page.tsx`: slug 가 개인정보처리방침이면 고른 판과 상관없이 지금 판 본문의 수집 항목 조항들 뒤·보관·파기 조항 앞(가를 수 없으면 본문 끝, 「이전 판」 접힘 앞)에 항목을 끼운다. 조항 번호가 매겨진 판은 다음 번호 꼴을 붙이고 뒤 조항 번호를 렌더에서 민다. 「이전 판」 접힘 안에는 두지 않는다. 다른 slug 는 바꾸지 않는다. 판마다 끼울 자리·번호 꼴은 TASK-0a 대응표를 따른다.
  - 개정일: 개인정보처리방침에 개정일 표시가 있으면 배포 시각 D 의 KST 날짜를 넣을 자리를 두고, 바꾸기 전 지금 판 글을 기존 「이전 판」 방식대로 지난 판에 더한다. D 가 정해지기 전 값을 어떻게 둘지(배포 때 사람이 넣는 값)는 TASK-0a 대응표의 방식과 TASK-9 체크리스트 항목에 맞춘다.
  - `privacy-page-element.ts` 는 새 페이지를 감싼다(몸체 그대로).
  - 회귀: 개인정보처리방침의 개정일·지난 판 기대값을 담은 기존 약관 시험만 고친다(테스트 계획 5절). 이용약관·환불 정책 시험은 그대로다.
- 명시적 제외 (non-goals): 약관 판 본문 파일(`KR.ko.json` 등 `apps/web/i18n/legal/<국가>.<언어>.json`) 고치기, 이용약관·환불 정책 판 바꾸기, 앱 안 개정 공지 화면(ADR-0020 2절), 법무 검토(운영자, TASK-9).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 약관 인수 TC(KR.ko 판 환불 정책·이용약관, 「이전 판」 접힘 Key), 약관 판 고르기 시험, `open-step-terms.json`·`open-step-legal.json`.

## 3. 의존성

- 선행 task: TASK-0m, TASK-10(재진입 판 TC-result-expectation-gap-029 를 ko·en 통과 조건으로 다시 쓴다)
- 외부 자원·결정: global-launch 의 공통 영어 판 약관 코드(`GLOBAL.en` 판 고르기, `GLOBAL.en.json`)가 main 에 머지되고 epic root 가 그것을 담은 뒤에 시작한다(ADR-0020 2절 「작업 대기」, Q-result-expectation-gap-28). 한국어 판만 먼저 머지하지 않는다. UX-result-expectation-gap-04 3절 문구(INDEX N절 상류 확인 요청 3, N절 소절로 채워짐), 처리방침이 있는 약관 판 목록과 켠 로캘(상류 확인 요청 2). 문구가 법무상 충분한지는 배포 전 운영자 확인(TASK-9)이다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-029 가 TASK-0a 대응표의 개인정보처리방침 판마다 통과한다.
- [ ] V2 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD -- 'apps/web/i18n/legal/*.*.json'` 이 비어 있다(약관 판 본문 파일 무변경). `result-reaction-privacy.json` 의 ko·en 값과 UX-result-expectation-gap-04 3절 표의 대조표(출처 줄 포함)가 PR 본문에 있다.
- [ ] V3 [integration]: open-to-unlock 약관 인수 TC 와 기존 약관 페이지 시험이 이 PR 에서 green 이다. 고친 기존 시험이 있으면 개인정보처리방침 개정일·지난 판 줄뿐이라는 diff 요약을 PR 본문에 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 처리방침 항목과 반응 저장은 같은 운영 배포로 나간다(ADR-0020 2절 배포 순서 3). 이 task 는 epic root 머지까지이고 배포는 사람이 체크리스트대로 한다.

### 처리방침 항목 문구 (2026-11-01 대화 세션이 승인본에서 옮김)

INDEX N절 상류 확인 요청 3 의 답이다. 출처는 Product `epics/result-expectation-gap/ux/screens/UX-result-expectation-gap-04.md` 3절이다. 지금 파일의 blob `67571267a2226f7e4b7c94c5771624b63a3c287a` 이 brief.md 5.4 의 승인 blob 과 같다. 아래 값을 그대로 `result-reaction-privacy.json` 의 ko·en 값으로 쓰고 V2 대조표의 출처 줄에 이 소절을 적는다. 2절의 "사람이 그 표를 PR 에 주기 전에는 blocked" 조건은 이 소절로 채워졌다.

원문 머리말: ko 는 한국어 판 정본이고 처리방침의 기존 합니다체를 따른다. en 은 UXDR-0013 규칙대로 뜻을 옮긴 영어 판 정본이다. 그 밖의 지원 언어 판은 같은 규칙으로 옮긴다(켠 로캘 범위는 상류 확인 요청 2 와 TASK-0a 대응표를 따른다).

| 자리 | 문구 |
|---|---|
| 항목 제목 | 결과 반응 기록 |
| 항목 제목(en) | Result reaction records |
| 모으는 항목 | 모으는 항목: 결과 아이디, 반응 항목 키, 고른 값(맞다 또는 아니다), 저장 시각 |
| 모으는 항목(en) | What we collect: result ID, reaction item key, your answer (That's me or Not me), and the time it was saved |
| 쓰는 목적 | 쓰는 목적: 결과 문장이 이용자에게 맞는지 살펴 결과 계산과 문장을 고치는 데 씁니다. |
| 쓰는 목적(en) | Why we use it: to check whether result sentences fit our users and to improve how results are calculated and written. |
| 보관 기간 | 보관 기간: 결과를 지우면 그 결과의 반응 기록도 함께 지웁니다. 고른 답을 다시 눌러 지운 반응 기록은 그때 바로 지웁니다. |
| 보관 기간(en) | How long we keep it: when you delete a result, we delete its reaction records too. If you tap your answer again to remove it, we delete that record right away. |

- 문구가 법무상 충분한지는 이 task 가 정하지 않는다. 배포 전 운영자 확인(TASK-9)이다.

### 영어 판 처리방침 대기 (2026-11-01 사람 답)

- 두 번째 막힘(`tc_mismatch`)은 영어 약관 판이 모두 초안이라 영어 처리방침이 404 여서 TC-result-expectation-gap-029 의 영어 판이 red 인 것이다. 한국어 판은 통과했다(PR #278).
- Q-result-expectation-gap-28 답은 "영어 판 열릴 때까지 대기"다. 시험 범위를 줄이지 않는다. global-launch 로 영어 처리방침 판이 열리고 epic root 가 그 위로 다시 따진 뒤 이 task 를 todo 로 되돌린다. 그 전에는 blocked 로 둔다. PR #278 은 draft 로 둔다.

### S4a 재계획 (2026-11-02, ADR-0020 S3 재진입 판)

- ADR-0020 2절 「작업 대기」 와 재진입 판 테스트 계획 TC-029 가 위 「영어 판 처리방침 대기」 의 사람 답을 설계로 옮겼다. 이 task 는 TASK-10 뒤에 시작한다. TASK-10 은 global-launch `GLOBAL.en` 판 코드가 epic root 에 든 뒤 TC-029 를 ko·en 둘 다 통과 조건으로 다시 쓰고 `en` 문맥을 `isGlobalLaunchEnabled` 모듈 대체로 만든다.
- 재개 조건: TASK-10 이 done 이고 epic root 에 `GLOBAL.en.json` 이 있다. 그때 PR #278 브랜치를 epic root 위로 다시 올리고 todo 로 되돌린다.
- `en` 은 공통 영어 판 `GLOBAL.en` 의 개인정보처리방침이다. 항목을 그리는 코드는 로캘 `en` 이 켜졌는지 따로 읽지 않는다(ADR-0020 2절 그리는 곳). V1 의 "TASK-0a 대응표의 개인정보처리방침 판마다" 는 `ko` 판 목록과 `GLOBAL.en` 이다. `MY.en`·`SG.en`·`PH.en` 이 그때도 draft 면 화면에 나가지 않으므로 대상이 아니다.
- 개정일·지난 판 처리는 `GLOBAL.en` 판에도 같은 규칙이다. 그 판에 개정일 표시가 없으면 PR 본문에 적는다.

### blocked 사유 (2026-11-01)

멈춘 이유: 워커가 task 명세의 빈 곳 때문에 멈췄다 (`spec_gap`)
재개 조건: task 명세를 보강한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=spec_gap · 워커가 적은 이유: 멈춘 이유: TASK-7 의 처리방침 항목 문구(UX-result-expectation-gap-04 3절 ko·en 표, INDEX 상류 확인 요청 3)가 brief·epic root 어디에도 없고 명세가 그 값이 오기 전 blocked 를 지시함 · 세션 3626b3f1-927a-4364-9279-c404cbf79cdb · 기록: ultra_run_one (2026-11-01)

### blocked 사유 (2026-11-01)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #278 · head b592d95 · tests: {"assigned": ["TC-result-expectation-gap-029"], "counts": {"TC-result-expectation-gap-029": {"run": 1, "skipped": 0}}, "expected": {"TC-result-expectation-gap-029": 1}, "load_errors": [], "mismatch": [], "mode": "tc", "red": ["TC-result-expectation-gap-029"], "signed": []} · 검증: sdlc_task_verify (2026-11-01)
