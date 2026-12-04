<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-10
last-reviewed: 2026-11-10
status: done
epic-key: e2-e3-54-23
task-id: TASK-24
deps: [TASK-0m, TASK-17, TASK-23]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-e2-e3-54-23-013, UX-e2-e3-54-23-01]
tested-by: [TC-e2-e3-54-23-017, TC-e2-e3-54-23-019]
decided-by: [ADR-0027, UXDR-0021]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-24.md
  - .planning/epics/e2-e3-54-23/context/TASK-23.md
  - .planning/epics/e2-e3-54-23/context/TASK-21.md
  - .planning/epics/e2-e3-54-23/context/TASK-19.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-21.md
  - .planning/epics/e2-e3-54-23/tasks/TASK-6.md
supersedes: TASK-21
superseded-by: null
evidence: verify-e2-e3-54-23-TASK-24-a49b1b062296
---

# TASK-24: 그 페이지가 luck-deep 판매 자리를 실제로 그린 사지 않은 결과에만 시기 특징 바로 다음에 그 판매 자리와 같은 앵커 주소의 글자 링크 LuckDeepEntry 를 두고 ko 진입 글의 금액을 같은 요청 판매 제안의 금액으로 적는다(TASK-21 을 대신한다)

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0027 새 판 2.3(`luckDeepEntryShownFor(view, saleCtx, saleSpot)`, 판매 자리 셋, 진입이 없는 결과 넷과 판매 자리를 그리지 않은 렌더)·2.4(진입 `href` = 판매 자리 앵커 주소, 결제 폼 없음, 모양·문구, `{price}` = 같은 요청 판매 제안의 금액 글)·2.7(필수 칸 `luckDeepEntryShown`·`luckDeepEntryHref`·`luckDeepEntryLabel`)과 6절의 `luck-deep-checkout-href.ts`·`LuckDeepEntry.tsx`·`timing-messages.ts`(`luckDeepEntryPriceLabel`)·`assemble.ts`·`ReactionList.tsx`(`afterTiming`)·`TimingBlock.tsx`(`entry`)·결과 페이지 자리·`luck-deep-entry-flow.ts`(관측 칸 열하나), ADR-0028 7절 ④·⑥·⑦(원문 사본 `context/TASK-24.md` 와 그것이 가리키는 `context/TASK-21.md`·`context/TASK-19.md`, 새 판 TC 원문 `context/TASK-23.md`, `brief.md` 5.1·5.3·5.4절). dropped 된 TASK-21 을 대신한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep 을 사지 않았고 그 페이지에 판매 자리(국내 판매의 결제 구획·성별 고르기, 국내 밖 판매의 유료 안내 자리 구매 버튼)가 그려진 결과에서 시기 특징 바로 다음에 「10년 단위 인생 흐름 상세 보기 (그 접속의 판매가)」 글자 링크가 있고 누르면 그 판매 자리와 같은 앵커로 간다. 국내 밖에서 한국어로 보는 사람에게도 진입의 금액이 결제 화면 금액과 같다. 결제가 확인된 결과·결제 확인을 기다리는 결과·판매가 꺼진 언어 판·EU·영국 접속과 판매 자리를 하나도 그리지 않은 렌더(국내 접속의 다른 브라우저가 연 성별 없는 결과)에는 진입이 없고 빈자리도 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/luck-deep-checkout-href.ts`(TASK-19 스텁): `luckDeepCheckoutHref` 는 지금 `offerCheckoutHref` 를 luck-deep 으로 부른 값을 그대로 낸다(새 셈을 짓지 않는다). `luckDeepCheckoutAnchorOf` 는 `offerCheckoutHref` 의 분기(`#paywall` → `checkout_section`, 성별 고르기 앵커 → `gender_select`, 생년월일 입력 주소 → `birth_input`)를 이름으로 낸다. `luckDeepSaleSpotOf` 는 결과 페이지가 지금 그리는 갈래를 한 곳에서 이름으로 낸다: 결제 구획(`paywallShown`) → `checkout_section`, 성별 고르기(`genderPickShown`) → `gender_select`, 유료 안내 자리가 구매 버튼을 실제로 그리는 갈래(`showOffer` 이고 판매 제안이 `sell`) → `offer_buy_button`, 아무것도 아니면 `null`. 갈래 자체는 바꾸지 않는다. 판매 자리를 그리지 않는 렌더에 판매 자리를 새로 그리지 않는다(ADR-0027 4절 대안 I).
  - `apps/web/components/result-layout/timing-messages.ts` 와 `apps/web/i18n/<locale>/` 의 `resultTiming.*`: `entryLabel` 틀 ko `10년 단위 인생 흐름 상세 보기 ({price})`, en `See your life flow in 10-year steps`. `luckDeepEntryLabel(locale, priceLabel)` 은 틀의 `{price}` 를 채우고 틀에 `{price}` 가 없으면 틀 그대로다. `luckDeepEntryPriceLabel(offer, locale)`(TASK-22 스텁)은 같은 요청의 판매 제안(`resolveSaleOffer(saleCtx, 'luck-deep')`, `kind: 'sell'`)의 `currency`·`amount` 를 같은 요청의 판매 자리·결제 화면 가격 칸이 쓰는 기존 가격 표기 함수로 낸 금액 글이다. 괄호와 「한 번만 결제」 같은 가격 줄 꼬리를 넣지 않는다. 금액은 `offer` 에서만 온다. 언어 판 가격(`products(locale)["luck-deep"].priceLabel`)·가격 상수·고정 금액을 읽거나 새로 두지 않는다. 기존 가격 표기 함수에서 금액 글만 떼어 내야 하면 그 함수의 기존 출력은 글자 그대로 둔다(ADR-0028 7절 ⑦).
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 이미 구한 `reportView`·`saleContext`·`offer` 와 `saleSpot = luckDeepSaleSpotOf(...)`·`checkoutHref = luckDeepCheckoutHref(...)` 를 한 번 구해 그 값을 `OfferArea` 의 `checkoutHref` 와 진입에 같이 넘긴다. `luckDeepEntryShown = luckDeepEntryShownFor(reportView, saleContext, saleSpot)`, `luckDeepEntryHref = luckDeepEntryShown ? checkoutHref : null`, `luckDeepEntryLabel = luckDeepEntryShown ? luckDeepEntryLabel(locale, luckDeepEntryPriceLabel(offer, locale)) : null` 을 `assembleResultBody` 에 넘긴다. `luckDeepEntryShown` 이 거짓이면 판매 제안이 `sell` 이 아닐 수 있어 `luckDeepEntryPriceLabel` 을 부르지 않는다. `offer` 를 진입만을 위해 다시 구하지 않는다.
  - `apps/web/server/result-view/assemble.ts`: `luckDeepEntryShownFor(view: ReportView, saleCtx: SaleContext, saleSpot: LuckDeepSaleSpot | null)` = `view.kind === 'unchanged' && isPaidSaleOpenFor(saleCtx, 'luck-deep') && saleSpot !== null`(옛 `(locale, purchased, globalLaunch)` 꼴을 바꾼다). 필수 칸(ADR-0027 2.7, ADR-0028 7절 ④): `ResultBodyModel.luckDeepEntryShown`·`luckDeepEntryHref`·`luckDeepEntryLabel` 과 `assembleResultBody` 입력의 세 칸을 필수로 두고 「선택 칸으로 둔다」 주석을 지운다. 같은 PR 안에서 `assembleResultBody` 를 직접 부르는 비인수 시험(예: `apps/web/server/result-view/__tests__/assemble.test.ts`)이 그 시험의 문맥대로 세 값을 명시해 넘기게 하고(산 결과·결제 확인 대기·판매 불가·판매 자리 없음이면 `false`·`null`·`null`, 사지 않은 판매 열린 결과면 `true`·그 문맥의 앵커 주소·그 문맥 판매 제안의 진입 글), 본문 모델을 통째로 견주던 단언은 기존 칸만 견주는 꼴로 고친다.
  - `apps/web/components/result-layout/LuckDeepEntry.tsx`: `LuckDeepEntryProps { href; label }` 로 바꾸고 `a` 하나를 그린다. 폼·숨은 칸·서버 액션·`onClick` 이벤트를 두지 않는다. DESIGN.md `entry-link`(gold 글자 14px(small) 700, 밑줄 4px 띄움, 채움·테두리 없음, 누르는 자리 높이 44px, ink 바탕), 끝 화살표·가운데점 없음, Key `ux.e2_e3_54_23.01.luck_deep_entry`. `label` 은 `ResultBodyModel.luckDeepEntryLabel` 이다.
  - 자리: 창작자 문맥은 시기 항목 다음 `reaction_list` 의 마지막 자식(`ReactionList` 의 `afterTiming`), 다른 브라우저는 `timing_block` 안 `timing_text` 다음(`TimingBlock` 의 `entry`). `luckDeepEntryShown` 이 거짓이면 요소를 렌더 트리에 넣지 않는다(`hidden`·CSS 숨김·빈 자리·Key 없는 링크 없음). 그때 `timing_block` 안에 `a` 가 0개다.
  - `apps/web/test-support/luck-deep-entry-flow.ts`: `followLuckDeepEntryForTest` 몸체를 채운다. `resultPageElement`(ADR-0012 시험 진입점, `country`·`salesOpen`)를 부른 쪽이 놓은 `request-cookie` 모듈 대체 문맥 그대로 렌더해(문맥을 스스로 바꾸지 않는다) ADR-0027 6절 관측 칸 열하나를 낸다. `entryPriceLabel` 은 진입 글 안 `{price}` 자리의 금액 글(진입이 없거나 틀에 `{price}` 가 없으면 null), `salePriceLabel` 은 같은 접속 문맥(로캘·나라·판매 스위치)의 결제 화면 가격 칸(ADR-0012 `ux.global_launch.04.price` 자리)이 보이는 금액 글(판매 제안이 `sell` 이 아니면 null)이다. `salePriceLabel` 을 `luckDeepEntryPriceLabel` 로 만들어 돌려주지 않는다(같은 함수끼리 견주면 틀린 금액도 통과한다). 결제 화면 가격 칸의 렌더 글에서 읽는다. `anchor` 가 `checkout_section` 이면 `submitPaidCheckoutEntryForTest`(ADR-0016) 결과를 `checkout` 에 싣는다. TASK-19 가 남긴 옛 칸(입력 `entry?`, 반환 `opened?`·`product?`·`subjectId?`, `CheckoutScreenObservation`)을 지운다.
  - `apps/web/components/result-layout/luck-deep-checkout-target.ts` 와 그것을 쓰는 곳을 지운다(인수 시험은 TASK-20 이 이미 고쳐 썼다).
- 명시적 제외 (non-goals): 결제 화면·결제 구획·성별 고르기의 꼴·가격·결제 흐름, 판매가와 가격 표기 바꾸기(PRD 5절, ADR-0027 4절 대안 J), `showOffer`·`paywallRendered` 갈래 바꾸기, 국내 결과에 구매 버튼 더 그리기(4절 대안 H), 판매 자리 없는 렌더에 진입이나 판매 자리 그리기(4절 대안 I), 진입을 누를 때 따로 보내는 이벤트(4절 B), GA4 이벤트(TASK-7), 앞 에픽·이 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): ⑥ `OfferArea` 의 `checkoutHref` 값과 `offerCheckoutHref` 를 견주는 기존 시험(`apps/web/components/global-launch/__tests__/offer-area.test.tsx`)·유료 안내 자리 골든·판매 자리 갈래 시험은 기대값을 고치지 않고 green 이어야 한다(red 면 기대값이 아니라 새 함수를 고친다). ⑦ 판매 자리와 결제 화면의 가격 글을 보던 기존 시험(`formatPriceLine`·`formatKrwDigits`·`domesticPriceKrw` 단언과 결제 화면 가격 칸 렌더)도 기대값을 고치지 않고 green 이어야 한다(red 면 떼어 낸 꼴을 고친다). open-to-unlock·global-launch 결제 화면 시험, EU·영국 결제 불가 안내·결제 확인 대기 표시, 결제 화면이 그려질 때 `checkout_view` 1건(TC-e2-e3-54-23-032 `baseline: green`), 궁합 페이지의 `offerCheckoutHref` 사용, 영수증의 `formatPrice` 사용(`apps/web/lib/receipt.ts`).

## 3. 의존성

- 선행 task: TASK-0m, TASK-17(같은 `assemble.ts`·`ReactionList.tsx`·`TimingBlock.tsx`·결과 페이지에 시기 자리를 먼저 두었다), TASK-23(TC-017·019 를 새 원문으로 고쳐 쓴다). TASK-22(금액 심볼·관측 칸 스텁)는 TASK-23 의 선행이다. TASK-19·20 은 done 이다.
- 외부 자원·결정:
  - 국내 판매 결과의 진입이 같은 페이지 위쪽 결제 구획으로 옮겨 간다(ADR-0027 3절 Negative). 결과 페이지 안 결제 구획의 `checkout_view` 가 앵커로 그 구획을 열 때가 아니라 결과 페이지가 열릴 때 나는지 이 task 가 확인해 PR 본문과 구현 문서에 적는다. 그렇게 난다면 ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거이고, 코드는 바꾸지 않고 진행한다(그 답은 사람 몫, INDEX N절).
  - 결제 화면 가격 칸이 판매 제안의 금액을 글로 내는 기존 함수와 금액 글만 떼어 낼 꼴(ADR-0027 N절이 TASK-0a 에 맡긴 확인)을 이 task 가 구현 문서와 PR 본문에 적는다. `FOREIGN_SALE_COUNTRY` 의 ko 판매가가 국내 ko 판매가와 같아 TC-017 의 금액 머리 단언이 설 수 없으면 가격을 바꾸지 말고 `BLOCK_REASON=needs_human` 으로 그 값을 적어 멈춘다(테스트 계획 N절 2).
  - TC-017 이 요구하는 렌더(rB·`ko`·`KR`·다른 브라우저의 `saleSpot` null, rA 의 `ko` 네 조합 판매 자리 있음, `en` 과 rB 에 진입 있는 조합 하나 이상, 국내 판매 갈래에 `checkout_section` 하나 이상)가 지금 판매 자리 갈래로 나오지 않아 그 먼저 단언만 실패하면 갈래나 진입 조건을 비틀지 말고 `BLOCK_REASON=needs_test_fix` 로 그 조합과 실제 `saleSpot` 을 적어 끝낸다(픽스처를 바꾸는 일은 QA 시험 수정 경로다. 테스트 계획 N절 2 「판매 자리 갈래의 픽스처」).
  - 앞 에픽 렌더 골든·인수 시험(QA 소유)이 진입이 생긴 것만으로 red 면 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 끝낸다(TASK-17·18 과 같은 시험 수정 경로). TASK-21 워커가 그런 시험으로 TC-seo-geo-aeo-010 과 global-launch 쪽 TC 를 적었다(INDEX N절).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-017(열여섯 조합마다 진입 수가 `saleSpot` 이 null 이면 0·아니면 1, rB·`ko`·`KR`·다른 브라우저 렌더는 `saleSpot` null·진입 0개·진입 틀 머리 글 0번·`timing_block` 안 `a` 0개, 진입이 있는 조합은 시기 특징 다음 요소·창작자 문맥 `reaction_list` 마지막 자식, 진입 글 = `luckDeepEntryLabel(locale, obs.salePriceLabel)`, ko 는 `entryPriceLabel === salePriceLabel` 이고 괄호 한 쌍, 같은 결과·문맥의 `KR` 과 `FOREIGN_SALE_COUNTRY` ko 금액이 서로 다름, en 은 `entryPriceLabel` null, 화살표·가운데점 없음, `a` 의 `href` 가 `saleSpotHref` 와 같고 국내 밖은 `BUY_BUTTON` `href` 와도 같음, 국내는 `BUY_BUTTON` 0개, 결제 폼 없음, 결제 구획을 따라가면 그 결과의 luck-deep)의 테스트가 모두 통과한다.
- [ ] V2 [integration]: 같은 실행에서 TC-e2-e3-54-23-019((가)·(나)·(다) 두 갈래, `DE`·`GB` 접속, 판매 꺼진 `en` 에 진입 0개·그 로캘 진입 틀 머리 글 0번, 구매 없음·match-deep 만 산 결과·환불된 결과의 두 갈래에 진입 1개, `saleSpot` 이 null 이면 진입 0)의 테스트가 모두 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. `rg -n "luckDeepEntryShown\?:|luckDeepEntryHref\?:|luckDeepEntryLabel\?:" apps/web/server/result-view/assemble.ts` 와 `rg -n "luckDeepCheckoutTarget" apps/web` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에서 이 PR 이 더하거나 고친 파일(`git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 목록)에 걸린 위반(특히 `arrow_suffix`·`raw_color`)이 0이다. `LuckDeepEntry.tsx` 의 글자 크기 클래스가 DESIGN.md small(14px) 단계이고 16px 단계가 아니다(PR 본문에 그 줄을 옮긴다).
- [ ] V4 [static]: 진입 금액이 판매 제안에서만 온다. `rg -n "1,000원|2,900원|priceLabel\]|\.priceLabel" apps/web/components/result-layout apps/web/server/result-view --glob '!**/__tests__/**'` 가 0줄이고(진입·본문 조립 소스가 금액 글자나 언어 판 가격을 읽지 않는다), `git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/server/global-launch/__tests__ apps/web/components/global-launch/__tests__/offer-area.test.tsx` 에서 가격 글·`checkoutHref` 기대값 줄이 바뀌지 않았다(바뀐 줄이 있으면 PR 본문에 그 줄과 기대값이 아닌 까닭을 적는다). `luckDeepEntryPriceLabel` 단위 시험이 같은 디렉터리 `__tests__` 에 있고 국내 판매 제안과 국내 밖 ko 판매 제안에서 그 값이 같은 제안의 기존 가격 표기 함수 출력에 든 금액 글과 같고 괄호를 담지 않음을 단언한다.
- [ ] V5 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(open-to-unlock·global-launch 결제 화면 시험, TC-e2-e3-54-23-001~016·020·021·024·027·030~035 포함). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 2026-11-10 S4a 다섯 번째 재계획에서 TASK-21 을 대신해 새로 두었다(INDEX N절). TASK-21 은 (ㄱ) 판매 자리 없는 렌더에 진입 1개를 요구하던 TC-017, (ㄴ) 국내 밖 한국어 진입 금액이 언어 판 가격 1,000원이고 판매가는 2,900원이라는 리뷰 차단 지적으로 `needs_human` 에 막혔고, Q-e2-e3-54-23-08(진입 0개)·09(판매가에 맞춤) 답으로 ADR-0027 2.3·2.4·2.7·6절과 테스트 계획 TC-017·019 가 바뀌었다. TASK-21 은 claim 된 박제 문서라 본문을 고치지 않고 dropped 로 두었다. 목적지·노출 조건·자리·모양은 TASK-21 과 같고 금액 글(`luckDeepEntryPriceLabel`)·필수 칸 `luckDeepEntryLabel`·관측 칸 둘·⑦ 이 새 판이다.
- TASK-21 워커가 남긴 가지와 열린 PR 에 진입 그리기·앵커 주소·판매 자리 셈의 앞선 작업이 있다. 이 task 워커는 그 가지를 참고로 읽을 수 있지만 PR base·브랜치는 이 task 이름으로 새로 연다(TASK-23 머지 뒤 epic root 에서). 옛 PR 을 닫는 일은 사람 몫이다.
- 진입은 보조 단계다. 같은 화면 위쪽 판매 자리가 주 행동이라 채운 버튼으로 두지 않는다(UXDR-0021 4절 C). gold 글자는 ink 바탕 위에서만 4.91:1 합격이고 라일락·살구 면 위에는 두지 않는다.
- 화면 batch 를 끝낼 때 `ui-quality.md` 5절 출시 전 확인(375·1280 폭, 키보드로 진입에 닿는지, 동작 줄이기)을 개발 서버에서 보고 구현 문서에 적는다.
- 두 진입이 같은 결제 구획으로 가고 그때 `checkout_view` 가 한 번 나가는지는 GA4 대역을 쓰는 TC-e2-e3-54-23-018 이 TASK-7 에서 본다. 이 task 의 `followLuckDeepEntryForTest` 가 그 TC 의 핵심이므로 TASK-7 에서 018 이 실패하면 이 task 코드부터 본다.
- 남은 위험: V4 의 `rg` 는 금액 글자와 언어 판 가격 읽기만 잡는다. 판매 제안이 아닌 다른 길로 금액을 셈하는 꼴은 TC-017 의 두 접속 금액 견줌과 `luckDeepEntryPriceLabel` 단위 시험이 잡는다.

### blocked 사유 (2026-11-12)

멈춘 이유: 구현은 끝났는데 QA 소유 시험이 낡았거나 테스트 계획과 다르거나 ADR 대로 바꾼 이름을 아직 써서 그 시험을 고쳐야 통과한다(워커가 밝혔거나 검증이 래칫 red 를 그렇게 다시 읽었다) (`needs_test_fix`)
재개 조건: QA 시험 수정 task 가 원 task PR 가지에서 시험을 고쳐 그 가지에 머지하면 하네스가 in_progress 로 돌리고 고아 복구가 다시 검증한다(pipeline.yaml test_fix: auto). 꺼져 있었으면 `sdlc model-config-set test_fix auto` 로 켠 뒤 `sdlc model-task-unblock <epic> <task>` 를 부르면 미룬 요청으로 시험 수정 task 를 연다
근거: 워커 마커 BLOCK_REASON=needs_test_fix · 워커가 적은 이유: 구현은 task V 와 ADR-0027 새 판대로 끝났고 게이트는 green 이며 QA 소유 인수 시험 넷(TC-017·019 머리 단언, TC-global-launch-023, TC-seo-geo-aeo-010 골든)만 고치면 된다. draft PR https://github.com/sean5940/crossfate/pull/443 · 세션 823efd7a-5c22-43cc-b371-0a8bb9fff2b6 · 기록: ultra_run_one (2026-11-12)

### 시험 수정 요청 (2026-11-12)

QA 시험 수정 task TASK-25 를 만들었다. 대상: `integration_test/acceptance/e2-e3-54-23/support/headers.ts`, `integration_test/acceptance/global-launch/offer-area.test.ts`, `test/acceptance/seo-geo-aeo/golden-private.test.ts`. 그 PR 은 이 task PR 가지 `feat/e2-e3-54-23-TASK-24` 로 올라간다. 머지되면 하네스가 이 task 를 in_progress 로 돌리고 고아 복구가 다시 검증한다.

### 시험 수정 머지 (2026-11-12, TASK-25)

QA 시험 수정 task TASK-25 PR #445 가 에픽 브랜치에 머지됐다. 하네스가 이 task 를 in_progress 로 돌렸고 고아 복구가 에픽 브랜치를 이 PR 에 합친 뒤 구현 문서에 결정 기록 줄을 더하고 다시 검증한다.
