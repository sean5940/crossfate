<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-11-01
last-reviewed: 2026-11-01
status: done
epic-key: result-expectation-gap
task-id: TASK-5
deps: [TASK-0m, TASK-1, TASK-2, TASK-3, TASK-4, TASK-14, TASK-15, TASK-17]
kind: impl
owner_function: engineer
risk: high
implements: [REQ-result-expectation-gap-001, REQ-result-expectation-gap-002, REQ-result-expectation-gap-003, REQ-result-expectation-gap-006, REQ-result-expectation-gap-007, REQ-result-expectation-gap-022, REQ-result-expectation-gap-024, NFR-result-expectation-gap-04, UX-result-expectation-gap-01, UX-result-expectation-gap-02]
tested-by: [TC-result-expectation-gap-001, TC-result-expectation-gap-002, TC-result-expectation-gap-003, TC-result-expectation-gap-006, TC-result-expectation-gap-007, TC-result-expectation-gap-008, TC-result-expectation-gap-009, TC-result-expectation-gap-028, TC-result-expectation-gap-033, TC-result-expectation-gap-034, TC-result-expectation-gap-035]
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
  - .planning/epics/result-expectation-gap/context/TASK-0a.md
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
related: []
supersedes: null
superseded-by: null
evidence: verify-result-expectation-gap-TASK-5-58663b5f18c2
---

# TASK-5: 결과 페이지를 운세 요약 → 유료 안내 자리 → 유형 이름·그림 → (창작자만) 반응 항목 → 접힌 구획 순서로 조립하고 다른 브라우저 응답에서 반응 묶음을 뺀다

## 1. 목적

- 연결되는 brief 능력 (Capability): ADR-0016 2절 페이지 조립·접힌 구획 목록·결과 본문 밖·저장된 반응 읽기 실패·창작자가 아닐 때의 응답·덩어리 세기, UXDR-0015, brief.md 5.1·5.2. REQ-result-expectation-gap-001·002·003·006·007·022·024, NFR-result-expectation-gap-04.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 결과를 열면 첫머리에 그 결과의 운세 요약 3줄, 바로 뒤 유료 안내, 그 아래 유형 이름·그림이 보이고 나머지는 제목 줄로 접혀 있다. 결과를 만든 브라우저에서만 반응 항목이 보이고 저장된 반응이 고른 상태로 나온다. 링크를 받은 사람의 응답에는 반응 묶음이 없다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `apps/web/server/result-view/assemble.ts` 의 `assembleResultBody`(성격 설명 첫 구획, 창작자면 반응 항목이 된 특징 문장 앞 n 개를 뺌, 다른 브라우저면 특징 문장 전체를 맨 앞, 본문이 빈 구획 없음, `saved` 는 지금 항목 키만).
  - `ResultBody.tsx`(서버 컴포넌트): `result_body` 직계 자식은 `fortune_summary`·`paid_slot`·`type_block`·(창작자이고 항목 3개 이상이면) `ReactionList`·`FoldedSectionList` 뿐이다. 운세 요약은 연한 바탕 칸, `ul > li` 3줄, `--fs-lead` 크기. `paid_slot` 안은 지금 리포트 자리(`ReportArea`·`PurchaseReceipt` 또는 `Paywall`/`LuckReportView`·`GenderPick`)를 마크업·문구·동작 그대로 넣고 사기 전 결제 진입 요소에 `paid_checkout_entry` Key 만 더한다. 문장 구획 본문의 문장마다 `section_sentence` Key.
  - `apps/web/app/[locale]/result/[id]/page.tsx`: 결과 읽기 → `getCreatorCheck().isCreator(id, await readRequestCookieHeader())` → 창작자면 `listReactions`(throw 면 `{}` 와 서버 로그), 아니면 반응 저장소를 부르지 않는다. 요청 쿠키를 읽어 동적 렌더다. 운세 요약 `short`·반응 항목 3개 미만이면 결과 id 로 서버 로그 한 줄.
  - 지금 본문 구획(성격 설명 밖 영역 구획, 인생·대운 흐름, 올해 칸, 시기, 조심할 것, 행운 칸, 계산 근거 `details`)을 지금 순서·제목 그대로 접힌 구획으로 옮긴다. 계산 근거(교차 비교) `details` 는 같은 접힘 모양의 한 구획이 된다. 머리 요소는 머리줄 한 줄로 줄이고, `ShareBar`·궁합 초대 링크·`DeleteReading` 같은 페이지 끝 요소는 `result_body` 밖 `section_list` 뒤에 조작만 둔다. 실제 구획·요소 목록은 TASK-0a 대응표를 따른다.
  - `result-page-element.ts` 는 새 페이지를 그대로 감싼다(몸체 그대로).
  - Source `docs/adr` 의 구획 순서 ADR(ADR-0005)과 교차 비교 접힘 ADR(ADR-0003)에 Product ADR-0016 을 가리키는 줄을 더한다(ADR-0016 N절).
  - 회귀: 기존 교차 비교 `details` 시험을 새 접힘 모양으로 고치고 뜻(처음에 접혀 있다)은 남긴다. open-to-unlock 인수 TC 가 리포트 자리의 문서 위치를 단언하면 위치만 고치고 Key·문구·상태 단언은 그대로 둔다(테스트 계획 5절).
  - 디자인 값은 UXDR-0015 와 `~/.ai-config/references/ui-quality.md` 를 따른다.
- 명시적 제외 (non-goals): 리포트 자리 안 표시·결제 흐름 바꾸기(REQ-result-expectation-gap-006), 문장 고르기와 사전 글(TASK-1·8), fortune-calendar 쪽 Key 와 동작 바꾸기(그 에픽 자리는 INDEX N절 상류 확인 요청 4 의 답 전까지 ADR-0016 2절 규칙대로 접힌 구획 안에 두되, fortune-calendar 가 epic root 에 없으면 해당 없음). 없는 결과·서버 오류 화면(PRD 5절).
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): open-to-unlock 인수 TC 의 리포트 자리 Key·문구·상태 단언, `/api/open-step/open`, 결제 진입·`GenderPick`·결과 지우기·공유·궁합 초대 동작, 개인 결과 `robots` noindex 메타, 궁합 페이지.

## 3. 의존성

- 선행 task: TASK-0m, TASK-1(결과 읽기·고르기), TASK-2(창작자 판정·`getReactionStore`), TASK-3(`FoldedSectionList`·결과 문구), TASK-4(`ReactionList`·반응 문구), TASK-14(운세 요약 문장 나누기·`birthTimeKnown`·새 문구·조립 모델 꼴), TASK-15(Q-30~33 뒤 판 인수 TC·영어 문맥·`ko` 골든), TASK-17(Q-34·35 뒤 판 인수 TC·결과 아이디가 든 사지 않음 골든)
- 외부 자원·결정: 이달 운세 문장이 없거나 합이 3 미만인 결과가 있으면 TC-002 가 green 이 될 수 없다(INDEX N절 상류 확인 요청 1). 그 답이 CR 이면 이 task 를 blocked 로 두고 재계획을 기다린다. fortune-calendar 자리 답(상류 확인 요청 4).

## 4. 검증 기준

- [ ] V1 [integration]: `corepack pnpm test test/acceptance integration_test/acceptance`(CIC-0002 명령)에서 TC-result-expectation-gap-001·002·003·006·007·009·028·033·035 가 통과한다. TC-035 출력의 열두 줄 `접힘 밖 덩어리: <n> (<경우>)` 를 PR 본문에 싣는다.
- [ ] V2 [golden]: 같은 명령에서 TC-result-expectation-gap-008 이 여섯 경우 모두 통과한다(리포트 자리 안 HTML 이 바꾸기 전 골든과 같다).
- [ ] V3 [widget]: 같은 명령에서 TC-result-expectation-gap-034 가 통과한다.
- [ ] V4 [integration]: open-to-unlock 인수 TC 전부가 이 PR 에서 green 이다. 위치 단언을 고친 TC 가 있으면 고친 줄과 까닭(위치만, Key·문구·상태 단언 그대로)을 PR 본문 표에 적는다.
- [ ] V5 [static]: `rg -n "listReactions" apps/web/app` 의 호출이 창작자 분기 안 하나뿐이다. `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web` 에서 이 task 가 고친 파일의 위반이 0이다. 375px·1280px 에서 결과 페이지를 띄워 가로 넘침 0, 첫 화면(폭 375)에 운세 요약 3줄과 유료 안내 자리 윗부분이 들어오는지, 키보드로 구획을 펼치고 반응을 고를 수 있는지 본 결과를 PR 본문에 적는다.
- [ ] V6 [static]: `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령).

## N. Notes

- stack_references: `~/.ai-config/stacks/nextjs/*.md`, `~/.ai-config/references/ui-quality.md`
- 결과 페이지가 공유 캐시에 실리면 창작자 응답이 다른 브라우저에 나간다(ADR-0016 3절 리스크). 운영 `Cache-Control` 은 TASK-9 체크리스트의 배포 뒤 확인이 본다.
- TASK-3 V3 에서 옮겨 온 확인(2026-11-02 대화 세션): 접힌 구획 목록은 이 task 가 페이지에 끼운 뒤에야 그려지므로 375·1280 폭, 키보드만(Tab·Enter·Space), 동작 줄이기에서 접힘 목록을 띄워 본 결과(가로 넘침 없음, 포커스 늘 보임)를 이 PR 본문에 적는다. `python3 ~/.ai-config/scripts/ultra/web_shot.py --out .shots/TASK-5 /ko/result/<픽스처 결과 아이디>` 로 찍고 끝 줄과 장마다 한 줄을 옮긴다. 키보드 확인처럼 래퍼가 재지 않는 항목은 미확인으로 적는다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: 인수 시험 하네스가 base 와 어긋나고(영어 판 404, 옛 결제 폼 골든), 이달 운세 문장이 없고, TC-003 과 명세의 빈 구획 규칙이 충돌해 사람 판단이 필요합니다. · 세션 156fbce4-ea64-4f94-9540-d8b24a45b799 · 기록: ultra_run_one (2026-11-02)

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-30~33 뒤)

- 위 `needs_human` 의 넷은 S3 재진입으로 풀렸다(`context/TASK-0a.md` 2.1, `context/TASK-0b.md` 2절). (1) 이달 운세 없음 → Q-30: 운세 요약은 올해 운세 글을 `splitFortuneSentences` 로 나눈 앞쪽 1~3줄이다. (2) `en` 결과 페이지 404 → Q-33: 인수 시험이 ADR-0021 `enabledLocales()` 를 시험 안에서 대체해 `en` 을 연다. (3) 옛 결제 폼 골든 → Q-33: 골든을 지금 main 결제 화면(`CheckoutOpenStepBlock`) 판 `ko` 세 상태로 다시 뽑는다. (4) TC-003 과 빈 구획 → Q-31: 문장이 0개인 구획은 제목째 뺀다, TC-003 이 그것을 단언한다. 새 심볼은 TASK-14, 다시 쓴 TC·도우미·골든은 TASK-15 가 맡아 deps 에 더했다. 재개 조건은 TASK-14·TASK-15 done 이다. 이 task 의 PR 에서 TC 파일과 골든을 고치지 않는다.
- 2절·4절을 새 판으로 이렇게 읽는다.
  - 운세 요약: `ul > li` 는 3줄이 아니라 1~3줄이고 빈 줄 자리·채움 글이 없다. `short` 로그 대신 0문장일 때만 결과 id 로 서버 로그 한 줄이고 그때 운세 요약 덩어리는 제목만 그린다. 출생 시각을 넣지 않은 결과는 운세 요약 덩어리 안, `ul` 뒤에 `birth_time_notice`(`p`) 한 줄을 둔다. 지금 `ProfileHero` 뒤에 있는 시각 없음 안내 `p` 는 이 자리로 옮기고 결과 본문 밖에 남기지 않는다(문구 비교는 TASK-14 V3 표). V5 의 「첫 화면에 운세 요약 3줄」 은 「운세 요약 줄 전부(1~3)」 로 읽는다.
  - `paid_slot`: `isPaidSaleOpen(locale)`(지금 `en` 은 거짓)이 거짓이면 안을 렌더하지 않는 빈 요소 `data-empty="true"` 로 같은 자리에 두고 테두리·여백을 그리지 않는다. 지금 페이지의 `shouldOmitPaidOffer`·`OfferArea`·`CheckoutOpenStepBlock` 갈래는 자리 안 표시라 그대로 넣는다. `assembleResultBody` 는 `paidSaleOpen` 을 받아 모델에 싣는다.
  - 접힌 구획: 결과 문장이 0개인 구획은 제목째 `sections` 에서 뺀다(`kind: 'custom'` 은 빼지 않는다). fortune-calendar 의 `YearArea`·`PeriodDeepArea`·`PastPeriodList` 는 올해 운세 구획 본문 안에, 그룹 자리와 남은 판 자리는 각각 접힌 구획 하나로 목록 끝에 둔다(지금 페이지에서는 `GroupArea`·`KeptDeepPanel` 로 보인다. 컴포넌트와 ADR-0016 의 자리 이름 대응을 PR 본문에 적는다)(ADR-0016 2절 「fortune-calendar 자리」, 지금 epic root 에 그 자리가 있어 해당한다). fortune-calendar 쪽 Key 와 동작은 바꾸지 않는다. 2절 명시적 제외의 「fortune-calendar 가 epic root 에 없으면 해당 없음」 은 더 쓰지 않는다.
  - V4: 이 PR 이 깨뜨린 `result-expectation-gap` 밖 인수 시험(open-to-unlock·fortune-calendar·seo-geo-aeo·global-launch)은 QA 소유 경로라 이 PR 에서 고치지 않는다. PR 본문에 그 시험 이름과 실패한 단언 줄을 표로 적고, 고치는 일은 TASK-16 이 이 task 뒤에 한다. 위치·접힘 밖 노출 단언이 아닌 실패(Key·문구·상태·결제 동작)는 회귀라 이 PR 에서 코드로 고친다.
  - V1 의 `en` 경우는 TASK-15 의 영어 문맥 대체로 렌더된다. TC-035 출력은 열네 줄이다.
- 결과 읽기의 `yearFortune` 이 fortune-calendar 올해 단계(`yearFortuneLine`)를 따르는 분기를 TASK-14 가 어댑터에 두지 못했으면(TASK-14 V3 한 줄) 이 task 가 페이지에서 그 글을 `yearFortune` 으로 넘긴다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TASK-5 PR #311 은 draft 로 열었고, 인수 시험 둘(결과 순서, 결제 진입)이 시험 쪽 충돌로 남아 시험을 고칠지 사람 판단이 필요해 멈춤 · 세션 91ecd882-c7b9-4274-8373-a86984a7a401 · 기록: ultra_run_one (2026-11-02)

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-34·35 뒤)

- 위 둘째 `needs_human` 의 두 시험 충돌은 S3 재진입으로 풀렸다(`context/TASK-0a.md` 2.1, `context/TASK-0b.md` 2절). 결과 순서 → Q-35: 기대 구획 목록을 그 결과 읽기에서 문장이 1개 이상인 구획으로 만들고 만들어지지 않는 구획(성별 없는 결과의 대운 구획)을 요구하지 않는다(TC-003). 결제 진입 → Q-35: 사지 않음 골든을 결과 아이디가 든 결제 진입 렌더로 다시 뽑는다(TC-006·008). 같은 재진입에서 Q-34·UXDR-0020 이 판매가 닫힌 언어 판의 유료 안내 자리를 바꿨다. 다시 쓴 TC·골든은 TASK-17 이 맡아 deps 에 더했다. 재개 조건은 TASK-17 done 이다. 이 task 의 PR 에서 TC 파일과 골든을 고치지 않는다(앞 소절 그대로).
- 2절·4절과 앞 소절을 새 판으로 이렇게 읽는다.
  - `paid_slot`: 앞 소절의 「`isPaidSaleOpen(locale)` 이 거짓이면 빈 요소 `data-empty="true"`」 는 더 쓰지 않는다. 자리를 둘지는 `shouldOmitPaidOffer(locale, purchased)`(ADR-0021) 하나로 정한다. 거짓이면 언어 판·판매 켜짐 여부와 상관없이 운세 요약 바로 다음에 자리를 두고 안은 그 구매 상태의 기존 표시(산 결과는 `ReportArea` 등, 결제 진입·가격 없음)다. 참이면(판매가 닫힌 `en` 의 사지 않은 결과) `paid_slot` 을 렌더 트리에 넣지 않고 운세 요약 다음이 `type_block` 이다. `purchased` 는 결제 확인되고 환불되지 않은 luck-deep 구매가 있는가이고 `getReportView` 한 번의 결과(`pre_open`·`opened`)에서만 얻는다(ADR-0016 3절 리스크). 지금 페이지의 `purchase !== null`(`findUnlockedPurchase`)이 결제 확인 전·환불 구매에서 참이면 이 판정으로 바꾼다. global-launch 스위치 인자(`saleContext.globalLaunch`)는 그대로 넘긴다.
  - 모델·컴포넌트 꼴: `ResultBodyModel.paidSaleOpen`(TASK-14 가 둔 칸)을 `paidSlotShown` 으로, `assembleResultBody` 인자도 `paidSlotShown` 으로 바꾸고 `ResultBodyProps.paidSlot` 은 `JSX.Element | null` 이다(ADR-0016 6절). 페이지는 `paidSlotShown` 이 거짓이면 리포트 자리를 만들지 않고 `null` 을 넘긴다.
  - 덩어리 세기: `data-empty` 예외가 없다. `en` 사지 않음은 창작자 3·다른 브라우저 2, 그 밖은 4·3 이다(TC-035 열네 줄).
  - 접힌 구획: 앞 소절 그대로 문장 0개 구획은 제목째 뺀다. 대운 구획이 만들어지지 않는 결과에서 그 구획이 목록에 없어야 한다(TC-003).
  - 결제 진입: 사기 전 결제 진입 요소(`paid_checkout_entry`)의 마크업·`href`·`action` 은 merge-base 판 그대로다. TC-006 의 「진입 값이 `R_MAIN` 결과 id 를 담는다」 를 세우려고 진입 마크업을 바꾸지 않는다(Q-35 「구현을 시험에 맞추지 않는다」, AC-result-expectation-gap-007).
- PR #311(draft)을 이 판에 맞춰 이어 쓰거나 새로 연다. V1 의 TC-001·003·006·007·035 와 V2 의 TC-008 은 TASK-17 판으로 판정한다.

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-36·37 뒤)

- 상류가 다시 바뀌었다(`context/TASK-0a.md` 2.1 「기존 인수 시험 맞추기」 결제 진입 줄·3절 결제 진입 행, `context/TASK-0b.md` 2절 TC-006·008). Q-36: 사지 않은 결과의 결제 진입은 결과 id 를 마크업에 담지 않는 지금 폼 그대로이고 TC-006·008 의 결과 id 단언이 빠졌다. 사지 않음 골든은 지금 렌더 그대로다. 앞 소절의 「결제 진입 마크업은 merge-base 판 그대로, 진입 마크업을 바꾸지 않는다」 는 그대로다. Q-37 은 이 에픽 시험 폴더의 대입 검사 범위라 이 task 의 코드와 상관없다. 재개 조건은 앞 소절대로 TASK-17 done 이다.
- V1 의 TC-006 에 「진입을 누른 결과」 단언이 더해졌다: 진입을 제출하면 luck-deep 결제 화면이 열리고 그 흐름의 구매 기록 `target_id` 가 그 결과 id 다. 지금은 페이지가 `Paywall` 에 `targetId={id}`·`action={unlockReport}` 를 넘기고 `SaleCheckoutForm` 이 그 prop 으로 `FormData` 를 만들어 서버 액션을 부르는 길로 선다. 리포트 자리를 `paid_slot` 안으로 옮길 때 이 prop 둘과 `sale`·`payerName`·`preview` 를 바꾸지 않는다. `paid_checkout_entry` Key 는 진입 요소에 속성 하나로만 더한다(TC-008 이 그 속성을 지운 뒤 골든과 견준다).
- ADR-0016 N절이 TASK-0a 에 맡긴 Q-36 확인(결과 id 를 넘기는 길, 구매 기록 `target_id`)은 계획 세션이 길을 `context/TASK-0a.md` 3절에 적었고 `target_id` 관측은 TASK-17 의 TC-006 이 한다. 이 task 의 PR 본문에는 TC-006 의 그 단언이 이 PR head 에서 green 인 것만 적는다.

### S4a 재계획 (2026-11-02, Q-result-expectation-gap-38 뒤)

- Q-38 「결제창 요청만 확인」 [log:39]: TC-006 「진입을 누른 결과」 는 구매 기록이 아니라 결제창을 여는 요청 값(`FormState.checkout`)의 상품 id·대상 id 를 시험 도우미 `submitPaidCheckoutEntryForTest`(ADR-0016 6절, TASK-18)로 본다. 앞 소절의 「진입을 제출하면 luck-deep 결제 화면이 열리고 그 흐름의 구매 기록 `target_id` 가 그 결과 id 다」 는 「도우미 반환이 `checkoutOpened` true, `productId` `'luck-deep'`, `targetId` 가 그 결과 id 다」 로 읽는다. 도우미는 TASK-18 이 짓고 TASK-17 이 그 위에서 TC-006 을 다시 쓴다(TASK-17 이 TASK-18 에 의존해 이 task 의 deps 는 그대로다).
- 리포트 자리를 `paid_slot` 안으로 옮길 때 `Paywall` 의 `targetId={id}`·`action={unlockReport}`·`sale` prop 을 바꾸지 않는다는 앞 소절 그대로다. 옮긴 뒤 TASK-18 도우미가 결제 진입 컴포넌트를 찾지 못하면 이 PR 에서 도우미의 찾는 길만 고치고(반환 칸과 결과 id 를 렌더에서 얻는 규칙 그대로) 고친 줄을 PR 본문에 적는다. 결제 진입 폼·`unlockReport`·결제 어댑터는 바꾸지 않는다.

### blocked 사유 (2026-11-02)

멈춘 이유: 워커가 사람 판단이 필요하다고 멈췄다 (`needs_human`)
재개 조건: 워커 로그·PR 본문에 남긴 질문의 답을 정한 뒤 todo 로 되돌린다
근거: 워커 마커 BLOCK_REASON=needs_human · 워커가 적은 이유: TC-003: 시험 249줄이 성별 없는 결과 `t01`에 10년 흐름 문장을 요구해 실패, 시험 파일(QA 소유) 수정 판단 필요. PR #318 은 draft 로 열어 둠 · 세션 75b729ee-5d92-4b78-a75a-17cd9fa126b1 · 기록: ultra_run_one (2026-11-02)

### blocked 사유 (2026-11-03)

멈춘 이유: 이 task 의 TC 실행 수가 진입 웨이브에서 얼린 TC 별 테스트 수(잠금 기록 tc_counts)와 다르거나 skip 이 있거나 red 다 (`tc_mismatch`)
재개 조건: TC 이름 앞머리·skip·실패를 고친 커밋을 PR 브랜치에 올린 뒤 todo 로 되돌린다
근거: PR #298 · head 6e142ed · tests: {"assigned": ["TC-result-expectation-gap-001", "TC-result-expectation-gap-002", "TC-result-expectation-gap-003", "TC-result-expectation-gap-006", "TC-result-expectation-gap-007", "TC-result-expectation-gap-008", "TC-result-expectation-gap-009", "TC-result-expectation-gap-028", "TC-result-expectation-gap-033", "TC-result-expectation-gap-034", "TC-result-expectation-gap-035"], "counts": {"TC-result-… · 검증: sdlc_task_verify (2026-11-03)
