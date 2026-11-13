<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: active
epic-key: epic-20261104
task-id: TASK-5
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-5.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-5 결과 화면을 유형 → 운세 요약 → 유료 안내 자리 → 세 묶음 접힘 목록 → 반응·시기 특징 순서로 조립해 result_section_open 을 보내고 잠긴 궁합 화면을 유형 카드 → 잠긴 점수 → 안내 카드 → 보내기 상자로 그려 보내기 이벤트를 단다

## 판정 요약

- 만드는 것: TASK-0a 가 남긴 스텁(구획 키·묶음·조립·머리·다음 행동·보내기 상자·잠긴 궁합 본문)을 채우고 결과 페이지와 궁합 페이지를 새 배치로 바꾼다. 결제 구획(`Paywall`·`OfferArea` 구매 버튼·옛 결제 진입 Key)은 두 화면에서 걷고 안내 카드와 고정 구매 막대로 대신한다. 시험 도움 함수 셋(`lockedMatchPageElement`·`observeGuideEntryForTest`·`screenTextForTest`)을 구현한다. 이 변경으로 깨지는 비인수 시험은 같은 PR 에서 고친다. batch 는 8개이고 화면 batch 는 2·3·4·6 이다.
- 지금 판정할 것: 아래 1~9번이다. 1~3번은 task·brief 와 다르게 가거나 task 2절 범위를 넘는 결정이다. 4~9번은 근거 없이 기본값으로 정한 결정이다.
  1. 「이 결과 지우기」 Key 가 없어 TC-001 은 이 task 만으로 통과하지 못한다(원문 위치: `integration_test/acceptance/epic-20261104/support/keys.ts` 의 `DELETE_KEY = null` 과 task V2). TC-001 의 `expect.soft(DELETE_KEY).not.toBeNull()` 은 값이 null 인 동안 늘 실패한다. 인수 시험은 QA 소유라 이 task 가 고치지 않고 Key 도 짓지 않는다. 레지스트리에 값이 생기면 `DeleteReading` 요소에 그 Key 를 다는 한 줄만 더하면 된다. V2 의 나머지 TC(002·004·006·008·013)는 이 task 안에서 통과시킨다.
  2. 고칠 비인수 시험이 task 2절 목록보다 넓다(task 2절 「같은 PR 에서 고칠 비인수 시험」 대비 V1). 결제 구획을 두 화면에서 걷으면 `components/global-launch/__tests__` 다섯 파일(`#paywall`·구매 버튼 단언)이 깨진다. `match-page-week-gate.test.ts`(그해 궁합 문장 다음 형제가 `Paywall`)도 깨진다. `test-support/paid-entry-flow.ts`(결과 페이지 트리에서 `Paywall` 을 찾음)와 그 시험과 `luck-deep-entry-flow.ts` 도 마찬가지다. 모두 V1(`corepack pnpm test --exclude '**/acceptance/**'`)에 들어서 안 고치면 V1 이 빨갛다. batch 7·8 에서 판매 문맥별 있음/없음의 뜻은 두고 단언 대상만 새 배치(안내 카드·결제 화면 링크)로 옮긴다. 이 목록은 조사 초기값이라 게이트가 더 드러내면 N절에 적고 승인을 다시 받는다.
  3. 그룹 자리를 접힌 구획(`group_area`)에서 다음 행동 덩어리로 옮긴다(brief 5.3 「다음 행동」과 ADR-0029 2.1). task 2절 「건드리면 회귀 나는 것」은 그룹 자리의 마크업·Key·동작을 말하므로 이 셋은 그대로 두고 자리만 옮긴다. 이에 맞춰 그룹 만들기 버튼의 장밋빛 채움 클래스를 테두리 버튼 꼴로 바꾼다(`GroupArea.tsx` 클래스만. 근거는 brief 5.3 「그룹 자리(지금 그대로 테두리 버튼 꼴)」 와 DESIGN.md 화면 규칙 2 「주 버튼 하나」). task 2절 영향 모듈에 없는 파일이지만 V5 경로 제한(`apps/web/**`) 안이다. `RESULT_SECTION_KEYS` 의 `group_area` 키는 지우지 않는다(허용 값 목록은 TASK-0a 소관).
  4. 성별 없이 만든 결과(P3)에도 안내 카드를 그린다. TC-001 이 P3 에서 `guide_card` 1개를 요구하고 TASK-1 문서의 `guideCardShown = !purchased && saleOpen` 과도 같다. 그런데 결제 화면(`checkout-page.tsx`)은 성별 없는 결과를 결과 화면으로 되돌려 보낸다. 그래서 그 결과의 카드 버튼은 눌러도 제자리로 돌아온다. 이번에는 `GenderPick`(성별 고르기)을 카드 아래에 지금처럼 두는 데서 멈춘다. 카드 버튼을 성별 고르기로 보내는 일은 결제 화면 쪽 결정이라 이 task 가 하지 않는다.
  5. 구획 id → 키 대응표(근거: `result-reading.ts` 의 구획 id 와 `domains.json`·`ui.json` 의 구획 제목과 brief 5.3 표). `personality_features`→`personality` / `domain_c`(애정운)→`love` / `domain_d`(직업운)→`work` / `domain_b`(재물운)→`money` / `year_fortune`(올해의 흐름)→`this_year` / `life_flow`→`life_flow` / `luck_flow`(10년 단위의 흐름)→`decade` / `domain_e`(운의 흐름)→`luck_flow` / `cautions`→`caution` / `lucky_items`→`luck_items` / `cross_compare`→`method` / `group_area`·`kept_deep` 은 그대로다. 코드 id `luck_flow` 와 키 `luck_flow` 가 서로 다른 구획을 가리켜 헷갈리기 쉬우므로 시험에 표로 고정한다.
  6. `FoldedSectionList` 의 옛 `sections` 입력 호환 분기를 남긴다. TASK-0a 주석은 이 task 가 지운다고 적었다. 그런데 그 분기를 부르는 시험(`test/acceptance/result-expectation-gap/folded-sections.test.tsx`)은 인수 시험이라 고치지 않는다. 지우면 구획 펼침(AC-004·005 는 그대로 서야 하는 줄)까지 TypeError 로 무너진다. 분기에 「인수 시험이 옛 입력을 부르는 동안 둔다」 한 줄을 더한다.
  7. 카카오톡 보내기. 소스에는 카카오 SDK 호출도 JS 키도 없다(`support/share.ts` 머리 주석). 기본값은 이렇다. `window.Kakao` 가 있을 때만 「카카오톡으로 보내기」 버튼을 그린다(마운트 뒤 판정이라 하이드레이션 안전). 누르면 `Kakao.Share.sendScrap({ requestUrl })` 를 부른다. SDK 는 이 task 에서 불러오지 않는다. 그래서 운영에서는 SDK 와 키가 들어오기 전까지 이 버튼이 안 보인다(brief 5.7 시안은 늘 보이는 버튼이라 다르게 간다). 근거는 없는 기능을 된다고 쓰지 않는다는 프로젝트 문구 규칙이다. SDK 로드와 `NEXT_PUBLIC_KAKAO_JS_KEY` 발급은 외부 자원이라 아래 미결 사안 표에 올린다.
  8. 연 궁합 보내기 상자는 지금 제목과 안내 줄(「다시 결제해야 해요」)을 그대로 두고 버튼 이름만 brief 5.7 표의 셋으로 맞춘다(`MatchShareBoxProps` 에 선택 칸 `note` 를 더한다). 클립보드 실패 처리는 지금 `ShareBar` 그대로 조용히 넘어간다. 그래서 TC-029 의 「두 화면 실패 표시가 같다」 는 둘 다 표시 없음으로 같아진다.
  9. 영어 판 안내 카드 시험. 시험 환경에서는 `isGlobalSalesOpen()` 이 꺼져 있어 `en` 이 `locale_closed` 가 되고 카드가 안 그려진다. TC-010 은 `en` 에서도 카드 주소를 요구한다. 그래서 `observeGuideEntryForTest` 가 호출 동안만 `getSaleContext` 를 판매 열린 문맥으로 바꿔 렌더한다(끝에서 되돌린다).
- 남은 위험: (가) 8개 batch 사이에 구 시험이 잠깐 빨갛다(batch 3·6 직후부터 batch 7·8 에서 복구. 머지 기준은 PR 전체 게이트다). (나) 앞 에픽 인수 시험 일부가 PR 뒤 CIC-0002 에서 red 가 된다(task N절). (다) `pickGender` 서버 액션이 새 결과로 `#paywall` 해시를 붙여 보내는데 그 요소가 사라진다(이동은 되고 앵커만 안 맞는다. 이 task 는 건드리지 않는다). (라) `smoke.mjs` 는 개발 서버가 있어야 돌아 이 task 안에서 실행 검증을 못 한다(정적 확인만 한다). (마) 첫 화면 375·1280 안에 유형·요약·카드 위쪽이 드는지는 device TC-003 이라 S5 에서 사람이 잰다. (바) `verify_gate_mapping.py` 는 `GATE_MAPPING=skipped`(형식 밖)다. task 파일의 V 줄이 `V1 [static]:` 꼴이라 스크립트의 V 항목 정규식이 못 읽었다. 판정을 한 것이 아니므로 통과로 세지 않고 4절을 손으로 대조했다. V1~V5 가 모두 있고 게이트 칸은 static·integration·unit·widget 뿐이며 `out-of-scope` 행은 없다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| TC-001 의 `DELETE_KEY` 가 null | QA(`support/keys.ts` 소유)와 화면 명세 디자이너(Key 레지스트리) | 「이 결과 지우기」 Key 한 줄 확정과 `DELETE_KEY` 값 교체. 이후 이 task 가 `DeleteReading` 에 그 Key 를 단다 |
| 카카오톡 보내기 SDK·JS 키 | 사업자·인프라(카카오 개발자 앱 키 발급과 배포 환경 값) | `NEXT_PUBLIC_KAKAO_JS_KEY` 값과 SDK 로드 위치(별도 task 나 배포 PR) 결정. 그 전에는 버튼이 안 보인다 |

## 1. 가정·전제

- A1. 영향 파일 경로는 모두 이 worktree 에서 읽어 확인했다. TASK-0a·TASK-1·TASK-14 가 머지된 base(`origin/epic/epic-20261104`)라 `PurchaseGuideCard`·`StickyBuyBar`·`premiumCheckoutPath`·`luckDeepCheckoutTarget`·`CheckoutScreen`·`getGuideCardMessages` 는 이미 있다. 이 task 는 그것들을 부르기만 한다. 진입 부품 몸체는 고치지 않는다.
- A2. 결제 화면은 모달·바텀시트·화면 안 펼침이 아니라 라우트(`/result/<id>/checkout`·`/match/<id>/checkout`)로 둔다. 결제 화면이 `checkout_view`·법 고지 판 고르기·구매자 칸을 한 곳에서 맡아야 결과 화면 첫 화면이 안내 카드 한 장으로 줄고(REQ-009) 카드·막대·`LuckDeepEntry` 가 같은 주소를 연다(ADR-0029 2.3 과 UXDR-0022 대안 C 폐기). 시안 헤더의 X 닫기는 근거로 쓰지 않았다.
- A3. 유료 안내 자리 판정 순서(`paidSlotInputOf`)는 이렇다. (1) 리포트 자리가 그려지는 갈래면 `report_area`. `getReportView` 가 `unchanged` 가 아니거나 무료 기간 기록 구매가 열린 상태가 여기에 든다. 결제 미확인(`unconfirmed`)도 지금 `ReportArea` 가 안내를 그리는 갈래라 여기에 센다. (2) 아니면서 한국어·영어 밖 언어이거나 `locale_closed` 면 자리를 뺀다(null). (3) 아니면서 판매 제안이 `sell` 이면 `guide_card`. 해외 원화 2,900원 판매도 카드가 되고 가격 글은 결제 화면과 같은 `formatPriceLine(offer, locale) ?? priceLabel` 이다. (4) 그 밖은 `sales_off`(지금 `OfferArea` 의 unavailable 마크업 그대로). 골든 `sales-off.json`(`en` 은 자리 없음 / `ko`+DE 는 자리 있음과 안내 키 `sale.ko.unavailableNotice`)과 같은 결과다.
- A4. `luckDeepEntryShown` 은 안내 카드를 그렸는지(`paidSlotContent === 'guide_card'`)와 같다. 진입 주소는 `luckDeepCheckoutTarget(locale, id).href` 하나다. `luckDeepEntryShownFor` 와 `luck-deep-checkout-href.ts` 는 export 를 그대로 두고 페이지는 더 부르지 않는다. 단위 시험이 단언 중이라 지우지 않는다(정리는 뒤 task).
- A5. 처음 펼침과 묶음은 `buildSectionGroups` 가 구획 전체 수로 한 번 정한다. 페이지가 `insertSectionAfter` 로 올해·남긴 판 구획을 끼운 뒤에도 묶음이 다시 만들어져야 한다. 그래서 `insertSectionAfter` 에 `groupMessages` 인자를 필수로 더한다(호출은 페이지와 시험 둘뿐이다).
- A6. 시기 특징과 반응 묶음은 `ResultBody` 가 지금처럼 모델에서 만든다. `afterSections` 칸은 TASK-0a 가 ADR 에 맞춰 둔 입구라 받으면 그것을 쓰고 null 이면 모델에서 만든다. 안 모양·항목·진입은 그대로이고 자리만 구획 목록 뒤로 간다.
- A7. 머리 `h1` 글은 `resultTitle(nickname, locale, fallback)` 이 `i18n/epic-20261104-result.json` 의 `resultHeader.titleWithName` 에서 만든다(ko `{nickname}님의 운세` / en `Your fortune, {nickname}`). 유형 풀이 링크 글과 다음 행동 주 버튼 글은 ADR 키 목록에 없다. 같은 JSON 에 `resultType.link` 와 `resultNext.matchButton` 을 더한다(ko 유형 풀이 보기·궁합 보러 가기 / en See your type·Check our match). 유형 slug 는 지금 페이지가 쓰는 `toSlug(typeBlock.name)` 이고 `typePagePath` 가 `publicPath(locale, '/type/' + slug)` 를 낸다.
- A8. `MatchShareBox` 의 `url` 칸은 origin 없는 공개 경로(`publicPath(locale, '/match/' + id)`)다. 컴포넌트가 마운트 뒤 `location.origin` 을 붙여 보내고 화면에 보인다. 서버와 브라우저의 첫 렌더가 같다. 보내는 글은 `matchShareUrl(origin, locale, matchId)` 와 같다.
- A9. brief 5.3·5.7 과 다르게 간 곳은 네 군데다. (가) 유형 카드의 한 줄 설명(`line`)은 brief 가 이름과 유형 이름만 말해 뺀다. (나) 카카오 버튼 조건부(판정 7). (다) 연 궁합 상자 제목·안내 줄 유지(판정 8). (라) 그룹 자리 이동(판정 3). 「프로젝트 DESIGN.md」 하위 절(brief 5.13)이 있으므로 화면 batch 는 그 사본(파스텔 토큰·장밋빛 버튼 하나·카드 안 카드 금지·영문 대문자 눈썹 금지)을 따른다. 색은 `globals.css` 테마 변수로만 부르고 리터럴 색을 새로 쓰지 않는다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/result-view/section-groups.ts` | 수정 | `resultSectionKeyOf`·`initiallyOpenSectionKeys`·`buildSectionGroups` 스텁을 채운다(판정 5) | read |
| `apps/web/server/result-view/assemble.ts` | 수정 | `title`·`typeBlock.href`·`paidSlotContent`·`stickyBuyBarShown`·`sectionGroups` 채움. `resultTitle`·`typePagePath` 채움. `paidSlotInputOf` 신설. `insertSectionAfter` 가 묶음을 다시 만듦 | read |
| `apps/web/i18n/epic-20261104-result.json` | 수정 | ko·en 빈 값 채움(묶음 소제목·머리·궁합 문구)과 `resultType.link`·`resultNext.matchButton` 추가 | read |
| `apps/web/server/result-view/__tests__/section-groups.test.ts` | 신규 | 키 대응·처음 펼침 경계·빈 묶음 빼기 단위 시험 | read |
| `apps/web/server/result-view/__tests__/assemble.test.ts` | 수정 | 새 필수 입력 채우기. 안내 자리 판정 순서·제목·유형 주소·묶음 단언 추가. 통째 비교는 단언하던 칸만 `toMatchObject` | read |
| `apps/web/components/result-layout/FoldedSectionList.tsx` | 수정 | 묶음 소제목(`h2`)·`section_group` 마크업·처음 펼침·`result_section_open`(구획마다 처음 한 번) | read |
| `apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx` | 수정 | 묶음·처음 펼침·이벤트 단언 추가 | read |
| `apps/web/components/result-layout/ResultBody.tsx` | 수정 | batch 2 는 묶음 모델로 구획 목록을 그림. batch 3 은 새 직계 자식 순서·유형 덩어리(그림 88px·이름·풀이 링크)·유료 안내 자리 갈래 | read |
| `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 수정 | 새 순서·묶음·안내 자리 갈래로 기대 순서 갱신(단언의 뜻은 같고 순서만 바뀐다) | read |
| `apps/web/components/result-layout/ResultHeader.tsx` | 수정 | `h1`(Key `03.result_title`) 하나. 영문 눈썹 없음 | read |
| `apps/web/components/result-layout/NextActions.tsx` | 수정 | `next_actions`: 궁합 주 버튼 → 공유 → 그룹. 시작 표시 감싸기. 막대 숨김 기준 `id` | read |
| `apps/web/components/result-layout/ux-key.ts` | 수정 | `paid_checkout_entry` 이름 정리(V5 의 rg 0줄) | read |
| `apps/web/app/[locale]/result/[id]/page.tsx` | 수정 | `Paywall`·`OfferArea` 구매 버튼·「상세 리포트」 눈썹·`checkout_view` 를 걷고 안내 카드·고정 구매 막대·머리·다음 행동으로 조립. `CROSSFATE` 제거 | read |
| `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 수정 | `CROSSFATE` 단언을 `03.result_title` 단언으로 | read |
| `apps/web/components/fortune-calendar/GroupArea.tsx` | 수정 | 그룹 만들기 버튼 클래스만 테두리 버튼 꼴로(판정 3) | read |
| `apps/web/components/ShareBar.tsx` | 수정 | `MatchShareBox`·`matchShareUrl` 구현. 결과용 `ShareBar` 와 `MatchShareState`·`MatchShareMethod` export 는 그대로 | read |
| `apps/web/components/match/LockedMatchBody.tsx` | 수정 | 본문 순서와 하위 부품(유형 카드·잠긴 점수 카드) | read |
| `apps/web/app/[locale]/match/[id]/page.tsx` | 수정 | 잠긴 판 배치(안내 카드 `'07'`·고정 구매 막대·보내기 상자). 영문 눈썹 빼기. 연 궁합 상자를 `MatchShareBox` 로 | read |
| `apps/web/components/__tests__/match-share-box.test.tsx` | 신규 | 보내기 상자 주소·수단·이벤트 순서·`navigator.share` 유무 단위 시험 | read |
| `apps/web/server/fortune-calendar/match-page-week-gate.test.ts` | 수정 | 「그해 궁합 문장 다음 형제는 결제 안내」 단언을 `LockedMatchBody` 의 `yearLine`·`paidSlot`(안내 카드) 쪽으로 옮김 | read |
| `apps/web/test-support/epic-20261104/match.ts` | 수정 | `lockedMatchPageElement` 구현(궁합 route 전체와 소유 쿠키 문맥) | read |
| `apps/web/test-support/epic-20261104/checkout.ts` | 수정 | `observeGuideEntryForTest` 구현 | read |
| `apps/web/test-support/epic-20261104/screens.ts` | 수정 | `screenTextForTest` 구현(아홉 화면). `streamRouteForTest`·`fetchOgImageForTest` 는 손대지 않음 | read |
| `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx` | 수정 | `#paywall` 수·구매 버튼 수 단언을 안내 카드·결제 화면 링크 단언으로 | read |
| `apps/web/components/global-launch/__tests__/en-paywall-pages.test.tsx` | 수정 | 영어 판 결제 폼(`#paywall`)과 `/checkout` 링크 없음 단언을 새 배치로 | read |
| `apps/web/components/global-launch/__tests__/usd-reference-pages.test.tsx` | 수정 | 가격 글을 읽는 위치를 안내 카드·결제 화면으로 | read |
| `apps/web/components/global-launch/__tests__/en-paywall-buyer-fields.test.tsx` | 수정 | 결과 페이지의 `#paywall` 폼을 채우던 시험을 결제 화면 폼으로 옮김 | read |
| `apps/web/components/global-launch/__tests__/sale-screens-sales-open.test.tsx` | 수정 | 판매 꺼진 영어 결과 단언을 확인하고 어긋나면 새 Key 로 | read |
| `apps/web/test-support/paid-entry-flow.ts` | 수정 | 결과 페이지 트리의 `Paywall` 대신 결제 화면 트리의 `CheckoutForm` prop 으로 결제창 요청을 만든다 | read |
| `apps/web/test-support/__tests__/paid-entry-flow.test.ts` | 수정 | 위 변경에 맞춘 입력과 기대(결제창 요청 값·상품·대상은 그대로) | read |
| `apps/web/test-support/luck-deep-entry-flow.ts` | 수정 | 판매 자리를 `OfferArea`·`Paywall` 에서 읽던 것을 안내 카드(`PurchaseGuideCard`)로 | read |
| `scripts/smoke.mjs` | 수정 | 결과·궁합 화면의 결제 구획 기대(`#paywall`·동의 칸·구매자 칸)를 「안내 카드 → 결제 화면 이동」 순서로 | read |

**손대지 말 것**: 인수 시험 경로와 그 `support/`(QA 소유). `PurchaseGuideCard`·`StickyBuyBar`·`checkout-path.ts`·`luck-deep-checkout-target.ts`·`CheckoutScreen`·`checkout-page.tsx`·`notice-style.ts`(TASK-1). `ReportArea.tsx`와 `OpenStepReport.tsx`는 읽어서 확인했다. 열기 전 고지 `<p>` 바로 다음 형제가 열어보기 `<button>` 이라 TC-013 이 이미 선다. 해요체 문장은 `i18n/open-step.json` 이 이미 낸다. `LuckDeepEntry.tsx` 는 주소를 페이지가 넘기므로 그대로 둔다. `ReactionList`·`TimingBlock` 안 모양과 `result_view`·`result_section_view` 이벤트와 결과용 `ShareBar` 마크업과 `luck-deep-checkout-href.ts` 와 `loading.tsx`(TASK-6)와 `package.json` 도 건드리지 않는다.

## 3. Commit 로드맵

batch 3·6 직후에는 구 시험 일부가 잠깐 빨갛고 batch 7·8 이 복구한다. 머지 기준은 PR 전체 게이트다. 화면 batch(2·3·4·6)는 끝낼 때 `ui-quality.md` 5절 순서로 375·1280 폭을 한 번 찍어 PR 본문에 붙인다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 구획 키·묶음·조립·제목·안내 자리 판정(서버·문구. 화면 아님) | `apps/web/server/result-view/section-groups.ts`, `apps/web/server/result-view/assemble.ts`, `apps/web/i18n/epic-20261104-result.json`, `apps/web/server/result-view/__tests__/section-groups.test.ts`, `apps/web/server/result-view/__tests__/assemble.test.ts` | 결함 종류 둘을 새로 쓴다. 경계값(`initiallyOpenSectionKeys` 의 n≤2 와 n≥3, 구획 0개 묶음 빼기)과 판정 순서(`paidSlotInputOf` 에서 `paidSlotContent`). 새 시험은 `section-groups.test.ts` 고친 시험은 `assemble.test.ts` 다. `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104 --only apps/web/server/result-view/__tests__/section-groups.test.ts` 와 같은 래퍼에 `--only` 로 `assemble.test.ts` 와 `apps/web/test-support/__tests__/adr-0029-exports.test.ts` |
| 2 | [화면] 세 묶음 소제목·처음 펼침·`result_section_open` | `apps/web/components/result-layout/FoldedSectionList.tsx`, `apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx`, `apps/web/components/result-layout/ResultBody.tsx`, `apps/web/components/result-layout/__tests__/ResultBody.test.tsx` | 화면 동작 판정(펼침 이벤트는 구획마다 처음 한 번이고 처음 펼친 구획은 안 보낸다)을 새로 쓴다. 고친 시험은 `FoldedSectionList.test.tsx`(묶음 `h2`·`aria-expanded`·이벤트 호출 수)와 `ResultBody.test.tsx`(빈 묶음 빼기)다. 래퍼 `--only` 로 두 시험과 `test/acceptance/epic-20261104/task5-result-widget.test.tsx` |
| 3 | [화면] 결과 본문 새 순서·유형 덩어리·유료 안내 자리(안내 카드·리포트·판매 안내) | `apps/web/components/result-layout/ResultBody.tsx`, `apps/web/components/result-layout/__tests__/ResultBody.test.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx`, `apps/web/components/result-layout/ux-key.ts` | 결과 본문 직계 자식 순서와 안내 자리 갈래는 `ResultBody.test.tsx` 가 받는다(판정 순서는 batch 1 시험이 받는다). 래퍼 `--only` 로 `ResultBody.test.tsx` 와 `integration_test/acceptance/epic-20261104/task5-result.test.ts`(TC-004·006·013 확인. TC-001·002·008 은 batch 4 뒤) |
| 4 | [화면] 머리 `h1`·다음 행동(궁합 주 버튼·공유·그룹)·고정 구매 막대 | `apps/web/components/result-layout/ResultHeader.tsx`, `apps/web/components/result-layout/NextActions.tsx`, `apps/web/components/fortune-calendar/GroupArea.tsx`, `apps/web/app/[locale]/result/[id]/page.tsx`, `apps/web/components/result-layout/__tests__/result-page-element.test.ts` | 화면 동작 판정은 acceptance TC-002·008 과 `result-page-element.test.ts`(제목 Key 단언)가 받는다. 래퍼 `--only` 로 `result-page-element.test.ts` 와 `task5-result.test.ts`(TC-001 은 `DELETE_KEY` 때문에 막히는 것이 정상이고 나머지는 통과)와 `apps/web/components/fortune-calendar/__tests__/group-ux-keys.test.tsx`(그룹 Key 그대로) |
| 5 | 시험 도움 셋 구현(시험 도움. 화면 아님) | `apps/web/test-support/epic-20261104/match.ts`, `apps/web/test-support/epic-20261104/checkout.ts`, `apps/web/test-support/epic-20261104/screens.ts` | 래퍼 `--only` 로 `integration_test/acceptance/epic-20261104/task5-entry.test.ts` 의 TC-009·010·011(결과 쪽)과 `apps/web/test-support/__tests__/adr-0029-exports.test.ts` |
| 6 | [화면] 잠긴 궁합 화면·보내기 상자 | `apps/web/components/ShareBar.tsx`, `apps/web/components/match/LockedMatchBody.tsx`, `apps/web/app/[locale]/match/[id]/page.tsx`, `apps/web/components/__tests__/match-share-box.test.tsx`, `apps/web/server/fortune-calendar/match-page-week-gate.test.ts` | 화면 동작 판정(공유 수단 호출 전 `match_share_click`·보내는 주소·`navigator.share` 유무)을 새로 쓴다. 새 시험은 `match-share-box.test.tsx` 고친 시험은 `match-page-week-gate.test.ts` 다. 래퍼 `--only` 로 두 시험과 `task5-entry.test.ts`(TC-009~014·028 전부)와 `test/acceptance/epic-20261104/task5-match-share.test.tsx`(TC-029·042) |
| 7 | 구 시험 갱신 1: 판매 화면(global-launch) 시험 다섯(시험. 화면 아님) | `apps/web/components/global-launch/__tests__/offer-area-pages.test.tsx`, `apps/web/components/global-launch/__tests__/en-paywall-pages.test.tsx`, `apps/web/components/global-launch/__tests__/usd-reference-pages.test.tsx`, `apps/web/components/global-launch/__tests__/en-paywall-buyer-fields.test.tsx`, `apps/web/components/global-launch/__tests__/sale-screens-sales-open.test.tsx` | 래퍼 `--only` 로 다섯 파일 각각. 판매 문맥별 있음/없음(스위치 끔·EU·영국은 없음 / 영어 US 켬은 있음)의 뜻이 그대로인지 diff 로 확인한다 |
| 8 | 구 시험 갱신 2와 연기 시험 스크립트(시험. 화면 아님) | `apps/web/test-support/paid-entry-flow.ts`, `apps/web/test-support/__tests__/paid-entry-flow.test.ts`, `apps/web/test-support/luck-deep-entry-flow.ts`, `scripts/smoke.mjs` | 래퍼 `--only` 로 `paid-entry-flow.test.ts`. 끝으로 래퍼 전체(`bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104`)로 V1 과 V5 를 본다 |

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 8 | static | 래퍼 전체(설치·단위 시험·타입 검사·린트·빌드. CIC-0001 명령). batch 1~7 의 단위 시험 갱신이 모두 들어간 뒤 한 번 돌린다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령). |
| V2 | 1, 2, 3, 4 | integration | `task5-result.test.ts`. 덩어리 순서와 `result_body` 직계 자식(TC-001. `DELETE_KEY` 가 null 인 동안 이 TC 만 막힌다). `h1` 하나와 글(TC-002). 유형 풀이 링크 `href` 와 유형 해설 렌더(TC-004. `screenTextForTest('type')` 는 batch 5). 처음 펼침 0.5 미만과 n=0~12(TC-006). 주 버튼 클래스 토큰 하나(TC-008). 산 결과 고지 바로 다음이 열어보기(TC-013) | `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result` 에서 TC-epic-20261104-001·002·004·006·008·013 이 통과한다(덩어리 순서·h1 하나·유형 해설 링크·처음 펼침·주 버튼 하나·산 결과 고지 다음 버튼). |
| V2 | 1, 3 | unit | `section-groups.test.ts`(키 대응 13개·모르는 id 는 던짐·n≤2 는 빈 목록 n≥3 은 `['personality']`·빈 묶음 빼기·구획 순서 유지)와 `assemble.test.ts`(`paidSlotInputOf` 순서·`paidSlotContent` 넷·제목·`typeBlock.href`·`insertSectionAfter` 가 묶음을 다시 만듦) | `corepack pnpm test integration_test/acceptance/epic-20261104/task5-result` 에서 TC-epic-20261104-001·002·004·006·008·013 이 통과한다(덩어리 순서·h1 하나·유형 해설 링크·처음 펼침·주 버튼 하나·산 결과 고지 다음 버튼). |
| V3 | 5, 6 | integration | `task5-entry.test.ts`. 두 화면 카드에 결제 칸 없음(TC-009). 카드 버튼 주소와 `opensScreen`(TC-010. `en` 은 판매 문맥을 열어 렌더). 카드·막대 네 조합의 `gatewayRequests` 0(TC-011). 판매가 꺼진 두 판의 결제 링크·막대 0과 골든(TC-014). 잠긴 궁합 네 덩어리 순서와 `share_title` 글(TC-028) | `corepack pnpm test integration_test/acceptance/epic-20261104/task5-entry` 에서 TC-epic-20261104-009·010·011·014·028 이 통과한다(두 화면 안내 카드에 결제 칸 없음, 카드·막대가 그 상품 결제 화면을 열고 결제 대행 요청 0, 판매가 꺼진 판, 잠긴 궁합 덩어리 순서). |
| V4 | 2, 6 | widget | `task5-result-widget.test.tsx`(TC-005 묶음 소제목과 누름·Tab+Enter 펼침. TC-007 오프라인 펼침 요청 0. TC-040 `result_section_open` 두 건과 `section` 키 하나)와 `task5-match-share.test.tsx`(TC-029 주소·수단·`navigator.share`·실패 표시. TC-042 관찰자 threshold 0.5·보기 한 번·누름 순서) | `corepack pnpm test test/acceptance/epic-20261104/task5-` 에서 TC-epic-20261104-005·007·029·040·042 가 통과한다(묶음 소제목과 누름·키보드 펼침, 오프라인 펼침 요청 0, 보내기 상자 주소·수단·실패 표시, `result_section_open` 구획마다 한 번, 보내기 상자 이벤트). |
| V4 | 2, 6 | unit | `FoldedSectionList.test.tsx`(펼침 이벤트 호출 수·처음 펼친 구획 무이벤트·표시를 먼저 바꾼 뒤 호출)와 `match-share-box.test.tsx`(`matchShareUrl`·복사·카카오·기기 공유 순서·이벤트 매개변수 키) | `corepack pnpm test test/acceptance/epic-20261104/task5-` 에서 TC-epic-20261104-005·007·029·040·042 가 통과한다(묶음 소제목과 누름·키보드 펼침, 오프라인 펼침 요청 0, 보내기 상자 주소·수단·실패 표시, `result_section_open` 구획마다 한 번, 보내기 상자 이벤트). |
| V5 | 8 | static | 정적 검사 둘이다. `rg -n "paid_checkout_entry" apps/web/app apps/web/components` 0줄(batch 3 에서 0이 된다)과 `rg -n "CROSSFATE" apps/web/app/\[locale\]/result/\[id\]/page.tsx` 0줄(batch 4). `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`scripts/smoke.mjs`·이 구현 문서 밖의 경로를 내지 않는다(batch 8 에서 최종) | `rg -n "paid_checkout_entry" apps/web/app apps/web/components` 가 0줄이고 `rg -n "CROSSFATE" apps/web/app/\[locale\]/result/\[id\]/page.tsx` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`scripts/smoke.mjs` 와 이 task 의 구현 문서 밖의 경로를 내지 않는다. |

device TC-003(결과 첫 화면에 유형 그림·이름)은 V 가 아니고 S5 에서 사람이 잰다. 화면 batch 2·3·4·6 뒤에 `ui-quality.md` 5절 순서로 375·1280 폭 스크린샷을 PR 본문에 붙인다.

## 5. 리스크·트레이드오프

- 리스크 1: 영향 폭이 task 2절 추정보다 크다. 결제 구획이 두 화면에서 빠지면 `global-launch` 와 `paid-entry-flow` 계열 시험이 `#paywall`·`Paywall` 에 기대고 있어 깨진다. 대응은 batch 7·8 을 따로 두고 단언 대상만 옮기는 것이다. 있음/없음의 뜻은 유지한다. 게이트가 더 드러내면 그 시험 경로를 N절에 적고 재승인을 받는다.
- 리스크 2: 공용 심볼 fan-in. graphify skip 사유는 이렇다. worktree 에 `.planning/graphify-out/graph.json` 이 없다(`get_neighbors` 가 graph.json not found 를 냈다). 대신 Grep 으로 센 값을 적는다. `assembleResultBody` 와 `insertSectionAfter` 는 호출처가 페이지 하나와 시험 `assemble.test.ts` 이고 인수 시험 `page-order.test.ts` 는 옛 입력으로 부른다. `FoldedSectionList` 는 `ResultBody` 하나와 시험이 호출하고 인수 시험 `folded-sections.test.tsx` 가 옛 `sections` 로 부른다(판정 6). `ShareBar` 는 결과 페이지와 궁합 페이지가 쓰고 `lib/analytics/events.ts` 가 `MatchShareState`·`MatchShareMethod` 를 type import 한다(export 이름은 바꾸지 않는다). caller 가 5 이하라 batch 분할은 호환 전략이 아니라 파일 수 한도 때문이다. 대조로 `ResultBody`(페이지와 시험 2곳)도 같은 방식으로 세었다.
- 리스크 3: 앞 에픽 인수 시험(result-expectation-gap 001·003·007 과 e2-e3-54-23 의 timing_block 자리 등)이 이 PR 뒤 CIC-0002 에서 red 가 된다. task N절이 이미 밝힌 위험이고 이 task 는 그 시험을 고치지 않는다.
- 리스크 4: jsdom 으로 페이지를 그리는 widget TC 는 페이지 트리에 async 서버 컴포넌트가 끼면 못 그린다. 이 task 가 더하는 `ResultHeader`·`NextActions`·`PurchaseGuideCard`·`LockedMatchBody` 는 동기 컴포넌트로 둔다. `StickyBuyBar`·`MatchShareBox`·`FoldedSectionList` 는 클라이언트 컴포넌트다.
- 리스크 5: TC-042 의 `[0.5]` 단언 때문에 고정 구매 막대가 보는 요소(안내 카드와 끝 요소)가 보내기 상자를 품으면 안 된다. 궁합 막대의 `hideWhenId` 는 보내기 상자 뒤 `tail` 하나에만 `id` 를 단다.
- 리스크 6: 서버와 브라우저의 문자열 일치. `MatchShareBox` 의 절대 주소·`navigator.share`·카카오 유무는 마운트 뒤 상태로만 정한다. 렌더 중 `crypto.randomUUID()` 같은 값을 숨은 입력으로 그리지 않는다.
- 리스크 7: 개인정보. 결과·궁합 주소에 생년월일을 넣지 않는다는 규칙과 이벤트 매개변수에 아이디를 싣지 않는 규칙을 지킨다(`result_section_open` 은 `section` 하나 / `match_share_*` 는 `state`·`method`). `/result/*`·`/match/*` 의 `robots` 는 건드리지 않는다.
- 리스크 8: 고정 구매 막대는 `IntersectionObserver` 가 없으면 안 그리고 서버 HTML 에도 없다. 그래서 `observeGuideEntryForTest` 의 `sticky` 는 렌더된 HTML 이 아니라 렌더 트리에서 `StickyBuyBar` 의 `href` prop 을 읽는다.
- 트레이드오프: 안내 자리 판정을 `paidSlotInputOf` 로 뽑으면 페이지가 한 줄 얇아진다. 대신 `assemble.ts` 가 `ReportView` 타입을 import 한다. 이미 `luckDeepEntryShownFor` 가 그 타입을 쓰고 있어 의존 방향은 그대로다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V2 unit 충족 · section-groups.test.ts·assemble.test.ts(래퍼 `--only` 셋, `GATE_PARTIAL_RESULT=green files=3`. adr-0029-exports.test.ts 포함)<br>V2 integration 미충족(예정) · 이 batch 검증 열에 배정 없음. 4절 V2 integration 은 batch 1~4 공통이라 화면 batch 3·4 뒤에 통과한다. 참고로 `task5-result.test.ts` 를 지금 돌리면 6개 모두 red(화면 미변경) | skip: `.planning/graphify-out/graph.json` 없음(`get_neighbors` 가 graph.json not found). Grep 으로 센 값: `insertSectionAfter` 시그니처 변경(인자 `groupMessages` 추가) caller 는 `result/[id]/page.tsx` 3곳과 `assemble.test.ts`. 이 호출 3곳은 batch 3 이 새 인자를 넘겨야 한다. `assembleResultBody` 입력·`resultTitle`·`typePagePath`·`resultSectionKeyOf` 시그니처는 그대로이고 `paidSlotInputOf` 는 신설이다 | 판별자 둘. (가) `initiallyOpenSectionKeys` 의 `>= 3` 을 `> 3` 으로 바꾸면 section-groups 시험의 경계 쌍·3개 펼침 시험이 red. (나) `paidSlotInputOf` 에서 언어 판정을 산 결과 판정보다 앞에 두면 결제 확인 전·무료 기간 기록 두 시험이 red(합쳐 5건 red 확인 뒤 되돌려 green) | - 테스트: apps/web/server/result-view/__tests__/section-groups.test.ts ← V2 — 케이스 9개 / 경계값 3·단위 변환 1·판정 순서 1·null 빈값 4·화면 동작 0<br>- 테스트: apps/web/server/result-view/__tests__/assemble.test.ts ← V2 — 새 케이스 16개 / 경계값 1·단위 변환 2·판정 순서 11·null 빈값 2·화면 동작 0 (기존 구획 끼우기 2개는 구획 id 를 조립이 만드는 값으로 바꾸고 인자를 채웠고 단언의 뜻은 같다)<br>- 테스트 이름: 제목 27개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 25개 = 케이스 25개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건(「자리」는 유료 안내 자리라는 화면 구역 이름으로만 썼다) |
| 2 | V4 widget 충족 · task5-result-widget.test.tsx(TC-005·007·040 통과)<br>V4 unit 충족 · FoldedSectionList.test.tsx(호출 수·처음 펼친 구획 무이벤트·표시 먼저)<br>V2 unit 일부 · ResultBody.test.tsx(빈 묶음 빼기). 래퍼 `--only` 셋 `GATE_PARTIAL_RESULT=green files=3`. 판정 6 확인으로 옛 입력 인수 시험 folded-sections.test.tsx 도 green<br>V2 integration 미충족(예정) · batch 3·4 뒤 | skip: export 시그니처 변경 없음(`FoldedSectionList`·`ResultBody` props 모양 그대로, 렌더 동작만 바뀜). graph.json 도 없다. 시험을 세우려고 `result/[id]/page.tsx` 의 `insertSectionAfter` 호출 3곳에 `groupMessages` 를 넘겼다(batch 1 이 바꾼 시그니처 맞춤, 파일은 batch 3·4 소관이라 batch 4 에 넣는다) | 판별자 둘을 함께 망가뜨렸다. (가) `flushSync` 를 빼고 상태만 바꿈 (나) 이벤트 조건에서 처음 펼침·이미 보냄 검사를 뺌. FoldedSectionList 3건·task5-result-widget TC-040 1건 red 확인 뒤 되돌려 green | - 테스트: apps/web/components/result-layout/__tests__/FoldedSectionList.test.tsx ← V4 — 새 케이스 5개 / 경계값 0·단위 변환 0·판정 순서 1·null 빈값 0·화면 동작 4 (기존 2개는 묶음 입력만 바꿨고 단언의 뜻은 같다)<br>- 테스트: apps/web/components/result-layout/__tests__/ResultBody.test.tsx ← V2 — 새 케이스 1개 / null 빈값 1 (모델에 `sectionGroups` 를 채우고 반응 요소 없음 선택자를 `ux.result_expectation_gap.03.` 앞머리로 좁혔다. 이 에픽 `03` Key 와 겹쳐서다)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개, 모두 V·결함 종류 대응. 이벤트 호출 단언 둘은 test-conventions 「분석 이벤트를 보낼지」 제외 항목에 걸리지만 구현 문서 4절 V4 unit 이 호출 수·무이벤트를 배정해 남겼다<br>- 주석 문체: 직역·의인화·자리 0건 |
| 3 | V2 unit 충족 · ResultBody.test.tsx(직계 자식 새 순서·안내 자리 세 갈래·자리 없음·유형 풀이 링크, 래퍼 `--only` green)<br>V2 integration 미충족 · task5-result.test.ts. TC-006 통과, TC-013 은 첫 단언이 batch 4 의 `result_title`·`next_actions` 를 요구해 batch 4 뒤 통과. TC-004 는 링크 글·`href`·`typePagePath` 단언까지 통과하고 마지막 「유형 해설 글에 유형 이름」 단언이 batch 5 의 `screenTextForTest` 스텁(빈 글)에서 red<br>V5 일부 · `paid_checkout_entry` 가 `apps/web/app`·`apps/web/components` 에서 0건 | 호출 없음: graph.json 없음(`get_neighbors` 가 graph.json not found). Grep 으로 셌다. `ResultBodyProps` 에서 `paidSlot` 을 뺐다(호출처 page.tsx·ResultBody.test.tsx 2곳, 둘 다 고침). `ResultElement01` 에서 `paid_checkout_entry` 를 뺐다(남은 호출 0) | 판별자: ResultBody 의 안내 자리 갈래에서 `guide_card`·`report_area` 가 고르는 칸을 맞바꿈 → 「세 갈래 가운데 그 갈래 하나만」 시험 red 확인 뒤 되돌려 green | - 테스트: apps/web/components/result-layout/__tests__/ResultBody.test.tsx ← V2 — 새 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 2 (직계 자식 순서 두 케이스는 ADR 이 바꾼 순서로 기대값을 옮겼고 자리 없음 케이스는 요약 다음 형제를 구획 목록으로 옮겼다. 렌더 도움은 `paidSlot` 대신 세 갈래를 받는다)<br>- 테스트 이름: 제목 6개 대조(새 3·고친 3), 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V·결함 종류 대응<br>- 주석 문체: 직역·의인화·자리 0건(「유료 안내 자리」 는 화면 구역 이름으로만 썼다) |
| 4 | V2 integration 미충족 · task5-result.test.ts. TC-002·006·008·013 통과. TC-001 은 `DELETE_KEY` 가 null 이라 `delete` 칸 수 단언에서 멈춘다(래퍼 출력이 40줄에서 잘려 칸 이름은 소거로 정했다. 같은 실행에서 `result_title`·`next_actions`·`guide_card`·묶음·반응 목록을 단언하는 TC 가 모두 통과). TC-004 는 batch 5 스텁 때문에 red(batch 3 칸과 같다)<br>V2 static 충족 · result-page-element.test.ts·group-ux-keys.test.tsx green<br>V5 일부 · `CROSSFATE` 가 결과 page.tsx 에서 0건<br>전체 게이트: 타입 검사·린트·빌드 green, 단위 시험 6파일 22건 red(batch 7·8 대상 offer-area-pages·en-paywall-pages·usd-reference-pages·en-paywall-buyer-fields·sale-screens-sales-open·paid-entry-flow). 후보 7파일만 돌린 실행도 6파일 22건 red 라 전체 red 와 같은 집합이다 | 호출 없음: graph.json 없음. Grep 으로 셌다. `NextActionsProps` 에 선택 칸 `matchNote`·`id` 를 더했다(호출처 page.tsx 1곳, 인수 시험은 `PRIMARY_BUTTON_CLASS` 만 읽는다). `resultTitle`·`typePagePath` 의 locale 인자를 `AppLocale` 에서 `SupportedLocale` 로 넓혔다(assemble.ts 안·assemble.test.ts·task5-result 인수 시험, ko·en 호출은 그대로 통과) | 판별자 둘을 함께 망가뜨렸다. (가) 머리 제목 `h1` 을 `h2` 로 (나) 다음 행동 첫 자식을 공유 상자로. TC-002·TC-008 이 새로 red(4건 red) 확인 뒤 되돌려 green | - 테스트: 미작성 — 머리 `h1` 하나와 다음 행동 주 버튼 하나는 인수 시험 TC-002·TC-008(integration)이 이미 판정한다. 구현 문서 4절이 이 batch 에 단위 시험을 배정하지 않았다<br>- 테스트: apps/web/components/result-layout/__tests__/result-page-element.test.ts ← V2 — 고친 단언 1개(옛 눈썹 `CROSSFATE` 대신 `03.result_title` Key. 「새 머리가 그려졌다」 는 뜻은 같다)<br>- 테스트 이름: 제목 0개 대조(새로 쓰거나 고친 제목 없음)<br>- 케이스 판단: 시나리오 0개 = 케이스 0개<br>- 주석 문체: 직역·의인화·자리 0건 |
| 5 | | | | |
| 6 | | | | |
| 7 | | | | |
| 8 | | | | |

## N. Notes

- 착수 지점: ee5d13ec
- stack_references: `~/.ai-config/stacks/nextjs/*.md` 와 `~/.ai-config/references/ui-quality.md`. Next 16 코드를 쓰기 전에 `apps/web/node_modules/next/dist/docs/` 의 해당 안내를 먼저 읽는다(페이지 `params` 는 Promise).
- 시험 파일 머리 문구 단언은 `assertResultCopy`(이 task)와 `assertGuideCardCopy`(TASK-1)만 부른다. `assertResultCopy` 는 `getResultSectionGroupMessages` 의 ko·en 값을 `RESULT_COPY` 와 글자 그대로 견주므로 batch 1 에서 JSON 을 채우면 바로 선다.
- 구획 키 대응(판정 5)은 코드 id 와 키가 겹쳐 헷갈린다. `section-groups.test.ts` 에 표로 고정하고 `resultSectionKeyOf` 는 모르는 id 에 던진다(빌드 전 시험이 잡는다). 페이지가 끼우는 id 셋(`year_fortune`·`group_area`·`kept_deep`)이 모두 대응에 든다.
- `lockedMatchPageElement` 는 `invitePageElement` 와 같은 꼴이다. `setFixtureCookieHeader(await creatorCookieHeader(opts?.creatorResultIds ?? []))` 뒤에 `MatchPage({ params })` 를 await 하고 `withI18nProvider` 로 감싼다. 시험이 `OWNER_SECRET` 을 두지 않으면 쿠키가 비어 두 문맥이 같다. TC-029 의 「본문 글이 같다」 는 이에 기댄다. 소유 쿠키가 실제로 읽히면 `DeleteReading` 글이 더해져 달라지므로 시험 쪽 문맥을 바꾸지 않는다.
- `observeGuideEntryForTest` 는 렌더 트리를 함수 컴포넌트를 부르지 않고 모든 element 값 prop 까지 따라가 `PurchaseGuideCard`(guide)와 `StickyBuyBar`(sticky)의 `href` 를 읽는다. 이어 `/result/<id>/checkout` 과 `/match/<id>/checkout` 꼴을 풀어 `checkoutPageElement` 로 그 화면을 실제로 렌더한 뒤 `opensScreen` 을 낸다(렌더가 던지면 null). `gatewayRequests` 는 `paymentAdapter` 의 `prepare` 호출 수다(`vi.spyOn(purchase, 'paymentAdapter')`. `submitCheckoutForTest` 와 같은 방식). `en` 은 `vi.spyOn(accessCountrySource, 'getSaleContext')` 로 판매 열린 문맥을 끼우고 `finally` 에서 되돌린다.
- `screenTextForTest` 의 화면별 렌더 진입점은 이렇다. `home` 은 `app/[locale]/page.tsx` 이고 `birth` 는 `birthPageElement`(`?start=` 지원)다. `result` 는 `resultPageElement` 이고 `checkout` 은 `checkoutPageElement` 의 luck-deep(대상은 `subjectId`)이다. `invite` 는 `invitePageElement`(대상은 `subjectId` 나 route 끝 칸)이고 `match` 는 `lockedMatchPageElement` 다. `type` 과 `group` 은 route 로 `app/[locale]/type/[slug]`·`group/[id]` 페이지를 부른다. `receipt` 는 `receiptElement({ product: 'luck-deep', ... opened: false })` 다. `route` 는 로캘 접두어(`/en`)를 떼고 첫 칸(빈 칸·`birth`·`legal`·`system`·`compare`·`type`·`group`·`__404__`)으로 페이지를 고른다. `__404__` 는 `NotFoundScreen` 이다. 글은 `renderToReadableStream` 으로 끝까지 읽고 `createRequire(import.meta.url)('jsdom')` 로 모은다(`forms.ts` 와 같은 방식. jsdom 타입 패키지가 없다). 모으는 값은 `textContent` 와 `title`·`aria-label`·`placeholder` 다.
- batch 7 의 `en-paywall-buyer-fields.test.tsx` 는 결제 화면(`checkoutPageElement`)을 마운트해 `CheckoutForm` 칸을 채우게 옮긴다. 확인하는 값(해외 원화 2,900원·구매자 칸 셋·`requestPayment` 인자)은 그대로다.
- 비인수 시험을 고치는 규칙은 ADR-0029 2.9 와 같다. 입력에 새 필수 칸을 채우고 통째 비교는 단언하던 칸만 `toMatchObject` 로 견주며 단언하던 값과 뜻은 바꾸지 않는다. 직계 자식 순서처럼 ADR 이 순서 자체를 바꾼 단언은 새 `RESULT_BODY_CHILD_ORDER` 로 옮긴다.
- `luckDeepEntryShownFor`·`luckDeepSaleSpotOf`·`luckDeepCheckoutHref` 는 페이지가 더 부르지 않는다. 지우는 정리는 뒤 task 로 넘긴다. batch 8 의 `luck-deep-entry-flow.ts` 가 아직 import 하는 동안은 남겨야 한다.
- `pickGender` 가 새 결과로 `#paywall` 해시를 붙여 보내는 것은 건드리지 않았다(남은 위험 (다)). 뒤 task 가 안내 카드 앵커 `id` 로 맞춘다.
