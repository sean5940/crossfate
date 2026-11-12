<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-12
last-reviewed: 2026-11-12
status: todo
epic-key: epic-20261104
task-id: TASK-5
deps: [TASK-0m, TASK-1]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-epic-20261104-001, REQ-epic-20261104-002, REQ-epic-20261104-003, REQ-epic-20261104-004, REQ-epic-20261104-005, REQ-epic-20261104-006, REQ-epic-20261104-007, REQ-epic-20261104-008, REQ-epic-20261104-009, REQ-epic-20261104-012, REQ-epic-20261104-013, REQ-epic-20261104-025, REQ-epic-20261104-026, REQ-epic-20261104-036, REQ-epic-20261104-038, UX-epic-20261104-03, UX-epic-20261104-07]
tested-by: [TC-epic-20261104-001, TC-epic-20261104-002, TC-epic-20261104-004, TC-epic-20261104-005, TC-epic-20261104-006, TC-epic-20261104-007, TC-epic-20261104-008, TC-epic-20261104-009, TC-epic-20261104-010, TC-epic-20261104-011, TC-epic-20261104-013, TC-epic-20261104-014, TC-epic-20261104-028, TC-epic-20261104-029, TC-epic-20261104-040, TC-epic-20261104-042]
decided-by: [ADR-0029, UXDR-0022]
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/context/TASK-5.md
  - .planning/epics/epic-20261104/context/TASK-1.md
  - .planning/epics/epic-20261104/context/TASK-0a.md
  - .planning/epics/epic-20261104/context/TASK-0d.md
related: []
supersedes: null
superseded-by: null
---

# TASK-5: 결과 화면을 유형 → 운세 요약 → 유료 안내 자리 → 세 묶음 접힘 목록 → 반응·시기 특징 순서로 조립해 result_section_open 을 보내고, 잠긴 궁합 화면을 유형 카드 → 잠긴 점수 → 안내 카드 → 보내기 상자로 그려 보내기 이벤트를 단다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0029 2.1·2.2·2.3(배치)·2.8·2.12(결과·궁합 줄), UXDR-0022, 화면 명세 UX-epic-20261104-03·07(원문 사본 `context/TASK-5.md` 2~5절, 진입 부품은 `context/TASK-1.md` 2절).
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과 화면 첫 화면에 유형 그림·이름이 오고, 사지 않은 판매 판에는 결제 칸 없는 안내 카드와 고정 구매 막대가 상품별 결제 화면을 연다. 접힌 구획은 「나는 어떤 사람」·「시기」·「더 보기」 소제목 아래 놓이고 처음 펼친 것은 절반 미만이다. 다음 행동의 주 버튼은 「궁합 보러 가기」 하나다. 잠긴 궁합 화면에서 보내기 상자로 지금 궁합 주소를 보낸다. 구획 펼침과 보내기 상자 보기·누름이 GA4 에 남는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - 결과: `apps/web/server/result-view/{assemble,section-groups}.ts`(조립·구획 키·묶음·처음 펼침·제목·유형 해설 주소 몸체), `apps/web/components/result-layout/{ResultBody,ResultHeader,NextActions,FoldedSectionList}.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx`(지금 결제 구획·`paid_checkout_entry`·「상세 리포트」 눈썹·「무료로 이미 본 것」 접힘·결과 화면 `checkout_view` 를 걷고 안내 카드·고정 구매 막대를 놓는다. 영문 대문자 라벨 `CROSSFATE` 를 빼거나 로캘 브랜드 글자로 — copy-review H3 행), `LuckDeepEntry` 를 `luckDeepCheckoutTarget` 주소로 잇기, 산 결과 `ReportArea` 의 누구나 열기 고지와 열어보기 버튼 사이 요소 걷기(문장은 TASK-1 의 해요체 판 메시지를 읽는다), `apps/web/i18n/epic-20261104-result.json`(resultSectionGroups·resultHeader·match.* 값, ko·en).
  - 궁합: `apps/web/components/match/LockedMatchBody.tsx`, `apps/web/app/[locale]/match/[id]/page.tsx`(잠긴 판 배치, 안내 카드 `'07'`·고정 구매 막대, 머리 영문 눈썹 빼기), `apps/web/components/ShareBar.tsx` 의 `MatchShareBox`·`matchShareUrl`(연 궁합 공유 상자와 같은 부품·같은 Key).
  - 시험 도움 `apps/web/test-support/epic-20261104/{match,screens}.ts`: `lockedMatchPageElement`, `observeGuideEntryForTest`, `screenTextForTest`(아홉 화면을 지금 route 로 렌더해 글을 모은다. `fetchOgImageForTest`·`streamRouteForTest` 는 다른 task 몫이라 손대지 않는다).
  - 같은 PR 에서 고칠 비인수 시험(ADR-0029 2.9 「기존 타입에 더하는 필수 칸」, ADR-0030 7절 PR 묶음): `assembleResultBody`·`ResultBody`·`FoldedSectionList`·`result-page-element`·`LuckDeepEntry` 를 단언하는 `apps/web/**/__tests__` 시험(통째 비교는 단언하던 칸만 `toMatchObject`, `sections` → `groups`, 옛 Key `paid_checkout_entry` 는 `guide_button` 으로. 기대값과 뜻은 그대로), `scripts/smoke.mjs` 의 결과 화면 Key·순서 기대값.
- 명시적 제외 (non-goals): 결제 화면·법 고지·영수증·진입 부품 몸체(TASK-1), 유형 그림 파일과 그림 주소(TASK-3), 기존 문구 키 값의 해요체 고침(TASK-4), 불러오는 중 `loading.tsx`(TASK-6. 문구 값 `match.loading` 은 이 task 가 채운다), 결과 계산·유형 키·궁합 판정, `package.json`, 인수 시험 경로.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): `paid_slot` 이 운세 요약 바로 다음(AC-result-expectation-gap-006), 구획 본문이 처음 HTML 에 있는 것과 오프라인 펼침, 반응 묶음·시기 특징의 안 모양, 접힘 밖 덩어리 수 상한(넷), `result_view`·`result_section_view` 이벤트, 결과 공유·그룹 자리의 마크업·Key·동작, 연 궁합 배치.

## 3. 의존성

- 선행 task: TASK-0m(진입 웨이브 머지), TASK-1(`PurchaseGuideCard`·`StickyBuyBar`·`premiumCheckoutPath`·`luckDeepCheckoutTarget`·`getGuideCardMessages`·`checkoutPageElement`·해요체 법 고지 메시지를 이 task 의 TC 가 쓴다)
- 외부 자원·결정: 앞 에픽 AC 넷의 CR(테스트 계획 N절 3)은 이 task 를 막지 않는다. 그 AC 를 보는 앞 에픽 인수 시험은 CIC-0002 에서 red 로 남고 TC-034 가 S5 에서 본다.

## 4. 검증 기준

- [ ] V1 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).
- [ ] V2 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result` 에서 TC-epic-20261104-001·002·004·006·008·013 이 통과한다(덩어리 순서·h1 하나·유형 해설 링크·처음 펼침·주 버튼 하나·산 결과 고지 다음 버튼).
- [ ] V3 [integration]: `corepack pnpm test integration_test/acceptance/epic-20261104/task5-entry` 에서 TC-epic-20261104-009·010·011·014·028 이 통과한다(두 화면 안내 카드에 결제 칸 없음, 카드·막대가 그 상품 결제 화면을 열고 결제 대행 요청 0, 판매가 꺼진 판, 잠긴 궁합 덩어리 순서).
- [ ] V4 [widget]: `corepack pnpm test test/acceptance/epic-20261104/task5-` 에서 TC-epic-20261104-005·007·029·040·042 가 통과한다(묶음 소제목과 누름·키보드 펼침, 오프라인 펼침 요청 0, 보내기 상자 주소·수단·실패 표시, `result_section_open` 구획마다 한 번, 보내기 상자 이벤트).
- [ ] V5 [static]: `rg -n "paid_checkout_entry" apps/web/app apps/web/components` 가 0줄이고 `rg -n "CROSSFATE" apps/web/app/\[locale\]/result/\[id\]/page.tsx` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`scripts/smoke.mjs` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 시험 파일 머리 문구 단언은 `assertResultCopy`(이 task)와 `assertGuideCardCopy`(선행 TASK-1)만 부른다(INDEX 3절).
- TC 열여섯을 한 task 가 받는 까닭: 결과 화면과 잠긴 궁합 화면이 같은 안내 카드·막대 배치와 같은 시험 도움(`observeGuideEntryForTest`·`screenTextForTest`)을 써서 나누면 같은 파일을 두 task 가 고친다.
- device_manual TC-epic-20261104-003(결과 화면 첫 화면에 유형 그림·이름)은 S5 에서 사람이 잰다. 화면 batch 를 끝낼 때 `ui-quality.md` 5절 순서로 375·1280 폭을 한 번 찍어 PR 본문에 붙인다.
- 남은 위험: 앞 에픽 인수 시험(result-expectation-gap 001·003·007, e2-e3-54-23 의 timing_block 자리)이 이 PR 뒤 CIC-0002 에서 red 가 된다. CR 대상 넷은 CR 승인 뒤, 나머지는 하네스 시험 수정 경로가 고친다(INDEX N절).
