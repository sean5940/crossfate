<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: crossfate-s3-design-md
task-id: TASK-4
input-docs:
  - .planning/epics/crossfate-s3-design-md/brief.md
  - .planning/epics/crossfate-s3-design-md/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 나머지 공개 화면의 공통 틀·부품과 옛 부품 삭제

## 판정 요약

- **만드는 것**
  - 열린 언어를 스스로 읽는 화면 틀 `apps/web/components/ui/PageFrame.tsx`
  - 결과·궁합·초대·그룹·결제·약관·해설 화면의 `Patch`·`Button`·`Field` 배치
  - 옛 부품 `Paywall`·`StickyBuyBar`·`components/ui.ts`·calm 부품과 그 시험의 삭제
- **지금 판정할 것**
  - 앞 에픽 시험 16파일이 옛 화면을 고정한다. 6절 표에 케이스와 새 근거를 적었다.
  - 다시 뽑은 골든 106개를 엔지니어 PR 이 담아도 되는지 정한다. Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 그 경로가 있는지 확인하지 못했다.
- **기본 갈래로 진행한 것**
  - 고정 구매 줄은 지우고 결제 길은 같은 글과 링크의 조각과 버튼으로 남겼다(ADR-0078 2.2).
  - 그 언어에 없는 화면의 언어 링크는 그 언어의 첫 화면으로 간다. 그룹 화면과 기간 상품 결제가 여기에 든다.
  - `match-share-golden.test.tsx` 머리 주석은 다시 뽑지 말라고 한다. task 명세가 이 골든을 지목해 다시 뽑으라고 해서 명세를 따랐다.
- **남은 위험**
  - 그룹 화면과 참여 화면은 개발 서버에서 404 라 사진으로 못 봤다. 단계 스위치가 꺼진 탓으로 추정한다. 인수 시험으로만 봤다.
  - 결제 화면은 무료 열기라 결과로 돌아가 사진으로 못 봤다. 렌더 시험으로 봤다.
- **미결 사안**: 앞 에픽 시험 16파일의 수정은 QA 몫이다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 공통 틀과 언어 링크 | V1·V2·V4 | 그래프 파일이 없어 `git grep` 으로 봤다 | 따로 되돌려 본 기록 없음 | `apps/web/lib/i18n/__tests__/language-alternate.test.ts`, `apps/web/lib/copy/__tests__/brand-link.test.ts`, `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx`, `apps/web/components/global-launch/__tests__/usd-reference-pages.test.tsx` |
| 2 결과·궁합 화면 | V1·V3·V5 | 위와 같다 | 따로 되돌려 본 기록 없음 | `apps/web/components/__tests__/match-hero.test.ts`, `apps/web/components/__tests__/match-share-box.test.tsx`, `apps/web/components/result-layout/__tests__/LuckDeepEntry.test.tsx`, `apps/web/components/result-layout/__tests__/ResultBody.test.tsx`, `apps/web/server/result-view/__tests__/assemble.test.ts` |
| 3 결제 화면 | V1·V5 | 위와 같다 | 따로 되돌려 본 기록 없음 | `apps/web/components/premium/__tests__/checkout-initial-phase.test.ts`, `apps/web/components/premium/__tests__/checkout-path.test.ts`, `apps/web/components/premium/__tests__/checkout-wiring.test.tsx`, `apps/web/components/premium/__tests__/sale-checkout-form.test.tsx`, `apps/web/components/open-step/__tests__/notice-contrast.test.ts`, `apps/web/components/open-step/__tests__/premium-screens.test.ts`, `apps/web/components/paid-sale/__tests__/free-open-purchase-slots.test.tsx`, `apps/web/server/paid-sale/__tests__/paid-entry.test.ts` |
| 4 옛 부품 삭제 | V6·V8 | `git grep` 으로 옛 부품 참조 0줄 | 따로 되돌려 본 기록 없음 | `apps/web/lib/__tests__/uiTokens.test.ts`, `apps/web/lib/__tests__/freeOpenTerms.test.ts`, `apps/web/lib/design/__tests__/legacy-color-map.test.ts`, `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts`, `apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i3.test.ts`, `apps/web/test-support/__tests__/adr-0029-exports.test.ts`, `apps/web/test-support/__tests__/adr-0077-exports.test.ts`. `StickyBuyBar` 시험 둘은 대상 파일과 함께 지웠다 |

### 다시 뽑은 골든

`vitest -u` 로 106개를 뽑았다. 단언 코드는 고치지 않았다. 화면 본문 글은 그대로이고 틀의 서비스 이름·언어 고르기·메뉴 글만 늘었다.

| 경로 | 개수 |
|---|---|
| `test/acceptance/seo-geo-aeo/__golden__/` | 87 |
| `test/acceptance/fortune-calendar/__golden__/` | 18 |
| `test/acceptance/epic-20261220-i2/__golden__/match-share-box.free.html` | 1 |

### 앞 에픽 시험

2026-12-23 에 인수 시험 전체 2306건을 돌려 base `8a177fc7` 과 견줬다. 새로 실패한 것은 22건과 읽어 오지 못한 파일 하나다. 모두 아래 16파일 안에 있다. base 에서 실패하던 `golden-private.test.ts` 1건은 이제 통과한다. 시험은 QA 소유라 고치지 않았다. 1~15 는 낡은 단언만 잠시 바꾼 탐침에서 통과했고 탐침은 되돌렸다.

전체 실행 때 `reading-accuracy-calendar/regeneration.test.ts` 도 한 번 실패했다. 커밋하지 않은 파일이 있으면 실패하는 시험이다. 커밋한 뒤 다시 돌려 통과했다.

| 파일 | 케이스 | 옛 기대 | 새 근거 |
|---|---|---|---|
| 1 `integration_test/acceptance/epic-20261104/task1-checkout.test.ts` 268·274행 | TC-epic-20261104-016 4건 | 상자 안 상자가 없다 | 솔기 바탕과 구분선을 상자로 센다. 조각 안에 조각은 없다 |
| 2 `integration_test/acceptance/epic-20261104/task2-forms.test.ts` 99행 | TC-epic-20261104-022 2건 | 폼 앞 상자가 하나 이하다 | 틀의 언어 고르기 밑줄을 센다. `data-frame-chrome` 안을 뺀다 |
| 3 `integration_test/acceptance/epic-20261104/task5-entry.test.ts` 237행 | TC-epic-20261104-011 | 고정 구매 막대가 있다 | ADR-0078 2.2 가 지웠다. 안내 카드만 본다 |
| 4 `integration_test/acceptance/epic-20261116-i4/type-page-ux-key.test.ts` 152행 | TC-epic-20261116-i4-007 | 유형 페이지 Key 만 있다 | 틀의 Key 가 더해졌다. 틀 Key 를 뺀다 |
| 5 `test/acceptance/epic-20261102/golden-changed.test.tsx` 148·189~192행 | TC-epic-20261102-014 2건, TC-epic-20261102-040 2건 | 화면 글이 골든과 같다 | 틀과 머리의 서비스 이름을 빼면 같다 |
| 6 `test/acceptance/epic-20261102/golden-unchanged.test.tsx` 99~105·159·163행 | TC-epic-20261102-018 | 위와 같다 | 위와 같다 |
| 7 `test/acceptance/epic-20261116/regression.test.ts` | TC-epic-20261116-004 | 유형 페이지 본문이 옛 커밋과 같다 | 틀과 서비스 이름을 빼면 같다. 고칠 자리는 `integration_test/acceptance/epic-20261116/support/regression-after.ts` 43~48행 |
| 8 `test/acceptance/epic-20261116-i2/regression.test.ts` | TC-epic-20261116-i2-006 | 위와 같다 | 7과 같은 파일을 함께 쓴다 |
| 9 `test/acceptance/epic-20261116-i3/regression.test.ts` | TC-epic-20261116-i3-003 | 위와 같다 | 고칠 자리는 `integration_test/acceptance/epic-20261116-i3/support/regression-after.ts` 44~49행 |
| 10 `test/acceptance/global-reach-10k/body-overlap.test.ts` 126행 | TC-global-reach-10k-006 | 틀 문구가 `main > section:last-of-type` 이다 | 감싸는 요소가 늘었다. `fixtures/template-selectors.json` T07 을 `main section[data-cf-template]` 로 바꾼다 |
| 11 `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 425행 | TC-omikuji-draw-i2-013 | 이전 판 화면에 뽑기 글이 없다 | 틀 메뉴의 「오늘의 뽑기」 다. `data-frame-chrome` 안을 뺀다 |
| 12 `test/acceptance/open-to-unlock/checkout-block.test.tsx` 100행 | TC-open-to-unlock-059 | 다른 `data-*` 속성이 없다 | 공통 부품 표지 `data-ui` 를 허용한다 |
| 13 `test/acceptance/seo-geo-aeo/guide-components.test.tsx` 233행 | TC-seo-geo-aeo-024 | 위와 같다 | 위와 같다 |
| 14 `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts` 155행 | TC-result-expectation-gap-008 | 옛 커밋의 마크업과 같다 | class 만 다르고 글은 같다 |
| 15 `test/acceptance/result-expectation-gap-2/paid-slot-golden.test.ts` 136~138행 | TC-result-expectation-gap-2-003 | 위와 같다 | 위와 같다 |
| 16 `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx` 133행 | TC-epic-20261104-012 | `StickyBuyBar` 가 있다 | ADR-0078 2.2 가 지웠다. 부품이 없어 탐침은 못 했다. 파일을 지운다 |

### 도구 지적 비교

| 도구 | base | 이 가지 | 남은 것 |
|---|---|---|---|
| `aic-seo-static` | 10건 | 10건 | 목록이 같다. 화면이 동적 렌더라 정적 HTML 이 없다 |
| `aic-ui-lint` | 10건 | 3건 | `JagaeHero.tsx` 16·113행 caps_label, `pastel-tokens.ts` 13행 색. 모두 건드리지 않은 파일이고 뒤의 색은 `adr-0029-exports.test.ts` 가 고정한다 |

### 화면 배치 대조

공개 화면과 결과·궁합 화면을 폭 375·1280 과 375 어두운 판에서 찍었다. 모두 200 이고 가로 넘침과 콘솔 오류가 없었다. 사진은 리뷰 수정 전 커밋에서 찍었다. 그 뒤 화면 모양은 바뀌지 않았다.

- 결정 기록 (2026-12-23, 하네스): `integration_test/acceptance/epic-20261104/task1-checkout.test.ts`, `integration_test/acceptance/epic-20261104/task2-forms.test.ts`, `integration_test/acceptance/epic-20261104/task5-entry.test.ts`, `integration_test/acceptance/epic-20261116-i4/type-page-ux-key.test.ts`, `test/acceptance/epic-20261102/golden-changed.test.tsx`, `test/acceptance/epic-20261102/golden-unchanged.test.tsx`, `test/acceptance/epic-20261116/regression.test.ts`, `test/acceptance/epic-20261116-i2/regression.test.ts`, `test/acceptance/epic-20261116-i3/regression.test.ts`, `test/acceptance/global-reach-10k/body-overlap.test.ts`, `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts`, `test/acceptance/open-to-unlock/checkout-block.test.tsx`, `test/acceptance/seo-geo-aeo/guide-components.test.tsx`, `test/acceptance/result-expectation-gap/paid-slot-golden.test.ts`, `test/acceptance/result-expectation-gap-2/paid-slot-golden.test.ts`, `test/acceptance/epic-20261104/task1-sticky-buy-bar.test.tsx` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-7(PR #1094)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-7 -->

## N. Notes

- 리뷰에서 나온 둘을 고쳤다. 생년월일 폼의 `noValidate` 를 뺐고 기간 상품 결제의 언어 링크를 영어 첫 화면으로 보냈다.
- `paywall.stickyPrice` 문구 Key 는 쓰는 곳이 없다. `messages` 는 이 task 의 범위 밖이라 남겼다.
- `docs/diagrams/` 의 `match-flow`·`reading-flow`·`unlock-flow` 그림에는 `Paywall` 이름이 남아 있다. svg 를 다시 뽑아야 해서 두었다.
