# context TASK-22 — 결제 미리보기 카드 글의 ADR 절·화면 명세 줄과 TC 원문

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 2026-11-14 S3 재실행 판의 원문 사본이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 721ae2f5368c943b7d6ff5949a5c1712fcf1f265 | 2.4 미리보기 카드 글 문단, 2.10 대비 검사 도구 문단(아래 2절) |
| epics/epic-20261104/ux/screens/UX-epic-20261104-04.md | 311c371749541487773e98515dcda9d3d90186a9 | 1절 대비 줄(아래 3절) |
| decisions/uxdr/0023-checkout-one-block-haeyo.md | c8c5ee6c43234cfa0af1146cff092ca41a235704 | N절 2026-11-14 줄 요지(아래 3절) |
| epics/epic-20261104/test-plan.md | 5bfb251640aaedae460152b9eee444a10b9ba2ad | TC-015·016(아래 4절), TC-049 는 `context/TASK-21.md` 2절, TC-034 는 같은 파일 2절, TC-047 측정 범위(아래 4절) |

## 2. ADR-0029 원문

2.4 결제 화면, 미리보기 카드 글 문단:

「미리보기 카드 글(제목·`preview_desc`·리포트 첫 장 일부)은 card 바탕 위 text·muted 테마 변수를 불투명 그대로 쓴다. 글자나 그 부모에 `opacity`·색 투명도 꼴 클래스(`text-*/60` 류)를 걸지 않고 글자 위에 그라데이션 가림 요소를 덮지 않는다. 대비 검사(2.10)는 가려진 글자도 글자로 재기 때문이다. 미리보기 끝은 문장 단위로 잘라 끝낸다. 카드 안에 gold 글자를 옅은 면(peach·lilac·gold 8~15%) 위에 얹지 않는다(UX-epic-20261104-04 1절 대비, UXDR-0023 N절). 결과 화면 결제 구획에서 옮겨 온 미리보기 마크업의 색 클래스가 이와 다르면 내용은 두고 색 클래스만 바꾼다. 시그니처(`preview.excerpt`)는 그대로다.」

2.4 상자 안 상자 없음 문단(그대로 지킨다):

「상자 안 상자 없음. 테두리나 바탕이 있는 요소(미리보기 카드, 구매자 입력 칸, 고지 띠, 결제 버튼)는 서로를 담지 않는다. 판정은 `isBoxedElement`(Tailwind 클래스 꼴: 0 이 아닌 `border`·`border-<쪽>`·`ring`, `bg-*` 가운데 `bg-transparent` 밖)와 `boxedNesting(root)` 로 한다. jsdom 은 CSS 를 계산하지 않으므로 클래스로 판정한다. 인라인 `style` 로 테두리·바탕을 주지 않는다(AC-epic-20261104-015).」

2.10 대비 검사 도구 문단 발췌:

「… 이 규칙은 불투명도로 흐린 글자와 보조 버튼 글자도 센다. 그래서 결제 미리보기 글(2.4)과 공유 보조 버튼 글자색(2.1)은 이 도구가 0 을 낼 수 있게 정한 것이다. 미달이 있으면 종료 1 이다.」

## 3. 화면 명세·UXDR

UX-epic-20261104-04 1절 대비 줄:

「대비(NFR-epic-20261104-01): 미리보기 카드는 흰 card 바탕이고 안의 제목·설명·리포트 첫 장 일부는 text(14.74:1)나 muted(5.87:1)를 불투명 그대로 쓴다. 리포트 첫 장 일부를 흐리게 끝내려고 글자에 불투명도(`opacity`, 색 투명도 `/60` 류)를 걸거나 글자 위에 그라데이션 가림을 덮지 않는다. 대비 검사는 가려진 글자도 글자로 재서 미달로 센다. 미리보기 끝은 문장 단위로 잘라 끝내고 이어진다는 말은 미리보기 설명 문장이 맡는다. 카드 안에 gold 글자를 옅은 면(peach·lilac·gold 8~15%) 위에 얹지 않는다(DESIGN.md 색 역할 표·U-15). 결과 화면 결제 구획에서 옮겨 온 미리보기의 지금 색이 이 규칙과 다르면 내용은 두고 색만 이 규칙으로 바꾼다.」

UX-epic-20261104-03 default 절(결과 화면, 산 리포트 본문에도 닿는다): 「이 화면의 글자·바탕 짝은 DESIGN.md 잰 대비 표에서 합격인 짝만 쓴다. 옅은 면(peach·lilac·gold 8~15%) 위에 gold 글자를 두지 않고 글자에 불투명도를 걸어 흐리게 하지 않는다(NFR-epic-20261104-01).」

UXDR-0023 N절 2026-11-14 요지: S5 서명 SGN-epic-20261104-08(TC-epic-20261104-047 fail)이 결제 미리보기 글자색을 대비 미달로 짚었다. 화면 명세에 미리보기 카드 글의 불투명 규칙을 적었다. 순서·문구·Key·토큰 값은 바뀌지 않았다.

S4a 가 본 지금 값(epic root, 2026-11-14): `LuckChapterCard.tsx` 65행 `dt` `text-[var(--color-gold)]/80`, 68행 `dd` `text-[var(--color-text)]/85`, `MatchAxisCard.tsx` 30행 `text-[var(--color-gold)]/70`. `CheckoutScreen.tsx` 의 미리보기 제목(text)·설명(muted)은 이미 불투명이다. 합격 짝 대비 값(card 위): text 14.74:1, muted 5.87:1, gold-soft 7.52:1, gold 5.24:1(`impl/TASK-1.md` batch 7 과 화면 명세 수치).

## 4. TC 원문

### TC-epic-20261104-015 결제 화면이 한 덩어리 순서로 이웃해 있고 가격·제한 사실·동의 칸이 접힘 밖이다
verifies: AC-epic-20261104-014; oracle: integration

- 전제: `ko` 와 영어 문맥의 결제 화면이 있는 판. `checkoutPageElement({ product, subjectId, locale, now })` 를 luck-deep(P1 결과)·match-deep(잠긴 궁합) × `now` `T_OLD`·`T_NEW` 로 렌더.
- 동작: `CHECKOUT_BLOCK_ORDER` 의 Key 요소 문서 순서, `04.checkout_block` 안 여부, `restriction_sentence`·`consent_label`·`pay_button` 의 바로 다음 요소와 `nextElementSibling`, `04.price`·`restriction_sentence`·`consent_label` 의 접힌 영역 여부를 본다.
- 관측 결과: 렌더마다 Key 가 모두 1개씩 있고 `checkout_block` 안이며 문서 순서가 `CHECKOUT_BLOCK_ORDER` 와 같다(상품 정보·미리보기 카드 → 접힘 → 환불 정책 링크 → 제한 사실 → 동의 칸 → 결제 버튼). `CHECKOUT_BLOCK_ORDER` 가 AC 순서와 같은지(앞 두 Key 가 `product_info`·`preview_card` 이고 뒤 다섯이 접힘·환불 링크·제한 사실·동의 칸·결제 버튼 순)를 먼저 단언한다. 제한 사실의 다음 요소가 동의 칸이고 동의 칸(자손 `consent_checkbox` 를 건너뛴) 다음 요소가 결제 버튼이며 세 요소는 같은 부모의 이웃 형제다. 가격·제한 사실·동의 칸은 접힌 영역에 들지 않는다. `notice_fold` 를 펼치기 전 `withdrawal_notice` 는 접힌 영역에 든다.

### TC-epic-20261104-016 결제 화면의 환불 정책 링크가 하나이고 상자 안 상자가 없다
verifies: AC-epic-20261104-015; oracle: integration

- 전제: TC-epic-20261104-015 의 네 렌더(레이아웃 머리·바닥 포함 결제 route 전체). `notice_fold` 를 펼친 판도 렌더한다.
- 동작: `ux.epic_20261102.04.refund_link` 의 `href` 를 읽고 페이지 전체에서 같은 경로(쿼리·해시 뗀)로 가는 `a` 와 글에 「환불」 이 든 `a` 를 센다. `boxedNesting(document.body)` 를 부른다. 모든 요소의 `style` 속성에서 `border`·`background` 를 찾는다. 판정 함수를 견본으로 먼저 본다: `class="border rounded"`·`class="bg-card"`·`style="border:1px solid"` 는 상자, `class="border-0"`·`class="bg-transparent"`·class 없음은 상자가 아니다(`isBoxedElement`).
- 관측 결과: 환불 정책 페이지로 가는 링크가 1개이고 그것이 `refund_link` 다. 「취소·환불 정책」 글의 링크가 0개다. `boxedNesting` 이 빈 목록이다. 인라인 `style` 의 테두리·바탕이 0건이다. 견본 판정이 위와 같다. 거짓 통과를 막으려고 렌더한 `restriction_sentence`(고지 띠)와 `04.preview_card` 가 `isBoxedElement` 로 참인지 먼저 단언한다(클래스 판정이 실제 렌더의 상자를 본다는 확인). 펼친 판에서 접힘 안 `delivery_method`·`withdrawal_notice`·`anyone_opens_notice` 는 `isBoxedElement` 가 거짓이다(띠 칸 클래스는 `restriction_sentence` 하나에만 남는다, ADR-0029 2.4).

### TC-epic-20261104-047 측정 범위 확인(발췌, device_manual. S5 서명)

「axe `color-contrast` 가 미달로 셀 수 있는 두 자리를 측정표에서 따로 짚는다. ① 결과 화면 다음 행동 덩어리(`03.next_actions`)의 결과 공유 상자 보조 버튼 「공유」 글자(ADR-0029 2.1, gold-soft 이어야 한다) ② 결제 화면 두 상품의 `04.preview_card` 안 글(제목·`04.preview_desc`·리포트 첫 장 일부, ADR-0029 2.4). 두 자리가 검사 결과의 통과 노드나 미달 노드 가운데 하나로 나왔는지 적는다. 어느 쪽에도 없으면(요소를 못 찾았거나 검사에서 빠졌으면) 측정이 그 자리를 덮지 못한 것이라 실패로 본다.」
