# context TASK-23 — 결과 공유 보조 버튼 글자색의 ADR 절·화면 명세 줄과 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 2026-11-14 S3 재실행 판의 원문 사본이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 721ae2f5368c943b7d6ff5949a5c1712fcf1f265 | 2.1 결과 본문 밖 뒤쪽 문단(아래 2절) |
| epics/epic-20261104/ux/screens/UX-epic-20261104-03.md | 0651c57f695abe2e1e49ba4ed931555b41e36fb0 | default 절 96·97줄(아래 3절) |
| decisions/uxdr/0022-result-type-first-guide-card.md | cf0d87d49bfcbb6918e1c737d8811530a206fc44 | N절 2026-11-14 줄 요지(아래 3절) |
| epics/epic-20261104/test-plan.md | 5bfb251640aaedae460152b9eee444a10b9ba2ad | TC-008(아래 4절), TC-034 는 `context/TASK-21.md` 2절, TC-047 측정 범위는 `context/TASK-22.md` 4절 |

## 2. ADR-0029 2.1 원문(결과 본문 밖 뒤쪽)

「결과 본문 밖 뒤쪽. `result_body` 다음에 다음 행동 덩어리 `ux.epic_20261104.03.next_actions`(첫 자식 「궁합 보러 가기」 `match_button` → 지금 결과 공유 상자 → 지금 그룹 자리), 그 다음 지금 「이 결과 지우기」 다. `match_button` 만 주 버튼 꼴(주 행동 색 바탕 클래스)이고 공유·그룹은 보조·테두리 버튼 꼴이다(AC-epic-20261104-008). 결과 공유 상자 보조 버튼 「공유」 의 글자색은 gold 가 아니라 gold-soft 테마 변수다(보조 버튼 면 gold 15% + card 위 6.08:1, gold 는 4.24:1 로 미달. UX-epic-20261104-03 default, NFR-epic-20261104-01). 초대 링크 상자·궁합 보내기 상자 보조 버튼과 같은 클래스를 쓴다. …」

## 3. 화면 명세·UXDR

UX-epic-20261104-03 default 절:

- 「결과 공유 상자의 보조 버튼 「공유」 글자는 gold-soft 다(보조 버튼 면 위 6.08:1). gold 글자를 그 면(gold 15% + card)에 얹으면 4.24:1 로 본문 4.5:1 에 못 미쳐 NFR-epic-20261104-01 을 어긴다(DESIGN.md 색 역할 표·U-15). 시안(`.bs`)이 이미 이 색이고 초대 화면 링크 상자·궁합 보내기 상자의 보조 버튼과 같다.」
- 「이 화면의 글자·바탕 짝은 DESIGN.md 잰 대비 표에서 합격인 짝만 쓴다. 옅은 면(peach·lilac·gold 8~15%) 위에 gold 글자를 두지 않고 글자에 불투명도를 걸어 흐리게 하지 않는다(NFR-epic-20261104-01).」

UXDR-0022 N절 2026-11-14 요지: S5 서명이 짚은 대비 미달(공유 단추) 때문에 UX-epic-20261104-03 에 결과 공유 상자 보조 버튼 글자를 gold-soft 로 적었다. 보내기 상자·초대 링크 상자와 같은 색이고 시안이 이미 그 색이다. 순서·카드·보내기 상자·토큰은 바뀌지 않았다.

S4a 가 본 지금 값(epic root, 2026-11-14): `apps/web/components/ShareBar.tsx` 70행 `ShareBar` 「공유」 버튼 `bg-[var(--color-gold)]/15 … text-[var(--color-gold)]`. 같은 파일 193행 `MatchShareBox` 카카오 버튼은 `bg-[var(--color-gold)]/15 text-[var(--color-gold-soft)]` 로 이미 맞다.

## 4. TC 원문

### TC-epic-20261104-008 다음 행동에서 주 버튼 꼴은 「궁합 보러 가기」 하나다
verifies: AC-epic-20261104-008; oracle: integration

- 전제: P1 결과, 만든 브라우저·다른 브라우저, 사지 않음·산 결과.
- 동작: `03.next_actions` 안의 모든 `a`·`button` 의 class 토큰을 읽는다. `PRIMARY_BUTTON_CLASS` 를 공백으로 나눈 토큰 집합을 만든다.
- 관측 결과: `PRIMARY_BUTTON_CLASS` 가 비지 않았다. 토큰 집합을 모두 가진 요소가 정확히 1개이고 그것이 `03.match_button` 이며 그 글이 「궁합 보러 가기」 이고 `next_actions` 의 첫 자식이다. 결과 공유·그룹 자리 요소는 그 토큰 집합을 모두 갖지 않는다.

TC-008 시험 파일은 `integration_test/acceptance/epic-20261104/task5-result.test.ts`(TASK-0p 작성)다.
