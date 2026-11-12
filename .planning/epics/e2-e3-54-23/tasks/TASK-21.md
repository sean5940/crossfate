<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-10
last-reviewed: 2026-11-10
status: dropped
epic-key: e2-e3-54-23
task-id: TASK-21
deps: [TASK-0m, TASK-17, TASK-20]
kind: impl
owner_function: engineer
risk: medium
implements: [REQ-e2-e3-54-23-013, UX-e2-e3-54-23-01]
tested-by: [TC-e2-e3-54-23-017, TC-e2-e3-54-23-019]
decided-by: [ADR-0027, UXDR-0021]
input-docs:
  - .planning/epics/e2-e3-54-23/brief.md
  - .planning/epics/e2-e3-54-23/context/TASK-21.md
  - .planning/epics/e2-e3-54-23/context/TASK-20.md
  - .planning/epics/e2-e3-54-23/context/TASK-0a.md
related:
  - .planning/epics/e2-e3-54-23/tasks/TASK-6.md
supersedes: TASK-6
superseded-by: null
---

# TASK-21: 그 페이지가 luck-deep 판매 자리를 실제로 그린 사지 않은 결과에만 시기 특징 바로 다음 형제로 그 판매 자리와 같은 앵커 주소의 글자 링크 LuckDeepEntry 를 두고 앵커 주소·판매 자리 셈을 판매 자리와 진입이 함께 쓴다(TASK-6 을 대신한다)

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0027 새 판 2.3(`luckDeepEntryShownFor(view, saleCtx, saleSpot)`, 판매 자리 셋, 진입이 없는 결과 넷)·2.4(진입 `href` = 판매 자리 앵커 주소, 결제 폼 없음, 모양·문구)·2.7(필수 칸 `luckDeepEntryShown`·`luckDeepEntryHref`, `OfferArea`·`Paywall`·성별 고르기·`showOffer`·`paywallRendered` 갈래는 그대로)과 6절의 `luck-deep-checkout-href.ts`·`LuckDeepEntry.tsx`·`timing-messages.ts`·`assemble.ts`·`ReactionList.tsx`(`afterTiming`)·`TimingBlock.tsx`(`entry`)·결과 페이지 자리·`luck-deep-entry-flow.ts`, ADR-0028 7절 ⑥, 화면 명세 UX-e2-e3-54-23-01 default·shared·purchased 의 진입 줄(원문 사본 `context/TASK-21.md`, 바뀐 TC 원문 `context/TASK-20.md`, `brief.md` 5.1·5.3·5.4절). dropped 된 TASK-6 을 대신한다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: luck-deep 을 사지 않았고 그 페이지에 판매 자리(국내 판매의 결제 구획·성별 고르기, 국내 밖 판매의 유료 안내 자리 구매 버튼)가 그려진 결과에서 시기 특징 바로 다음에 「10년 단위 인생 흐름 상세 보기 (가격)」 글자 링크가 있고 누르면 그 판매 자리와 같은 앵커로 간다. 결제가 확인된 결과·결제 확인을 기다리는 결과·판매가 꺼진 언어 판·EU·영국 접속에는 진입이 없고 빈자리도 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/components/result-layout/luck-deep-checkout-href.ts`(TASK-19 스텁): `luckDeepCheckoutHref` 는 지금 `offerCheckoutHref` 를 luck-deep 으로 부른 값을 그대로 낸다(새 셈을 짓지 않는다). `luckDeepCheckoutAnchorOf` 는 `offerCheckoutHref` 의 분기(`#paywall` → `checkout_section`, 성별 고르기 앵커 → `gender_select`, 생년월일 입력 주소 → `birth_input`)를 이름으로 낸다. `luckDeepSaleSpotOf` 는 결과 페이지가 지금 그리는 갈래를 한 곳에서 이름으로 낸다: 결제 구획(`paywallShown`) → `checkout_section`, 성별 고르기(`genderPickShown`) → `gender_select`, 유료 안내 자리가 구매 버튼을 실제로 그리는 갈래(`showOffer` 이고 판매 제안이 `sell`) → `offer_buy_button`, 아무것도 아니면 `null`. 갈래 자체는 바꾸지 않는다.
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 이미 구한 `reportView`·`saleContext` 와 `saleSpot = luckDeepSaleSpotOf(...)`·`checkoutHref = luckDeepCheckoutHref(...)` 를 한 번 구해 그 값을 `OfferArea` 의 `checkoutHref` 와 진입에 같이 넘긴다. `luckDeepEntryShown = luckDeepEntryShownFor(reportView, saleContext, saleSpot)`, `luckDeepEntryHref = luckDeepEntryShown ? checkoutHref : null` 을 `assembleResultBody` 에 넘긴다.
  - `apps/web/server/result-view/assemble.ts`: `luckDeepEntryShownFor(view: ReportView, saleCtx: SaleContext, saleSpot: LuckDeepSaleSpot | null)` = `view.kind === 'unchanged' && isPaidSaleOpenFor(saleCtx, 'luck-deep') && saleSpot !== null`(옛 `(locale, purchased, globalLaunch)` 꼴을 바꾼다). 필수 칸(ADR-0027 2.7, ADR-0028 7절 ④): `ResultBodyModel.luckDeepEntryShown`·`luckDeepEntryHref` 와 `assembleResultBody` 입력의 두 칸을 필수로 두고 「선택 칸으로 둔다」 주석을 지운다. 같은 PR 안에서 `assembleResultBody` 를 직접 부르는 비인수 시험(예: `apps/web/server/result-view/__tests__/assemble.test.ts`)이 그 시험의 문맥대로 두 값을 명시해 넘기게 하고(산 결과·결제 확인 대기·판매 불가면 `false`·`null`, 사지 않은 판매 열린 결과면 `true`·그 문맥의 앵커 주소), 본문 모델을 통째로 견주던 단언은 기존 칸만 견주는 꼴로 고친다.
  - `apps/web/components/result-layout/LuckDeepEntry.tsx`: `LuckDeepEntryProps { href; label }` 로 바꾸고 `a` 하나를 그린다. 폼·숨은 칸·서버 액션·`onClick` 이벤트를 두지 않는다. DESIGN.md `entry-link`(gold 글자 14px(small) 700, 밑줄 4px 띄움, 채움·테두리 없음, 누르는 자리 높이 44px, ink 바탕), 끝 화살표·가운데점 없음, Key `ux.e2_e3_54_23.01.luck_deep_entry`.
  - `apps/web/components/result-layout/timing-messages.ts` 와 `apps/web/i18n/<locale>/` 의 `resultTiming.*`: `entryLabel` ko `10년 단위 인생 흐름 상세 보기 ({price})`, en `See your life flow in 10-year steps`. `luckDeepEntryLabel(locale, priceLabel)` 의 `{price}` 는 결제 화면이 쓰는 기존 luck-deep 가격 표기 함수 값이다. 가격 상수를 새로 두지 않는다.
  - 자리: 창작자 문맥은 시기 항목 다음 `reaction_list` 의 마지막 자식(`ReactionList` 의 `afterTiming`), 다른 브라우저는 `timing_block` 안 `timing_text` 다음(`TimingBlock` 의 `entry`). `luckDeepEntryShown` 이 거짓이면 요소를 렌더 트리에 넣지 않는다(`hidden`·CSS 숨김·빈 자리 없음).
  - `apps/web/test-support/luck-deep-entry-flow.ts`: `followLuckDeepEntryForTest` 몸체를 채운다. `resultPageElement`(ADR-0012 시험 진입점, `country`·`salesOpen`)를 렌더해 ADR-0027 6절 관측 칸 아홉을 낸다. `anchor` 가 `checkout_section` 이면 `submitPaidCheckoutEntryForTest`(ADR-0016) 결과를 `checkout` 에 싣는다. TASK-19 가 남긴 옛 칸(입력 `entry?`, 반환 `opened?`·`product?`·`subjectId?`)을 지운다.
  - `apps/web/components/result-layout/luck-deep-checkout-target.ts` 와 그것을 쓰는 곳을 지운다(TASK-20 이 그것을 부르던 인수 시험을 고쳐 쓴 뒤다).
- 명시적 제외 (non-goals): 결제 화면·결제 구획·성별 고르기의 꼴·가격·결제 흐름, `showOffer`·`paywallRendered` 갈래 바꾸기, 국내 결과에 구매 버튼 더 그리기(ADR-0027 4절 대안 H), 진입을 누를 때 따로 보내는 이벤트(4절 B), GA4 이벤트(TASK-7), 앞 에픽·이 에픽 인수 시험(QA 경로).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정, ADR-0028 7절 ⑥): `OfferArea` 의 `checkoutHref` 값과 `offerCheckoutHref` 를 견주는 기존 시험(`apps/web/components/global-launch/__tests__/offer-area.test.tsx`)·유료 안내 자리 골든·판매 자리 갈래 시험은 기대값을 고치지 않고 green 이어야 한다(red 면 기대값이 아니라 새 함수를 고친다). open-to-unlock·global-launch 결제 화면 시험, EU·영국 결제 불가 안내·결제 확인 대기 표시, 결제 화면이 그려질 때 `checkout_view` 1건(TC-e2-e3-54-23-032 `baseline: green`), 궁합 페이지의 `offerCheckoutHref` 사용.

## 3. 의존성

- 선행 task: TASK-0m, TASK-17(같은 `assemble.ts`·`ReactionList.tsx`·`TimingBlock.tsx`·결과 페이지에 시기 자리를 먼저 두었다), TASK-20(TC-017·019 를 새 원문으로 고쳐 쓰고 옛 `luckDeepCheckoutTarget`·`luckDeepEntryShownFor` 호출을 인수 시험에서 지운다). TASK-19 는 TASK-20 의 선행이다.
- 외부 자원·결정: 국내 판매 결과의 진입이 같은 페이지 위쪽 결제 구획으로 옮겨 간다(ADR-0027 3절 Negative). 결과 페이지 안 결제 구획의 `checkout_view` 가 앵커로 그 구획을 열 때가 아니라 결과 페이지가 열릴 때 나는지 이 task 가 확인해 PR 본문과 구현 문서에 적는다. 그렇게 난다면 ADR-0027 N절 조건부 상류 확인 요청 셋째의 근거이고, 코드는 바꾸지 않고 진행한다(그 답은 사람 몫, INDEX N절). TC-017 가운데 rB(P2) 를 다른 브라우저가 국내 판매로 연 렌더만 실패하면(판매 자리가 없어 ADR-0027 2.3 대로 진입이 0 이다. INDEX N절 상류 확인 요청 7) 판매 자리 없는 결과에 진입을 억지로 그리지 말고 `BLOCK_REASON=needs_human` 으로 그 렌더와 상류 확인 요청 7 을 적어 멈춘다. 앞 에픽 렌더 골든(QA 소유)이 진입이 생긴 것만으로 red 면 고치지 말고 `BLOCK_REASON=needs_test_fix` 로 끝낸다(TASK-17·18 과 같은 시험 수정 경로).

## 4. 검증 기준

명령 앞에 환경값 접두를 붙이지 않는다. diff 기준은 에픽 루트다.

- [ ] V1 [integration]: `corepack pnpm test integration_test/acceptance/e2-e3-54-23` 에서 TC-e2-e3-54-23-017(국내 판매 `KR`·국내 밖 판매 `FOREIGN_SALE_COUNTRY` 갈래와 두 문맥·`ko`·`en` 마다 진입 정확히 1이 시기 특징 다음 요소, 창작자 문맥은 `reaction_list` 마지막 자식, 문구 ko·en, 화살표·가운데점 없음, `a` 의 `href` 가 `saleSpotHref` 와 같고 국내 밖은 `BUY_BUTTON` `href` 와도 같음, 국내는 `BUY_BUTTON` 0개, 결제 폼 없음, 결제 구획을 따라가면 그 결과의 luck-deep)의 테스트가 모두 통과한다.
- [ ] V2 [integration]: 같은 실행에서 TC-e2-e3-54-23-019((가)·(나)·(다) 두 갈래, `DE`·`GB` 접속, 판매 꺼진 `en` 에 진입 0개·진입 문구 0번, 구매 없음·match-deep 만 산 결과·환불된 결과의 두 갈래에 진입 1개, `saleSpot` 이 null 이면 진입 0)의 테스트가 모두 통과한다.
- [ ] V3 [static]: CIC-0001 다섯 명령(`corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`)이 이 순서로 모두 종료 코드 0 이다. `rg -n "luckDeepEntryShown\?:|luckDeepEntryHref\?:" apps/web/server/result-view/assemble.ts` 와 `rg -n "luckDeepCheckoutTarget" apps/web` 가 0줄이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 의 출력에서 이 PR 이 더하거나 고친 파일(`git diff --name-only origin/epic/e2-e3-54-23...HEAD -- apps/web` 목록)에 걸린 위반(특히 `arrow_suffix`·`raw_color`)이 0이다. `LuckDeepEntry.tsx` 의 글자 크기 클래스가 DESIGN.md small(14px) 단계이고 16px 단계가 아니다(PR 본문에 그 줄을 옮긴다).
- [ ] V4 [integration·widget·golden]: `corepack pnpm test test/acceptance integration_test/acceptance` 에서 base(epic root)에서 통과하던 테스트가 하나도 실패하지 않는다(open-to-unlock·global-launch 결제 화면 시험, TC-e2-e3-54-23-001~016·020·021·024·027·030~035 포함). `apps/web/components/global-launch/__tests__/offer-area.test.tsx` 의 기대값 줄이 바뀌지 않았다(`git diff origin/epic/e2-e3-54-23...HEAD -- apps/web/components/global-launch/__tests__/offer-area.test.tsx` 가 빈 출력이다). `git diff --name-only origin/epic/e2-e3-54-23...HEAD` 가 `test/acceptance/**`·`integration_test/acceptance/**` 를 담지 않는다.

## N. Notes

- stack_references: ~/.ai-config/stacks/nextjs/*.md, ~/.ai-config/references/ui-quality.md
- 2026-11-10 S4a 재계획에서 TASK-6 을 대신해 새로 두었다(INDEX N절). TASK-6 은 진입 목적지(결제 폼 대 앵커)·노출 조건(EU·영국·결제 확인 대기)·국내 판매 결과에 구매 버튼이 없음으로 `needs_human` 에 막혔고 Q-e2-e3-54-23-04·05·06 답으로 ADR-0027 2.3·2.4·2.7·6절과 테스트 계획 TC-017·018·019 가 바뀌었다. TASK-6 은 claim 된 박제 문서라 본문을 고치지 않고 dropped 로 두었다. 모양·문구·자리·필수 칸 규칙은 TASK-6 과 같고 목적지·노출 조건·관측 꼴이 새 판이다.
- TASK-6 워커가 남긴 가지(PR #429)에 진입 그리기의 앞선 작업이 있다. 이 task 워커는 그 가지를 참고로 읽을 수 있지만 PR base·브랜치는 이 task 이름으로 새로 연다(TASK-20 머지 뒤 epic root 에서). 옛 PR 을 닫는 일은 사람 몫이다.
- 진입은 보조 단계다. 같은 화면 위쪽 판매 자리가 주 행동이라 채운 버튼으로 두지 않는다(UXDR-0021 4절 C). gold 글자는 ink 바탕 위에서만 4.91:1 합격이고 라일락·살구 면 위에는 두지 않는다.
- 화면 batch 를 끝낼 때 `ui-quality.md` 5절 출시 전 확인(375·1280 폭, 키보드로 진입에 닿는지, 동작 줄이기)을 개발 서버에서 보고 구현 문서에 적는다.
- 두 진입이 같은 결제 구획으로 가고 그때 `checkout_view` 가 한 번 나가는지는 GA4 대역을 쓰는 TC-e2-e3-54-23-018 이 TASK-7 에서 본다. 이 task 의 `followLuckDeepEntryForTest` 가 그 TC 의 핵심이므로 TASK-7 에서 018 이 실패하면 이 task 코드부터 본다.

### blocked 사유 (2026-11-10)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 성별 없는 결과를 국내 접속의 다른 브라우저가 열 때 판매 자리가 없어 링크가 0개라 이 렌더에 1개를 요구하는 TC-017 시험이 red 이고(상류 확인 요청 7) 리뷰 차단 지적인 국내 밖 한국어 링크 가격 1,000원 대 판매가 2,900원도 인수 시험이 고정해 사람 판단이 필요하며 골든 TC-seo-geo-aeo-010 과 TC-global-laun · 세션 d97b4c27-b4ca-4c79-9997-0c664e27c38e · 기록: ultra_run_one (2026-11-10)
