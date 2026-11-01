<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: todo
epic-key: result-expectation-gap
task-id: TASK-7
deps: [TASK-0m]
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

- 선행 task: TASK-0m
- 외부 자원·결정: UX-result-expectation-gap-04 3절 문구(INDEX N절 상류 확인 요청 3), 처리방침이 있는 약관 판 목록과 켠 로캘(상류 확인 요청 2). 문구가 법무상 충분한지는 배포 전 운영자 확인(TASK-9)이다.

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-029 가 TASK-0a 대응표의 개인정보처리방침 판마다 통과한다.
- [ ] V2 [static]: `git diff --name-only origin/epic/result-expectation-gap...HEAD -- 'apps/web/i18n/legal/*.*.json'` 이 비어 있다(약관 판 본문 파일 무변경). `result-reaction-privacy.json` 의 ko·en 값과 UX-result-expectation-gap-04 3절 표의 대조표(출처 줄 포함)가 PR 본문에 있다.
- [ ] V3 [integration]: open-to-unlock 약관 인수 TC 와 기존 약관 페이지 시험이 이 PR 에서 green 이다. 고친 기존 시험이 있으면 개인정보처리방침 개정일·지난 판 줄뿐이라는 diff 요약을 PR 본문에 적는다.
- [ ] V4 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 처리방침 항목과 반응 저장은 같은 운영 배포로 나간다(ADR-0020 2절 배포 순서 3). 이 task 는 epic root 머지까지이고 배포는 사람이 체크리스트대로 한다.
