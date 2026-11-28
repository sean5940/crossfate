<!-- template: context/v1.0 -->
---
doc-type: context
created: 2026-11-01
last-reviewed: 2026-11-13
status: active
epic-key: result-expectation-gap
input-docs:
  - .planning/epics/result-expectation-gap/brief.md
related:
  - .planning/epics/result-expectation-gap/context/TASK-0b.md
  - .planning/epics/result-expectation-gap/tasks/INDEX.md
supersedes: null
superseded-by: null
---

# result-expectation-gap 설계 사본 (S4b 워커용, 엔지니어 트랙)

S4b 워커는 Product 저장소를 읽지 못한다. S4a 계획 세션이 입력 사본에서 승인된 ADR-0016~0020 의 2절(결정)과 6절(공개 API 시그니처), N절이 S4a·TASK-0a 에 맡긴 확인 항목, ADR-0020 7절을 옮기고 S4a 가 Source 에서 본 것을 적었다. 인용 줄(`> `)은 원문 그대로다. 원문과 다르면 원문이 이긴다. UX 원문은 brief.md 5절에 있다.

## 1. 입력 sha256

| Product 경로 | git blob | sha256 |
|---|---|---|
| decisions/adr/0016-result-page-assembly.md | 04b311142e962491e178f53269db0928d48e64b7 | 43f3fa732b5088e10509ff2efb16be1adea4f27f3c42e3131a475285de00d4a0 |
| decisions/adr/0017-reaction-store-and-api.md | 46e3e3c7567bc4fc2fcb4ef58395039daf9d74a7 | 501d37a8ec5c2b000e46aad8a5cf2f594fcd32672d7e413cd444b455633bf3a5 |
| decisions/adr/0018-operator-tally-and-conversion.md | 6f581ed9e96819db3f174568d57fe9b687dfa188 | af84f432d64c8a31bdb7f0a158371a60b3c889e2c4ef742ce1b6b97dbd5f22c6 |
| decisions/adr/0019-korean-sentence-rewrite-guard.md | 7ac271614911ee023e0aee5158df83803b0848e8 | 43d4960caa2b226634c1f73a934083a4b2c492c430c5dd842d73428a7a9a1a07 |
| decisions/adr/0020-deployment.md | 03f69fafa7f9163c23393ab78b33d074d5b5d34a | 4a7d5f71392001098e19ee2aa102c3d4ad8c621a1e4f770f75a162ca19c84939 |
| epics/result-expectation-gap/prd.md | b22ff1b16271617b06ee420cae6ea5add86d2fef | ad35f32d28d541ae52543e06699eaae730399b98e2791482bb660012cbb19e16 |
| epics/result-expectation-gap/test-plan.md | 0964bf5041ee02212a1a24ad05e0675e15a06182 | bf905557020791cb26f6983fa8cf5d573a26e8c2c66437d1dcbfd564c8bf486d |
| decisions/uxdr/0020-paid-slot-for-buyers-when-sales-off.md | 97df1cd6c943e9d90a23c14a8becf7ca5908c797 | 459761d9f33b34ccce6d24a3af2640a92ab66b5afbc1c93d87c425944e5e368a |

2026-11-02 S3 재진입으로 ADR-0020(첫 판 blob `d73934979ef1691077eecc7bd514e7d3e050d9bf`)과 테스트 계획(첫 판 blob `ba6d672be27a99dcca158bca24cccbb45d4e080c`)이 바뀌어 위 값을 새 판으로 고쳤다. 다른 ADR 은 같다.

같은 날 Q-result-expectation-gap-29 답(「기준 999원으로 내림」) 뒤 S3 재진입으로 ADR-0018(앞 판 blob `b34e91e883db01572a5682579c8cbdb491f983c6`), ADR-0020(앞 판 blob `b93c1588c8e6dd90eaede875ba965fbd63e9c960`), 테스트 계획(앞 판 blob `73aa8ae793159ab49337603688c57ab8814f387f`)이 다시 바뀌어 위 값을 그 판으로 고쳤다. 바뀐 것은 테스트 결제 기준값 1000 → 999 와 그에 딸린 문장(2.3 2절·6절, 2.5 배포 순서 2·6절 근거 줄, TC-result-expectation-gap-020·022)뿐이다.

같은 날 S3 재실행(새 답·새 질문 없음) 뒤 ADR-0016~0020(앞 판 blob 은 위 표의 옛 값 `a31bdd2…`·`8162dfd…`·`07f6f29…`·`a5a5154…`·`be9af38…`)과 테스트 계획(앞 판 blob `d3779b39a75de4e2bbc007e92cdee7c624bd55ed`)이 다시 바뀌어 위 값을 그 판으로 고쳤다. S4a 계획 세션이 이 사본의 2.1~2.5 인용(2절 결정·부연, 6절 시그니처)을 새 판과 대조했고 다른 곳이 없었다. 바뀐 것은 ADR 1절 제약과 N절의 「`[S3]` 질문 Q-result-expectation-gap-28·29 가 이 ADR 에 닿지 않는다」 기록, ADR-0018 N절의 기준값 글(999), ADR-0020 N절과 7절 원문 범위(아래 2.5 의 7절 요약을 원문에 맞춰 리포트 단계를 적었다), 테스트 계획 N절 12(TC 기대값 그대로)다.

같은 날 Q-result-expectation-gap-30~33 답 뒤 S3 재진입(PRD 재승인 포함)으로 위 일곱 파일이 모두 바뀌어 위 값을 그 판으로 고쳤다(앞 판 blob 은 이 표의 옛 값 `afde389…`·`185bfb0…`·`79508bc…`·`65cb353…`·`c8b8e42…`·`847a15e…`·`731c4ab…`). 결정·시그니처가 바뀐 곳은 ADR-0016(운세 요약은 올해 운세 글 문장 나누기, `splitFortuneSentences`·`FORTUNE_SENTENCE_*`, `pickFortuneSummary(year)` 의 `{ lines, sentenceCount }`, `ResultReading.monthFortune` 빼고 `birthTimeKnown` 더함, `birth_time_notice`, `ResultBodyModel.paidSaleOpen`·`fortuneSummary.birthTimeNotice`, `en` 의 빈 `paid_slot`, 빈 구획 빼기, 기존 인수 시험 맞추기, 새 문구 값)과 ADR-0019(이달 운세 없음, 올해 운세 글 1문장 이상, `listYearFortuneTexts`)다. 아래 2.1·2.4 인용을 새 판으로 고쳤다. ADR-0017·0018 은 N절 기록만, ADR-0020 은 실패 관측의 0문장 로그와 `privacyPageElement` 주석의 영어 켜기 방식만 바뀌어 2.5 의 그 두 줄을 고쳤다.

같은 날 Q-result-expectation-gap-34(「산 사람에게는 보임」 [log:35])·35(「시험을 고침」 [log:36]) 답 뒤 S3 재진입으로 ADR-0016(앞 판 blob `124130d…`), ADR-0020(앞 판 blob `bae5b68…`), 테스트 계획(앞 판 blob `61eb6c7…`)이 바뀌고 UXDR-0020(판매가 꺼진 언어 판에서도 산 결과에는 유료 안내 자리를 보인다)이 새로 생겨 위 값을 그 판으로 고쳤다. 결정·시그니처가 바뀐 곳은 ADR-0016 하나다: 유료 안내 자리 유무를 `isPaidSaleOpen(locale)` 대신 ADR-0021 의 `shouldOmitPaidOffer(locale, purchased)` 로 정하고(산 결과는 판매가 꺼진 판에서도 자리를 둔다), 사지 않은 결과는 빈 `data-empty` 요소 대신 `paid_slot` 을 렌더 트리에서 뺀다. `ResultBodyModel.paidSaleOpen` → `paidSlotShown`, `assembleResultBody` 인자도 `paidSlotShown`, `ResultBodyProps.paidSlot` 은 `JSX.Element | null`, 덩어리 세기의 `data-empty` 예외가 없어졌고, 「기존 인수 시험 맞추기」 에 Q-34·35 줄이 더해졌다. 아래 2.1 인용을 새 판으로 고쳤다. ADR-0020 은 7절 「다른 에픽 인수 시험」 문단에 Q-34·35 답의 시험 고치기(job 정의는 그대로)만 더해졌다.

같은 날 Q-result-expectation-gap-36(「단언을 빼고 골든 재추출」 [log:37])·37(「이 에픽 폴더로 좁힘」 [log:38]) 답 뒤 S3 재진입으로 ADR-0016(앞 판 blob `28be33a…`), ADR-0020(앞 판 blob `a22e892…`), 테스트 계획(앞 판 blob `1f088af…`)이 바뀌어 위 값을 그 판으로 고쳤다. 결정 문장과 6절 시그니처는 바뀌지 않았다. ADR-0016 은 1절 제약에 두 답을 더하고 2절 「기존 인수 시험 맞추기」 를 고쳤다: 결제 진입 골든은 결과 아이디 단언 없이 지금 렌더 그대로 다시 뽑고(Q-35 의 「결과 아이디가 든 렌더」 를 대신함), AC-result-expectation-gap-006 의 「그 결과의 결제 화면」 은 진입을 제출한 뒤 그 흐름의 구매 기록 `target_id` 가 그 결과 id 인지로 보며, `process.env.ENABLED_LOCALES` 대입 0줄 조건은 이 에픽 인수 시험 폴더에만 건다. 아래 2.1 인용을 새 판으로 고쳤다. ADR-0020 은 7절 CIC-0002 「다른 에픽 인수 시험」 문단만 같은 두 답으로 고쳤고 job 정의는 그대로다(2.5 요약에 한 줄 더함).

같은 날 Q-result-expectation-gap-38(「결제창 요청만 확인」 [log:39]) 답 뒤 S3 재진입으로 ADR-0016(앞 판 blob `948688d…`), ADR-0020(앞 판 blob `a310c53…`), 테스트 계획(앞 판 blob `6b2cee7…`)이 바뀌어 위 값을 그 판으로 고쳤다. 결정 문장과 운영 코드 시그니처는 그대로다. ADR-0016 은 1절 제약에 Q-38 답을 더하고, 2절 「기존 인수 시험 맞추기」 결제 진입 줄에서 AC-result-expectation-gap-006 관측을 진입 뒤 구매 기록 `target_id` 대신 결제창을 여는 요청 값(`FormState.checkout`)의 상품 id·대상 id 로 바꾸고 구매 기록 단언 셋을 두지 않는다고 적었으며, 6절에 시험 도우미 `apps/web/test-support/paid-entry-flow.ts`(`PaidEntryCheckoutObservation`·`submitPaidCheckoutEntryForTest`)를 더했고, N절 TASK-0a 확인 항목과 상류 확인 요청의 전제를 결제창 요청 값으로 고쳤다. 아래 2.1 인용을 새 판으로 고쳤다. ADR-0020 은 7절 CIC-0002 「다른 에픽 인수 시험」 문단에 Q-38 줄(결제 대행사 자격·결제 확인 웹훅 값이 필요 없고 job 환경에 결제 키를 더하지 않음)만 더했고 job 정의는 그대로다(2.5 요약에 한 줄 더함).

2026-11-13 S3 재진입(새 `[S3]` 답 없음, 이 에픽 뒤 승인된 ADR-0026·0027·0029 를 받아들임)으로 ADR-0016~0020(앞 판 blob `e40d4f7…`·`f6bd8d1…`·`4f69341…`·`c2911e7…`·`228363b…`)과 테스트 계획(앞 판 blob `2e07553…`)이 바뀌어 위 값을 그 판으로 고쳤다. ADR-0017·0018·0019 는 N절 기록만 바뀌었다. 결정이 바뀐 곳은 ADR-0016 2절 「ADR-0029 와의 관계」(결과 본문 순서·처음 펼침은 상류 확인 요청 답 전 구현 지시가 아님, 묶음 접힘·안내 카드·6절 칸은 ADR-0029 가 정본)와 「결제 진입」 끝 문장(도우미는 `guide_button` 링크가 여는 결제 화면을 탄다), ADR-0020 배포 순서 2 「배포 빌드 확인」 의 `baseCommit` 출처 갈래다. 그 원문은 `context/TASK-20.md`(ADR-0016)·`context/TASK-21.md`(ADR-0020)에 옮겼고 아래 2.1·2.5 인용과 다르면 그 두 파일이 이긴다. 테스트 계획 바뀐 TC 원문은 `context/TASK-19.md` 다.

같은 날 S4b 수리 세션의 사실 정정(ADR-0029 코드는 `origin/main` 7eb59099 에도 epic root 4feec4e1 에도 없고 `origin/epic/epic-20261104` 스텁에만 있다) 뒤 S3 재진입으로 ADR-0016(앞 판 blob `1e39a21…`), ADR-0020(앞 판 blob `c92caba…`), 테스트 계획(앞 판 blob `55e2a58…`)이 다시 바뀌어 위 값을 그 판으로 고쳤다. ADR-0016 은 이 에픽의 기준을 epic root 의 지금 코드(main 과 ADR-0026·0027, ADR-0029 없음)로 정하고 ADR-0029 의 것을 짓지 않는다고 했다. 「페이지 조립」 번호 순서와 「접힘 구현」 의 처음 모두 접힘은 다시 이 에픽 S4 의 구현 지시이고, 결제 진입은 결과 화면 안 기존 진입(`Paywall` 폼, `paid_checkout_entry`)이다. 상류 확인 요청 「결과 본문 순서와 처음 펼침」 은 거뒀다. 결정 문장과 6절 운영 시그니처 칸은 첫 판 그대로라 아래 2.1 인용이 다시 맞다. ADR-0020 은 7절 「다른 에픽 인수 시험」·전제 줄에 같은 사실을 적었고 job 정의는 그대로다. 그 원문과 테스트 계획 새 판의 바뀐 TC 원문은 `context/TASK-22.md` 에 옮겼다. `context/TASK-19.md`·`TASK-20.md` 는 걷은 task 의 옛 사본이라 따르지 않는다.

2026-11-15 S3 재진입(새 질문·답 없음, PRD 그대로)으로 ADR-0016(앞 판 blob `a619424…`), ADR-0017(앞 판 blob `2d0eecd…`), 테스트 계획(앞 판 blob `5b7610c…`)이 바뀌어 위 값을 그 판으로 고쳤다. 바뀐 곳은 셋 모두 N절의 2026-11-15 줄(Product 루트 DESIGN.md 에 다른 에픽 몫 줄이 더해진 것을 대조한 기록, 테스트 계획 N절 20)과 머리 `last-reviewed` 뿐이다. 2절 결정·6절 시그니처·TC 글과 기대값은 그대로라 아래 2.1·2.2 인용과 `context/TASK-22.md` 2·3절 사본이 그대로 맞다.

2026-11-21 S3 재진입(새 질문·답 없음)으로 ADR-0016(blob `4ad1000…`), ADR-0020(blob `29f2d4f…`), 테스트 계획(blob `ed3fc3b…`)이 다시 바뀌었다. UXDR-0043(폭 1280 두 단 배치)이 들어왔고 폭 배치 줄만 더해졌다. 이 파일 표의 앞 판 blob(ADR-0016 `04b3111…`, ADR-0020 `03f69fa…`, 테스트 계획 `0964bf5…`)은 고치지 않았다. 폭 배치 원문과 새 blob 은 `context/TASK-23.md` 에 있고 아래 2.1·2.5 인용과 폭 배치 줄이 다르면 그 파일이 이긴다.

## 2. ADR 원문

### 2.1 ADR-0016 결과 페이지 조립

제목: 결과 페이지는 서버가 한 번 만든 결과 읽기에서 운세 요약·접힘 밖 덩어리·접힌 구획을 조립하고, 결과를 만든 브라우저는 기존 결과 소유 쿠키로만 가린다

2절 원문:

> **결정**: 결과 페이지 서버 렌더가 따로 된 원천 모듈에서 그 결과의 결과 읽기(`ResultReading`, 고른 문장마다 출처 자리 포함)를 한 번 받아 순수 함수로 운세 요약(올해 운세 글을 `splitFortuneSentences` 로 나눈 앞쪽 1~3줄과 출생 시각 없음 안내)·반응 항목·접힌 구획 목록을 만들고, 결과를 만든 브라우저 판정(`CreatorCheck`, 기존 결과 소유 쿠키 검증)이 참일 때만 반응 항목 묶음과 저장된 반응을 읽어 응답에 싣는다.
>
> - 결과 읽기(`ResultReading`). 기존 결과 계산과 문장 고르기의 출력을 바꾸지 않고 꼴만 옮기는 어댑터가 `result-reading-source.ts` 의 `getResultReadingSource().reading(resultId, locale)` 이다. 고른 문장은 모두 `ReadingSentence { text, source }` 이고 `source` 는 그 문장을 낸 판정과 자리(`{ system, verdict, slot }`)다. `slot` 은 그 판정의 문장 목록 안 순번(0부터)이다. 이것이 REQ-result-expectation-gap-017 의 "출처 자리" 와 같은 값이고 ADR-0019 의 골든이 같은 값을 본다. 모듈을 따로 둔 까닭은 ADR-0001 `report-content-source.ts` 와 같다. 테스트가 `vi.mock` 으로 바꾼 픽스처가 페이지 렌더까지 닿는다. 결과가 없으면 null 이고 페이지는 지금의 없는 결과 동작 그대로다(PRD 5절).
> - 운세 요약(`pickFortuneSummary`, REQ-result-expectation-gap-002, AC-result-expectation-gap-002, Q-result-expectation-gap-30 답대로). 입력은 그 결과에 고른 올해 운세 글(`ResultReading.yearFortune`, 고른 항목이 여럿이면 문서 순서)이다. 이달 운세 문장은 코드에 없어 입력에 두지 않는다. 항목마다 `splitFortuneSentences` 로 나눠 순서대로 이어 붙인 목록의 앞 `min(3, 길이)` 개를 요약 줄로 쓴다. 나눈 문장은 앞뒤 공백만 걷고 줄이거나 덧붙이거나 합치지 않는다. 새 판정과 새 문장을 더하지 않고 다른 운세 문장(대운 흐름 등)으로 채우지 않는다. 문장 글은 고친 판(ADR-0019)이든 아니든 그 결과 읽기의 글 그대로다. 출력은 `{ lines, sentenceCount }` 이고 `sentenceCount` 가 3 미만이면 페이지는 있는 줄만 그리며 빈 줄 자리나 채움 글을 두지 않는다(UX-result-expectation-gap-01 default·notime). 이것은 정상 동작이라 로그를 남기지 않는다.
> - 문장 경계(`splitFortuneSentences`, PRD N절 "S3 가 확인할 것"). 글을 왼쪽부터 읽어 문장 끝 부호(`.` `?` `!` 와 전각 `。` `？` `！`) 하나 이상, 그 바로 뒤에 오는 닫는 따옴표·괄호(`"` `'` `”` `’` `)` `」` `』`) 0개 이상까지를 한 문장으로 끊되, 그 뒤가 공백·줄바꿈이거나 글 끝일 때만 끊는다. 그래서 `1.5배`·`3.`처럼 끝 부호 뒤에 바로 글자가 붙은 자리는 끊지 않는다. 줄바꿈은 끝 부호가 없어도 문장 경계다. 끝 부호 없이 글이 끝나면 남은 조각도 한 문장이다. 줄임표 `…` 는 끝 부호로 보지 않는다(말끝을 흐리는 표현이 문장 중간에 오기 때문이다). 공백만 남은 조각은 버린다. 이 규칙은 `FORTUNE_SENTENCE_END`·`FORTUNE_SENTENCE_CLOSERS` 상수와 함께 한 모듈에만 둔다. 시험은 이 함수를 오라클로 다시 쓰지 않고, 문장 경계를 사람이 적어 둔 픽스처 글(4문장·2문장)과 대조한다(AC-result-expectation-gap-002).
> - 0문장 글(PRD N절, UX-result-expectation-gap-01 empty). 고른 올해 운세 글이 나눠서 0문장이면 운세 요약이 비어 REQ-result-expectation-gap-001 과 함께 서지 못한다. S4a TASK-0a 가 문장 고르는 규칙이 올해 운세 글로 고를 수 있는 모든 값(한국어 다시 쓰기 뒤 값 포함)에 `splitFortuneSentences` 를 돌려 최소 문장 수와 1·2문장 글의 수를 N절에 적는다. 0 이 있으면 S4b 를 진행하지 않고 PRD N절대로 CR 로 돌린다. 런타임에 0문장이 나오면 페이지는 운세 요약 덩어리에 제목만 그리고(빈 요약 전용 표시는 만들지 않는다) 서버 로그에 결과 id 를 남긴다. ADR-0019 의 다시 쓰기는 올해 운세 글 값마다 문장 수를 1 이상으로 남겨야 한다(ADR-0019 2절).
> - 한국어 결과 페이지에서 fortune-calendar 의 올해 단계가 열려 올해 문장이 ADR-0005 `yearFortuneLine` 으로 바뀌면 그 글이 `yearFortune` 이다. 두 에픽 가운데 나중에 머지되는 쪽이 `ResultReading.yearFortune` 의 출처를 맞춘다.
> - 출생 시각 없음 안내(`birth_time_notice`, Q-result-expectation-gap-32 답대로, UXDR-0015 2절). `ResultReading.birthTimeKnown` 이 거짓인 결과만 운세 요약 덩어리 안, 요약 목록(`ul`) 뒤에 `p` 한 줄을 둔다. 문구는 `ResultLayoutMessages.birthTimeNotice`(UX-result-expectation-gap-01 3절)이고 요약 줄 수(1~3)와 상관없이 같은 자리다. 요약 줄로 세지 않고 `fortune_summary_line` Key 를 달지 않는다. 운세 요약 덩어리 안이라 접힘 밖 덩어리 수는 그대로다. 지금 구현이 이 안내를 계산 근거 구획 안에 접어 두었으면 이 자리로 옮긴다. 지금 코드에 같은 뜻의 정확도 안내 문구가 있으면 TASK-0a 가 화면 명세 문구와 대조해 N절에 적고, 글이 다르면 이 ADR 은 화면 명세 문구를 쓰며 다른 쪽 문구 키는 그 구획이 계속 쓰는 경우에만 남긴다.
> - 반응 항목(`pickReactionItems`, REQ-result-expectation-gap-007·009, AC-result-expectation-gap-008·011). 성격 설명 특징 문장 목록(`ResultReading.personality.features`, 문서 순서)의 앞 `min(4, 길이)` 개다. 길이가 3 미만이면 빈 배열을 내고 페이지는 반응 항목 묶음을 그리지 않으며 서버 로그를 남긴다. 그런 유형이 있는지는 TASK-0a 가 32개 유형의 특징 문장 수를 세어 N절에 적고, 있으면 CR 로 돌린다.
> - 항목 키(`itemKeyOf`). `<system>:<verdict>:<slot>` 이다. 예: `type32:<유형 코드>:0`. 체계와 판정 값이 키 안에 그대로 들어 키 하나가 판정 하나를 가리키고, 같은 판정의 다른 문장은 `slot` 으로 갈려 한 결과 안에서 항목마다 키가 다르다(AC-result-expectation-gap-011). 키는 문장 글을 담지 않아 ADR-0019 의 다시 쓰기 뒤에도 같다. 꼴은 `ITEM_KEY_PATTERN`(`^[a-z0-9_]+:[A-Za-z0-9_-]+:[0-9]{1,3}$`, 128자 이하)이고 `system`·`verdict` 값이 이 꼴을 벗어나면 어댑터가 소문자·밑줄로 옮긴 고정 이름을 쓴다(TASK-0a 가 N절에 대응표를 적는다).
> - 결과를 만든 브라우저(`CreatorCheck`). 요청의 Cookie 헤더에서 기존 결과 소유 쿠키를 검증해 그 결과 id 가 들어 있으면 참이다. 기존 결과 지우기와 `isOwner` 가 쓰는 검증 함수를 그대로 부르고 새 쿠키·저장 칸·주소 인자를 더하지 않는다. fortune-calendar 의 `OwnershipReader`(ADR-0007 6절)가 먼저 머지돼 있으면 `ownedResultIds(cookie).includes(resultId)` 로 같은 판정을 낸다. 서명이 틀리거나 쿠키가 없으면 거짓이다. 이 판정은 반응 항목 묶음과 반응 저장·지우기(ADR-0017)만 가르고 결과 본문·유료 안내 자리는 가르지 않는다(ADR-0001 의 접근 규칙 그대로).
> - 페이지 조립(`assembleResultBody`, 순수 함수). 입력은 결과 읽기, 창작자 여부, 저장된 반응(창작자일 때만), 로캘 문구다. 출력 `ResultBodyModel` 은 아래 순서다. 결과 본문 컨테이너(`result_body`)의 직계 자식은 이 다섯 가지 밖에 없다.
>   1. `fortune_summary`: 제목(`ResultLayoutMessages.fortuneSummaryTitle`, ko `올해의 운세`)과 `ul > li` 1~3줄, 출생 시각을 넣지 않은 결과면 그 뒤 `p`(`birth_time_notice`) 한 줄.
>   2. `paid_slot`: 기존 리포트 자리를 감싸는 컨테이너. 안은 ADR-0001 대로 `getReportView('luck-deep', id, …)` 가 `unchanged` 면 기존 사기 전 표시(기존 결제 진입 요소에 `paid_checkout_entry` Key 만 더한다), 아니면 `ReportArea` 다. 사기 전 표시의 결제 화면 쪽은 ADR-0023 의 `CheckoutOpenStepBlock` 그대로다. 자리 안 마크업·문구·동작은 바꾸지 않는다(AC-result-expectation-gap-007). 자리를 둘지는 `shouldOmitPaidOffer(locale, purchased)`(ADR-0021) 하나로 정한다(UXDR-0020). 거짓이면 언어 판과 판매 켜짐 여부에 상관없이 운세 요약 바로 다음에 자리를 두고, 산 결과면 안은 그 구매 상태의 `ReportArea`(열람 시각 없음: 목차·열기 전 안내·열어보기 버튼 / 있음: 본문)다. 산 결과의 자리 안에는 판매가 켜진 판에서도 결제 화면 진입·가격이 없으므로 판매 켜짐 여부로 자리 안이 달라지지 않는다. 참이면(판매가 꺼진 언어 판, 지금 `en` 의 사지 않은 결과) `paid_slot` 컨테이너째 렌더 트리에 넣지 않는다. 빈 요소·자리표시·대신할 안내를 두지 않고 운세 요약 바로 다음이 `type_block` 이다(UXDR-0020 부연, UXDR-0018 대안 A). 결제 확인 전·환불된 구매는 `purchased` 가 거짓이라 사지 않은 결과와 같다. global-launch 가 판매 판정을 `resolveSaleOffer`(ADR-0012)로 바꾸면 그 판정이 `isPaidSaleOpen` 자리를 대신하고 `purchased` 가 참이면 자리를 둔다는 규칙은 그대로다.
>   3. `type_block`: 기존 유형 그림과 이름을 한 줄로. 유형 이름 글은 지금 문구 그대로다.
>   4. `reaction_list`(창작자이고 반응 항목이 3개 이상일 때만): ADR-0017 의 `ReactionList` 에 항목·저장 값·문구를 넘긴다.
>   5. `section_list`: 접힌 구획 목록.
> - 접힌 구획 목록(`buildFoldedSections`, REQ-result-expectation-gap-003·004, UX-result-expectation-gap-02). 첫 구획은 성격 설명(`PERSONALITY_SECTION_ID`, 제목 `ResultLayoutMessages.personalityTitle`)이고 그 뒤는 지금 결과 화면의 구획 순서·제목 그대로다. 운세 요약에 쓴 문장은 원래 구획(올해·이달 운세)에도 그대로 남는다. 성격 설명 본문은 창작자면 특징 문장 가운데 반응 항목이 된 앞 n 개를 뺀 나머지와 그 밖의 성격 설명 문장을 원래 순서대로 두고, 창작자가 아니면 특징 문장 전체를 맨 앞에 원래 순서대로 두고 나머지를 잇는다(UX-result-expectation-gap-02 expanded·shared). 지금 따로 접혀 있던 교차 비교 구획(Source ADR-0003)도 같은 접힘 모양의 한 구획이 된다. 결과 문장이 0개인 구획(본문이 빈 구획)은 제목째 결과 화면 모델에서 뺀다(Q-result-expectation-gap-31 답대로 [log:32], UXDR-0015 2절). 빈 구획을 남기라고 단언하던 기존 인수 시험은 이 규칙에 맞춘다(아래 「기존 인수 시험 맞추기」).
> - 접힘 구현(`FoldedSectionList`, 'use client'). 구획마다 `button[aria-expanded][aria-controls]`(`section_toggle`)과 본문 `div[hidden]`(`section_body`)이다. 본문은 서버 렌더가 처음 HTML 에 담고(구획 본문은 서버 컴포넌트가 만든 `ReactNode` 를 prop 으로 넘긴다) 펼침은 컴포넌트 안 상태만 바꾼다. 라우터 이동·`fetch`·서버 액션을 부르지 않아 오프라인에서도 펼친다(AC-result-expectation-gap-005). 구획마다 펼침 상태가 따로이고 처음은 모두 접힘이며 기억하지 않는다(PRD 5절). 텍스트 구획의 문장 요소에는 `section_sentence` Key 를 단다. 교차 비교 구획처럼 문장 목록이 아닌 본문은 기존 마크업을 그대로 본문으로 넣는다.
> - fortune-calendar 자리. 두 에픽이 함께 운영에 서면 올해 영역·올해 상세 자리·지난해 목록은 올해 운세 구획 본문 안에, 그룹 자리와 남은 판 자리는 각각 접힌 구획 하나로 목록 끝에 둔다. 접힘 밖에 두면 결과 본문 직계 자식이 늘어 UX-result-expectation-gap-01 1절 순서와 NFR-result-expectation-gap-04 를 어긴다(창작자 문맥에서 남은 판이 둘이면 덩어리가 여섯). 이것은 승인된 fortune-calendar 화면 명세(UX-fortune-calendar-05·09)의 자리를 바꾸는 일이라 N절 상류 확인 요청으로 올린다. 답이 오기 전까지 S4 는 이 규칙대로 짓되 fortune-calendar 쪽 Key 와 동작은 바꾸지 않는다.
> - 결과 본문 밖. 기존 머리 요소는 머리줄 한 줄(제목·공유 같은 조작)로 줄이고 본문 문단을 두지 않는다. 결과 지우기 같은 페이지 끝 요소는 `section_list` 뒤, `result_body` 밖에 조작만 둔다(UXDR-0015 2절, UX-result-expectation-gap-01 N절). TASK-0a 가 지금 머리 요소와 페이지 끝 요소 목록을 N절에 적는다.
> - 불러오는 중(REQ-result-expectation-gap-016, AC-result-expectation-gap-020). `apps/web/app/[locale]/result/[id]/loading.tsx` 는 `ResultLoadingIndicator` 만 그린다. 진행 표시와 `ResultLayoutMessages.loading` 이 `role="status"` 이고 그 아래 회색 자리표시(줄을 그리지 않은 운세 요약 칸 하나·유료 안내 칸·구획 줄 셋)뿐이다. 응답 전에는 요약 줄 수를 모르므로 줄 수를 흉내 내지 않는다(UX-result-expectation-gap-01 loading). 결과 데이터를 받지 않아 유형 이름·그림과 성격 설명을 담을 길이 없다. `loading.tsx` 는 params 를 받지 못하므로 로캘은 클라이언트 `useParams()` 로 읽는다. 지금 `loading.tsx` 가 유형 이름이나 그림을 담으면 이 표시로 바꾼다.
> - 저장된 반응 읽기 실패. 창작자 문맥에서 ADR-0017 `listReactions` 가 throw 하면 페이지는 저장된 반응을 빈 값으로 두고 반응 항목 묶음을 고르지 않은 모양으로 그리며 서버 로그를 남긴다. 결과 페이지 전체를 오류로 만들지 않는다. 그 상태에서 누른 선택지는 저장 요청이 되어 서버 기록을 덮어쓴다(마지막 선택 하나라는 정의와 맞다).
> - 창작자가 아닐 때의 응답(REQ-result-expectation-gap-024, AC-result-expectation-gap-033). 페이지는 `CreatorCheck` 가 거짓이면 반응 저장소를 부르지 않고 `ReactionList` 를 렌더 트리에 넣지 않는다. 그래서 HTML 과 RSC 페이로드 어디에도 반응 항목·선택지·저장 값이 없다. 숨김 처리로 담지 않는다. 페이지는 요청 쿠키를 읽어 동적 렌더가 되며 공유 캐시에 실리지 않는다(3절 리스크).
> - UX Key. `data-ux-key` 에 `ux.result_expectation_gap.<NN>.<element>` 를 단다(ADR-0001 의 Key 속성과 같다). 문자열은 `resultUxKey(screen, element)` 한 곳에서 만든다.
> - 문구. 새 화면 문구(운세 요약 제목, 출생 시각 없음 안내, 성격 설명 제목, 불러오는 중)는 기존 문구 파일 자리(`apps/web/i18n/<locale>/`, ADR-0014 2절)에 키 `resultLayout.*` 로 두고 서버 페이지가 `getResultLayoutMessages(locale)` 로 골라 prop 으로 넘긴다. 값은 UX-result-expectation-gap-01·02 3절 표다. ko·en 둘 다 값이 있고 한쪽 값으로 대신 채우지 않는다(ADR-0014).
> - 접힘 밖 덩어리 세기(NFR-result-expectation-gap-04, AC-result-expectation-gap-026). 덩어리는 `result_body` 의 직계 자식 가운데 `section_list` 를 뺀 것이다. 창작자 넷, 아닌 곳 셋이다. 유료 안내 자리를 뺀 결과(판매가 꺼진 언어 판의 사지 않은 결과)는 창작자 셋, 아닌 곳 둘이다(UXDR-0020). 테스트가 세는 기준을 상수 `RESULT_BODY_CHUNK_ELEMENTS` 로 둔다. 빈 덩어리 요소가 없으므로 시험은 직계 자식 가운데 `section_list` 밖을 그대로 센다.
> - 기존 인수 시험 맞추기(Q-result-expectation-gap-33 답대로 [log:34]). 이 에픽 task 가 두 가지를 함께 고친다.
>   - 이 에픽 인수 시험의 도우미와 골든을 지금 main 기준으로 다시 맞춘다. 영어 페이지 문맥은 ADR-0021 의 `enabledLocales()`(환경값 `ENABLED_LOCALES`)를 시험 안에서 `vi.mock` 해 켜고 끝에서 되돌린다. job 환경 값에 기대지 않는다(ADR-0020 7절 전제). 이 에픽 인수 시험 폴더(테스트 계획 4절이 정한 이 에픽 하위 디렉터리) 안에는 `process.env.ENABLED_LOCALES` 에 값을 대입하는 줄을 두지 않는다. 이 조건은 이 에픽 시험 폴더에만 건다(Q-result-expectation-gap-37 답대로 [log:38]). 이 에픽 전부터 대입을 쓰던 fortune-calendar 인수 시험 파일은 이 조건 때문에 고치지 않는다. 그 파일을 이 목록 마지막 줄(구조 변경으로 깨지는 단언)로 고칠 때도 대입 줄은 그대로 둔다. 유료 안내 자리 골든은 ADR-0023 이 바꾼 결제 화면(`CheckoutOpenStepBlock`)을 담은 지금 main 의 렌더로 다시 뽑는다. 다시 뽑는 골든은 자리 안 표시가 바꾸기 전과 같다는 AC-result-expectation-gap-007 의 기준이라, 이 에픽이 자리 안을 바꾸기 전 커밋(epic root 가 갈라진 main 커밋)에서 뽑는다.
>   - 결제 진입(Q-result-expectation-gap-36 답대로 [log:37]). 사지 않은 결과의 결제 진입은 지금 결과 아이디를 마크업에 담지 않는 폼이다(결과 아이디는 궁합 링크와 결과 지우기 폼에만 있다). 이 에픽은 그 폼을 바꾸지 않는다(`paid_checkout_entry` Key 만 더한다). TC-result-expectation-gap-006·008 의 결제 진입 골든은 지금 렌더 그대로 다시 뽑고 「진입 마크업에 결과 아이디가 있다」 는 단언을 뺀다. Q-result-expectation-gap-35 답의 「결과 아이디가 든 렌더」 는 이 답으로 대신한다. AC-result-expectation-gap-006 의 「그 진입을 누르면 그 결과의 결제 화면이 열린다」 는 마크업 글자가 아니라 진입을 눌렀을 때의 결과로 본다. 곧 진입을 제출하면 운영 `unlockReport`(ADR-0001)가 결제창을 여는 요청 값(`FormState.checkout`)을 돌려주고 그 값의 상품 id 가 `luck-deep`, 대상 id 가 그 결과 id 다(Q-result-expectation-gap-38 답대로 [log:39]). 대상 id 는 결제 확인 뒤 `confirmPayment` 가 받는 `targetId`(ADR-0001 6절)와 같은 값이라 결제가 끝나면 ADR-0018 이 세는 「딸린 구매」 의 `target_id` 가 된다. 지금 결제는 결제창 단계에서 구매 기록을 만들지 않으므로 진입 제출 뒤 구매 기록이 생긴다는 단언(기록 수·상품·대상 셋)은 두지 않는다. 결제 확인까지 흉내 내지도 않는다. 관측은 6절 `submitPaidCheckoutEntryForTest` 하나로 한다. 지금 진입이 결과 id 를 어떻게 넘기는지(서버 액션에 묶인 인자, 숨은 칸, 요청 문맥 등)는 TASK-0a 가 확인해 N절에 적고 그 길을 도우미가 그대로 탄다. 결제창 요청 값에 결과 id 가 없어 이 관측이 서지 않으면 폼을 고치지 않고 N절 상류 확인 요청으로 올린다.
>   - 결과 순서 시험은 그 결과에서 만들어지지 않는 구획(성별 없는 결과의 대운 구획 등)을 요구하지 않는다. 요구하는 구획 목록을 그 픽스처의 결과 읽기에서 문장이 1개 이상인 구획으로 정한다(Q-result-expectation-gap-31·35 답대로). 구현을 시험에 맞추지 않는다.
>   - 판매가 꺼진 영어 판에서 산 결과의 유료 안내 자리가 없기를 단언하는 시험은 UXDR-0020 대로 자리가 운세 요약 바로 다음에 그 구매 상태의 표시로 있고 결제 화면 진입·가격이 0개라는 단언으로 바꾼다(Q-result-expectation-gap-34 답대로 [log:35]). 사지 않은 결과는 자리가 응답에 없다는 단언 그대로다.
>   - 이 에픽의 구조 변경(본문 순서, 접힘, 빈 구획 빼기)으로 깨지는 fortune-calendar·seo-geo-aeo 의 인수 시험 가운데 결과 페이지 안 위치나 접힘 밖 노출을 단언하는 줄만 새 배치에 맞춘다. 그 시험이 보는 AC 의 뜻(무엇이 페이지에 있는가, 무엇이 응답에 없는가)은 바꾸지 않는다. 고친 시험 파일과 바꾼 단언은 TASK-0a 가 N절에 목록으로 적고, 고치면 그 AC 의 뜻이 바뀌는 단언이 있으면 고치지 않고 그 에픽의 CR 거리로 상류 확인 요청에 올린다. TC-ID 앞머리와 시험 이름은 그 에픽 것을 그대로 둔다.

1절 제약 가운데 이 판에서 더해진 것(원문 요약): 영어 화면은 유료 결제를 열지 않는다. 유료 안내 자리는 ADR-0021 의 `shouldOmitPaidOffer(locale, purchased)`(`!isPaidSaleOpen(locale) && !purchased`)가 참이면 렌더하지 않는다. `purchased` 는 그 결과에 결제 확인되고 환불되지 않은 luck-deep 구매가 있는가(`getReportView` 가 `pre_open`·`opened`)다. 판매가 꺼진 언어 판에서도 산 결과는 자리를 보이고 사지 않은 결과만 자리 전체를 응답에서 뺀다(UXDR-0020, Q-result-expectation-gap-34 답 [log:35]). 켜진 언어는 환경값 `ENABLED_LOCALES` 를 읽는 `enabledLocales()` 하나가 정한다(ADR-0021). 운세 요약은 올해 운세 글을 문장 단위로 나눠 앞에서부터 최대 3줄이고 문장이 3개보다 적으면 있는 만큼만 보인다(REQ-result-expectation-gap-002, Q-result-expectation-gap-30 답 [log:31]). 출생 시각을 넣지 않은 결과는 운세 요약 덩어리 안, 요약 목록 밖에 정확도 안내 한 줄을 둔다(Q-result-expectation-gap-32 답 [log:33]). 사지 않은 결과의 결제 진입은 결과 아이디가 없는 폼이라 TC-006·008 의 결과 아이디 단언을 빼고 지금 렌더 그대로 골든을 다시 뽑으며 결제 진입 폼은 바꾸지 않는다(Q-result-expectation-gap-36 답 [log:37]). 「인수 시험 폴더에서 `process.env.ENABLED_LOCALES` 대입 0줄」 조건은 이 에픽 시험 폴더로 좁힌다(Q-result-expectation-gap-37 답 [log:38]). 지금 결제는 결제창 단계에서 구매 기록을 만들지 않고 결제 확인 뒤에 만든다. TC-006 「진입을 누른 결과」 의 구매 기록 단언 셋을 빼고 결제창을 여는 요청에 그 결과와 상품이 담겼는지만 본다(Q-result-expectation-gap-38 답 [log:39]).

3절 리스크 표 가운데 S4 가 지킬 줄(원문): 결과 페이지가 공유 캐시에 실리지 않음(요청 쿠키를 읽어 동적 렌더, S4b 리뷰), 접힌 본문 안 대화형 요소는 `display` 대신 `hidden` 속성으로 숨김.

6절 원문:

```text
apps/web/server/result-view/result-reading-source.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export interface SentenceSource { system: string; verdict: string; slot: number }   // 그 문장을 낸 판정(체계·판정 값)과 그 판정의 문장 목록 안 순번(0부터)
  export interface ReadingSentence { text: string; source: SentenceSource }
  export interface ReadingSection { id: string; title: string; kind: 'sentences'; sentences: readonly ReadingSentence[] }   // 문장 목록 구획
  export interface ReadingCustomSection { id: string; title: string; kind: 'custom' }   // 기존 마크업을 그대로 본문으로 쓰는 구획(교차 비교 등). 본문은 페이지가 기존 컴포넌트로 그린다
  export interface ResultReading {
    resultId: string
    locale: AppLocale
    typeBlock: { name: string; imageSrc: string; imageAlt: string }
    yearFortune: readonly ReadingSentence[]   // 그 결과에 고른 올해 운세 글(고른 항목이 여럿이면 문서 순서). 한 항목의 text 가 여러 문장일 수 있다. 이달 운세 칸은 없다(Q-result-expectation-gap-30)
    birthTimeKnown: boolean   // 결과를 만들 때 출생 시각을 넣었는가. 거짓이면 birth_time_notice 를 그린다
    personality: { features: readonly ReadingSentence[]; others: readonly ReadingSentence[] }   // 특징 문장 목록과 그 밖의 성격 설명 문장(각각 문서 순서)
    sections: readonly (ReadingSection | ReadingCustomSection)[]   // 성격 설명을 뺀 나머지 구획. 지금 결과 화면 순서
  }
  export interface ResultReadingSource { reading(resultId: string, locale: AppLocale): Promise<ResultReading | null> }   // 저장된 입력을 읽어 buildResultReading 을 부른다. 결과가 없으면 null
  export function getResultReadingSource(): ResultReadingSource
  // 타입은 이 모듈에 두고 result-reading.ts 가 import 한다

apps/web/server/result-view/result-reading.ts   // 모듈 대체 대상이 아니다. 시험이 픽스처 입력으로 실제 고르기 결과를 만든다
  export function buildResultReading(input: BirthFixtureInput, locale: AppLocale, referenceTime: Date): Promise<ResultReading>   // 기존 결과 계산·문장 고르기 출력을 꼴만 옮긴다. BirthFixtureInput 은 ADR-0019 6절. 시험은 vi.mock 한 getResultReadingSource 가 이 함수의 결과를 내게 해 AC 의 "그 결과에 고른 문장" 을 실제 규칙으로 만든다

apps/web/server/result-view/fortune-summary.ts
  export const FORTUNE_SUMMARY_LINES = 3
  export const FORTUNE_SENTENCE_END: readonly ['.', '?', '!', '。', '？', '！']   // 문장 끝 부호. 줄임표 … 는 들지 않는다
  export const FORTUNE_SENTENCE_CLOSERS: readonly ['"', "'", '”', '’', ')', '」', '』']   // 끝 부호 바로 뒤에 붙어 같은 문장에 드는 닫는 부호
  export function splitFortuneSentences(text: string): string[]   // 끝 부호 1개 이상 + 닫는 부호 0개 이상 뒤가 공백·줄바꿈·글 끝이면 끊는다. 줄바꿈은 늘 경계. 앞뒤 공백을 걷고 빈 조각은 버린다. 글자를 바꾸지 않는다
  export function pickFortuneSummary(year: readonly ReadingSentence[]): { lines: readonly string[]; sentenceCount: number }   // 항목마다 splitFortuneSentences 를 이어 붙인 목록의 앞 min(3, 길이)개. sentenceCount 는 나눈 문장 전체 수

apps/web/server/result-view/reaction-items.ts
  export const REACTION_ITEMS_MIN = 3
  export const REACTION_ITEMS_MAX = 4
  export const ITEM_KEY_PATTERN: RegExp   // /^[a-z0-9_]+:[A-Za-z0-9_-]+:[0-9]{1,3}$/ , 128자 이하
  export interface ReactionItem { itemKey: string; text: string; source: SentenceSource }
  export function itemKeyOf(source: SentenceSource): string   // `${system}:${verdict}:${slot}`
  export function pickReactionItems(features: readonly ReadingSentence[]): readonly ReactionItem[]   // 앞 min(4, 길이)개. 길이 3 미만이면 []

apps/web/server/result-view/creator-check.ts   // import 'server-only'
  export interface CreatorCheck { isCreator(resultId: string, cookieHeader: string | null): Promise<boolean> }   // 기존 결과 소유 쿠키(HMAC)를 검증해 resultId 가 있으면 true. 기존 결과 지우기·isOwner 와 같은 검증 함수
  export function getCreatorCheck(): CreatorCheck
  export function creatorCookieHeader(resultIds: readonly string[]): Promise<string>   // 시험 도우미. 기존 서명 함수로 만든 Cookie 헤더 값

apps/web/server/result-view/request-cookie.ts   // import 'server-only'. 테스트의 모듈 대체 지점
  export function readRequestCookieHeader(): Promise<string | null>   // next/headers 의 요청 Cookie 헤더. 테스트는 vi.mock 으로 창작자·다른 브라우저 문맥을 준다

apps/web/server/result-view/assemble.ts
  export const PERSONALITY_SECTION_ID = 'personality'
  export type FoldedSectionModel =
    | { id: string; title: string; kind: 'sentences'; sentences: readonly string[] }
    | { id: string; title: string; kind: 'custom' }
  export interface ResultBodyModel {
    fortuneSummary: { title: string; lines: readonly string[]; birthTimeNotice: string | null }   // lines 는 0~3개(0 은 N절 CR 대상). birthTimeNotice 는 birthTimeKnown 이 거짓일 때만 문구, 아니면 null
    paidSlotShown: boolean   // !shouldOmitPaidOffer(locale, purchased)(ADR-0021, UXDR-0020). 거짓이면 paid_slot 을 렌더 트리에 넣지 않는다
    typeBlock: ResultReading['typeBlock']
    reactions: { items: readonly ReactionItem[]; saved: Readonly<Record<string, ReactionValue>> } | null   // 창작자가 아니거나 항목이 3개 미만이면 null
    sections: readonly FoldedSectionModel[]   // 첫째는 PERSONALITY_SECTION_ID. 본문이 빈 구획은 없다
  }
  export function assembleResultBody(input: { reading: ResultReading; isCreator: boolean; saved: Readonly<Record<string, ReactionValue>>; messages: ResultLayoutMessages; paidSlotShown: boolean }): ResultBodyModel
    // 문장이 0개인 구획은 sections 에 넣지 않는다(Q-result-expectation-gap-31)
    // isCreator 가 false 면 saved 를 읽지 않고 reactions 는 null, 성격 설명 본문은 features 전체 + others. true 면 반응 항목이 된 features 앞 n 개를 뺀다. saved 는 지금 항목 키에 있는 값만 남긴다

apps/web/components/result-layout/ux-key.ts
  export type ResultScreen = '01' | '02' | '03'
  export type ResultElement01 = 'result_body' | 'fortune_summary' | 'fortune_summary_title' | 'fortune_summary_line' | 'birth_time_notice' | 'paid_slot' | 'paid_checkout_entry' | 'type_block' | 'type_image' | 'type_name' | 'loading_indicator'
  export type ResultElement02 = 'section_list' | 'section_toggle' | 'section_body' | 'section_sentence'
  export type ResultElement03 = 'reaction_list' | 'reaction_heading' | 'reaction_item' | 'reaction_text' | 'reaction_yes' | 'reaction_no' | 'reaction_saved' | 'reaction_clear_hint' | 'reaction_progress' | 'reaction_error'
  export function resultUxKey(screen: '01', element: ResultElement01): string
  export function resultUxKey(screen: '02', element: ResultElement02): string
  export function resultUxKey(screen: '03', element: ResultElement03): string   // 'ux.result_expectation_gap.<NN>.<element>'
  export const RESULT_BODY_CHUNK_ELEMENTS: readonly ['ux.result_expectation_gap.01.fortune_summary', 'ux.result_expectation_gap.01.paid_slot', 'ux.result_expectation_gap.01.type_block', 'ux.result_expectation_gap.03.reaction_list']   // result_body 직계 자식 가운데 덩어리로 세는 것. 직계 자식은 이 넷과 section_list 뿐이다

apps/web/components/result-layout/messages.ts
  export interface ResultLayoutMessages { fortuneSummaryTitle: string; birthTimeNotice: string; personalityTitle: string; loading: string }
  export const RESULT_LAYOUT_MESSAGES_KO: ResultLayoutMessages   // '올해의 운세', '출생 시각을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요.', '성격 설명', '결과를 불러오고 있어요' (UX-result-expectation-gap-01·02 3절)
  export const RESULT_LAYOUT_MESSAGES_EN: ResultLayoutMessages   // 'Your year ahead', 'You left out your birth time, so readings that depend on the hour are not included.', 'Personality', 'Loading your result'
  export function getResultLayoutMessages(locale: AppLocale): ResultLayoutMessages   // apps/web/i18n/<locale>/ 의 resultLayout.* 를 읽는다

apps/web/components/result-layout/ResultBody.tsx   // 서버 컴포넌트
  export interface ResultBodyProps { model: ResultBodyModel; resultId: string; locale: AppLocale; paidSlot: JSX.Element | null; customSectionBodies: Readonly<Record<string, JSX.Element>>; reactionMessages: ReactionMessages }
  export function ResultBody(props: ResultBodyProps): JSX.Element
    // Key: result_body(컨테이너) > fortune_summary(section) > fortune_summary_title(h2), ul > fortune_summary_line(li, 1~3개), (출생 시각 없음이면) birth_time_notice(p, ul 밖) | (model.paidSlotShown 일 때만) paid_slot(section, 안은 props.paidSlot 그대로. 거짓이면 요소 자체가 없고 다음 형제가 type_block) | type_block > type_image(img), type_name | (model.reactions 가 있을 때만) ReactionList | FoldedSectionList

apps/web/components/result-layout/FoldedSectionList.tsx   // 'use client'
  export interface FoldedSectionProps { id: string; title: string; body: React.ReactNode }   // body 는 서버가 만든 노드. 문장 구획이면 문장마다 data-ux-key=section_sentence
  export interface FoldedSectionListProps { sections: readonly FoldedSectionProps[] }
  export function FoldedSectionList(props: FoldedSectionListProps): JSX.Element
    // Key: section_list(컨테이너) > 구획마다 section_toggle(button, aria-expanded, aria-controls, 높이 48px 이상) + section_body(div, id, 접힘 동안 hidden). 펼침은 useState 만. fetch·router·server action 을 부르지 않는다. 처음은 모두 접힘

apps/web/components/result-layout/ResultLoadingIndicator.tsx   // 'use client'
  export interface ResultLoadingIndicatorProps { messages?: ResultLayoutMessages }   // 없으면 useParams() 의 locale 로 고른다
  export function ResultLoadingIndicator(props: ResultLoadingIndicatorProps): JSX.Element
    // Key: loading_indicator. role=status 글 + 회색 자리표시(운세 요약 칸, 유료 안내 칸, 구획 줄 셋). 결과 데이터 prop 이 없다

// 아래 기본 export 의 인자 꼴은 ADR-0001 6절과 같은 Next.js 판을 따른다
apps/web/app/[locale]/result/[id]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; id: string }> }): Promise<JSX.Element>
  // reading = getResultReadingSource().reading(id, locale) (null 이면 지금의 없는 결과 동작)
  // isCreator = getCreatorCheck().isCreator(id, await readRequestCookieHeader())
  // saved = isCreator ? ADR-0017 getReactionStore().listReactions(id) : {}   // 거짓이면 부르지 않는다. throw 하면 {} 와 서버 로그
  // view = getReportView('luck-deep', id, …)(ADR-0001), purchased = view 가 pre_open·opened
  // paidSlotShown = !shouldOmitPaidOffer(locale, purchased)(ADR-0021, UXDR-0020). 거짓이면 paidSlot 을 만들지 않고 null 을 넘긴다
  // <ResultBody model={assembleResultBody(...)} paidSlot={기존 리포트 자리(ADR-0001)} … />

apps/web/app/[locale]/result/[id]/loading.tsx
  export default function Loading(): JSX.Element   // <ResultLoadingIndicator /> 만

apps/web/components/result-layout/result-page-element.ts   // page.tsx 는 Next.js 가 정한 export 만 둘 수 있어 시험 진입점을 이 파일에 둔다
  export function resultPageElement(locale: AppLocale, resultId: string): Promise<JSX.Element>
    // Page({ params: Promise.resolve({ locale, id: resultId }) }) 를 await 한 페이지 전체를 그 페이지가 기대는 i18n 제공자와 함께 감싼 요소. 감싸는 규칙은 ADR-0003 6절 refundPolicyPageElement 와 같다. 창작자 문맥은 request-cookie 모듈 대체로 준다

apps/web/i18n/<locale>/   // 기존 문구 파일 자리(ADR-0014 N절). 파일 이름은 TASK-0a 가 결과 페이지 문구 파일에 맞춘다
  resultLayout.fortuneSummaryTitle, resultLayout.birthTimeNotice, resultLayout.personalityTitle, resultLayout.loading   // ko·en 값은 RESULT_LAYOUT_MESSAGES_KO·_EN

apps/web/test-support/paid-entry-flow.ts   // 시험 진입점(도움 모듈). 운영 코드가 import 하지 않는다
  export interface PaidEntryCheckoutObservation { checkoutOpened: boolean; productId: string | null; targetId: string | null; error: string | null }
    // checkoutOpened 는 unlockReport 반환에 checkout 이 있는가. productId·targetId 는 그 checkout 값(결제창을 여는 요청)이 싣는 상품 id·대상 id 이고 confirmPayment 의 productId·targetId(ADR-0001 6절)와 같은 값. 없으면 null. error 는 반환의 error 값
  export function submitPaidCheckoutEntryForTest(input: { locale: AppLocale; resultId: string }): Promise<PaidEntryCheckoutObservation>
    // resultPageElement(locale, resultId) 를 렌더해 paid_checkout_entry 진입이 제출하는 값(TASK-0a 가 확인한 길: 숨은 칸·묶인 인자·요청 문맥)을 그대로 모아
    // ADR-0021 runUnlockReportForTest 로 운영 unlockReport 를 한 번 부른다. 결제 대행사는 대역이다. 구매 기록 수는 관측값에 없다(Q-result-expectation-gap-38)
    // AC-result-expectation-gap-006: 판매가 켜진 판의 사지 않은 결과면 checkoutOpened true, productId 'luck-deep', targetId === resultId
```

N절이 S4a TASK-0a 에 맡긴 것(원문):

> S4a TASK-0a 가 확인해 이 절에 적을 것: 기존 결과 계산·문장 고르기 함수와 그 출력에서 `ResultReading` 칸(특히 문장마다 출처 자리 `system`·`verdict`·`slot`)이 나오는 곳, 올해 운세 글 값 전부의 `splitFortuneSentences` 문장 수(최소값, 1·2문장 값 수, 0 이 있는지), 출생 시각 입력 여부를 결과에서 읽는 칸과 지금 정확도 안내 문구·자리, 32개 유형의 특징 문장 수 최소값, `system`·`verdict` 값과 `ITEM_KEY_PATTERN` 대응표, 소유 쿠키를 주는 곳 전부와 검증 함수, 지금 구획 순서·제목과 빈 구획을 그리는지, 지금 머리 요소와 페이지 끝 요소, 지금 `loading.tsx` 꼴. 출처 자리가 기존 출력에 없으면 어댑터가 문장 고르기 안의 자리 정보를 꺼내 붙이고 고르는 규칙 자체는 바꾸지 않는다. 그럴 수 없으면 이 ADR 을 먼저 고친다.
>
> Source ADR-0005(구획 순서)·ADR-0003(교차 비교는 접힘 안)은 … TASK-0a 가 두 Source ADR 을 읽어 어긋나는 문장을 N절에 적고, Source ADR 에 이 ADR 을 가리키는 줄을 더하는 일을 S4a task 로 둔다.

> TASK-0a 가 Q-result-expectation-gap-33 몫으로 함께 적을 것: 이 에픽 구조 변경으로 깨지는 fortune-calendar·seo-geo-aeo 인수 시험 파일과 단언 목록(바꾼 단언, 그 TC 가 보는 AC, 뜻이 그대로인 근거), 다시 뽑은 유료 안내 자리 골든의 뽑은 커밋.

TASK-0a 는 done 이라 2026-11-02 재계획(Q-30~33 뒤)에서 위 확인 가운데 새 것을 맡을 task 를 나눴다: 올해 운세 글 문장 수·출생 시각 칸·정확도 안내 문구는 TASK-14, 다시 뽑은 골든 커밋은 TASK-15, 깨지는 다른 에픽 인수 시험 목록은 TASK-16 이 PR 본문에 적는다.

> TASK-0a 가 Q-result-expectation-gap-36·38 몫으로 함께 적을 것: 사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길(마크업 밖)과, 그 진입을 제출했을 때 `unlockReport` 가 돌려주는 `checkout` 값의 꼴과 그 안의 상품 id·대상 id 칸 이름(`submitPaidCheckoutEntryForTest` 가 읽는 자리).

2026-11-02 재계획(Q-38 뒤): 위 확인은 앞쪽(넘기는 길)이 3절 「사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길」 행, 뒤쪽(`checkout` 꼴과 칸)이 3절 「결제창 요청 값의 꼴」 행이다(이 계획 세션이 Source 를 읽어 적었다). 도우미를 짓는 TASK-18 이 원격 epic root 에서 다시 확인해 PR 본문 표에 적는다. 아래 Q-36·37 재계획 문단의 「구매 기록 `target_id`」 관측은 더 쓰지 않고 TC-006 이 도우미 반환의 `targetId` 를 본다.

2026-11-02 재계획(Q-36·37 뒤)에서 이 확인의 앞쪽(넘기는 길)은 이 계획 세션이 Source 를 읽어 3절 「사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길」 행에 적었다. 뒤쪽(구매 기록 `target_id`)은 TC-result-expectation-gap-006 의 「진입을 누른 결과」 단언이 그 자체로 관측하므로 TASK-17 이 그 TC 를 쓰며 확인하고 PR 본문에 적는다. 넘기는 길이 3절과 다르거나 `target_id` 가 그 결과 id 가 아니면 TASK-17 은 단언을 `skip`·`todo` 로 두지 않고 멈춘다(ADR-0016 N절 상류 확인 요청 「AC-result-expectation-gap-006 관측」).

상류 확인 요청(원문 요약): (1) 영어 화면의 유료 안내 자리 — 닫혔다. UXDR-0020 이 사지 않은 결과는 자리를 빼고(옛 선택지 (b) 의 화면 모양) 산 결과는 자리를 두기로 정했고, AC-001·026 은 자리가 없을 때 운세 요약 뒤만 보면 서서 CR 을 요구하지 않는다(ADR-0016 N절). (2) fortune-calendar 자리 — 선택지 (a) 접힌 구획 안 / (b) 그룹 자리만 접힘 밖 + NFR-04 CR / (c) 한쪽 배포를 미룸. 제안 (a). (3) AC-result-expectation-gap-006 관측(PO·QA) — 결제 진입이 결과 id 를 마크업 밖으로도 넘기지 않아 결제창 요청 값(`checkout`)의 대상 id 가 그 결과 id 가 아니면 관측이 서지 않는다. TASK-0a 가 그렇다고 확인할 때만 묻는다. 선택지 (a) AC-006 을 「luck-deep 결제 화면이 열린다」 로 고친다(`[S2]`) / (b) 결제 진입 폼에 결과 id 를 넣도록 구현을 바꾼다(`[S3]`). 결제 확인 `confirmPayment` 가 `targetId` 를 받으므로 결제창 요청 값이 이미 결과 id 를 싣는다고 보고 지금은 묻지 않는다.

### 2.2 ADR-0017 반응 저장소와 API

제목: 반응은 결과 아이디·항목 키 기본 키 표에 덮어쓰기 한 문장과 지우기 한 문장으로 두고, 경로가 고정된 route handler 하나가 창작자 판정 뒤 저장·지우기를 처리하며, 결과 지우기는 같은 batch 에서 그 결과의 반응을 지운다

2절 원문:

> **결정**: 반응은 표 `result_reactions(result_id, item_key, value, reacted_at)` 의 `(result_id, item_key)` 기본 키 한 행으로 두어 저장은 `insert … on conflict do update` 한 문장, 지우기는 `delete` 한 문장으로 하고, 저장·지우기는 경로가 고정된 route handler `POST /api/result-reactions` 가 입력 검사 → 창작자 판정 → 그 결과의 지금 반응 항목 확인 → 저장소 한 문장 순서로 처리하며, 기존 결과 지우기는 같은 batch 에 그 결과의 반응 지우기를 더한다.
>
> - 표(이관은 ADR-0020): `result_reactions(result_id text not null, item_key text not null, value text not null check (value in ('yes', 'no')), reacted_at text not null, primary key (result_id, item_key))`. `value` 의 `yes` 가 맞다, `no` 가 아니다다. `reacted_at` 은 서버 시각(ADR-0001 `Clock`)의 UTC `Z` 꼴 ISO 문자열이다. 색인 `result_reactions_reacted_idx (reacted_at)` 은 ADR-0018 집계가 쓴다. 칸은 이 넷뿐이고 생년월일·브라우저 표지·IP 를 담지 않는다(REQ-result-expectation-gap-021 의 모으는 값과 같다). 칸 목록을 상수 `RESULT_REACTION_COLUMNS` 로 둔다.
> - 저장(`ReactionStore.saveReaction`, AC-result-expectation-gap-009·010): `insert into result_reactions (result_id, item_key, value, reacted_at) values (?1, ?2, ?3, ?4) on conflict (result_id, item_key) do update set value = excluded.value, reacted_at = excluded.reacted_at` 한 문장이다. 같은 값을 다시 저장해도 시각만 새것이 된다. 기록은 늘 결과·항목 키마다 하나다.
> - 지우기(`ReactionStore.clearReaction`, AC-result-expectation-gap-031·032): `delete from result_reactions where result_id = ?1 and item_key = ?2` 한 문장이다. 지운 행이 없어도 성공(`removed: false`)으로 돌려준다. 응답을 잃은 지우기를 다시 누르면 화면이 고르지 않은 모양이 된다(UXDR-0016 N절 권고를 따른다). 화면은 `removed` 값을 쓰지 않는다.
> - 파일 구현은 D1 구현과 같은 판정을 읽기·판정·쓰기 사이에 `await` 없이 한 번에 낸다(ADR-0001 2절과 같은 근거). 파일 저장소에 반응이 없던 옛 파일은 빈 목록으로 읽는다.
> - route handler `POST /api/result-reactions`(REQ-result-expectation-gap-008·020·023). 요청 본문은 `{ resultId, itemKey, op: 'save', value: 'yes' | 'no' }` 또는 `{ resultId, itemKey, op: 'clear' }` 이고 `content-type: application/json` 만 받는다(다른 출처의 폼 전송은 415). 처리 순서:
>   1. 본문 꼴 검사. 틀리면 400 `invalid_input`.
>   2. `CreatorCheck.isCreator(resultId, 요청 Cookie 헤더)` 가 거짓이면 403 `forbidden`. 저장소를 부르지 않는다(AC-result-expectation-gap-024). 결과가 있는지 알려 주지 않으려고 결과 읽기보다 먼저 판정한다.
>   3. ADR-0016 `getResultReadingSource().reading(resultId, 'ko')` 가 null 이면 404 `not_found`. 있으면 `pickReactionItems` 의 항목 키 목록에 `itemKey` 가 없을 때 400 `unknown_item`. 반응 항목은 로캘과 상관없이 같은 판정·자리에서 나오므로(REQ-result-expectation-gap-017·019) 키 목록은 로캘마다 같다. 아무 키나 집계에 섞이지 않게 막는다.
>   4. `save` 면 `saveReaction(resultId, itemKey, value, clock.now())`, `clear` 면 `clearReaction(resultId, itemKey)`. 저장소가 throw 하면 500 `store_failed` 이고 아무것도 바뀌지 않는다(한 문장이라 반쯤 바뀐 상태가 없다).
>   - 성공 응답 200: 저장은 `{ status: 'saved', itemKey, value, reactedAt }`, 지우기는 `{ status: 'cleared', itemKey }`. 실패 응답은 `{ status: 'error', code }` 이고 다른 항목의 반응을 싣지 않는다.
> - 클라이언트 `ReactionList`('use client', UX-result-expectation-gap-03). 항목마다 상태 `{ saved: ReactionValue | null; phase: 'idle' | 'loading' | 'error' | 'offline' }` 를 `reactionItemReducer` 로 바꾼다. 누른 선택지가 `saved` 와 같으면 `clear`, 다르면 `save` 요청을 하나 보낸다. 누르는 순간 `loading` 으로 바꾸고 두 버튼을 `disabled`, 항목 칸에 `aria-busy="true"`, `saved` 자리에 진행 표시를 둔다. `loading` 중 누름은 상태도 요청도 바꾸지 않는다(AC-result-expectation-gap-012). 다른 항목은 따로 동작한다. `fetch` 가 reject 되면 `offline`, 서버가 2xx 밖으로 답하면 `error` 이고 `saved` 는 누르기 전 값 그대로다(AC-result-expectation-gap-013·014·032). 성공이면 응답대로 `saved` 를 바꾸고 `idle`. 자동 재전송하지 않는다. 처리 뒤에도 초점은 누른 버튼에 둔다(UXDR-0016 2절).
> - 버튼 상태 표시: `aria-pressed` 는 `saved` 와 같은 값의 버튼만 true, 그 버튼에 채운 바탕·체크 표시·`저장됨`(`reaction_saved`)과 `aria-describedby` 로 엮은 숨김 안내(`reaction_clear_hint`)를 둔다. 오류 문구(`reaction_error`, `role="alert"`)는 `error`·`offline` 에만 버튼 줄 아래에 있고 다시 누르면 사라진다.
> - 문구는 기존 문구 파일 자리(`apps/web/i18n/<locale>/`)에 키 `resultReaction.*` 로 두고 서버 페이지가 `getReactionMessages(locale)` 로 골라 prop 으로 넘긴다. 값은 UX-result-expectation-gap-03 3절 표다.
> - 결과 지우기(REQ-result-expectation-gap-012, AC-result-expectation-gap-015). 기존 `Store` 의 결과 지우기 메서드(이름은 N절 가정 `deleteResult`)가 결과 행을 지우는 같은 batch 에 `delete from result_reactions where result_id = ?1` 을 더한다. D1 은 `db.batch([...])` 로 한 트랜잭션이고 파일 구현은 같은 동기 쓰기 안에서 그 결과의 반응을 뺀다. 다른 결과의 행은 건드리지 않는다. 결과 행 지우기와 반응 지우기 가운데 하나만 되는 상태가 없다. 운영자가 결과를 지우는 길도 같은 메서드를 거쳐야 한다(N절). fortune-calendar 의 `onResultDeleted`(ADR-0007)는 그 뒤에 그대로 부른다.
> - 저장소 포트 `ReactionStore` 를 `getReactionStore()` 가 `store()` 가 고른 구현 위에 얹는다(ADR-0001 `getPurchaseStore` 와 같은 꼴). 테스트는 `createD1ReactionStore(sqliteD1())`, `createFileReactionStore(임시 디렉터리)`, 실패 주입이 되는 `createMemoryReactionStore` 를 쓴다. route handler 의 핵심은 deps 를 받는 `handleReactionRequest` 로 두어 지연·실패를 deps 로 넣는다.

3절 리스크 표 가운데 S4 가 지킬 줄(원문 요약): 결과 지우기 경로가 둘 이상이면 모두 반응을 지운다(TASK-0a 가 모두 찾는다), 소유 쿠키 SameSite 가 `None` 이면 이 ADR 로 돌린다, 특징 문장이 시각을 읽지 않는지 TASK-0a 가 확인한다.

6절 원문:

```text
apps/web/server/reactions/reaction-store.ts
  export type ReactionValue = 'yes' | 'no'   // yes = 맞다, no = 아니다
  export const RESULT_REACTION_COLUMNS: readonly ['result_id', 'item_key', 'value', 'reacted_at']   // result_reactions 의 칸 전부
  export interface ReactionRecord { resultId: string; itemKey: string; value: ReactionValue; reactedAt: Date }
  export interface ReactionStore {
    listReactions(resultId: string): Promise<Readonly<Record<string, ReactionValue>>>   // 항목 키 → 값
    saveReaction(resultId: string, itemKey: string, value: ReactionValue, now: Date): Promise<ReactionRecord>   // 덮어쓰기 한 문장. 실패하면 throw
    clearReaction(resultId: string, itemKey: string): Promise<{ removed: boolean }>   // delete 한 문장. 행이 없어도 성공. 실패하면 throw
    listReactionRows(): Promise<ReactionRecord[]>   // 운영 집계용 전체 행(ADR-0018). 기간으로 거르지 않는다
  }
  export function getReactionStore(): ReactionStore   // apps/web/lib/db/index.ts 의 store() 가 고른 구현 위에 얹는다

apps/web/server/reactions/d1-reaction-store.ts
  export function createD1ReactionStore(db: D1Database): ReactionStore   // 2절의 SQL 이 여기에만 있다. 시험은 sqliteD1() 을 넘긴다
apps/web/server/reactions/file-reaction-store.ts
  export function createFileReactionStore(dir: string): ReactionStore   // 로컬 파일 저장소(apps/web/lib/db/file.ts)와 같은 파일. 판정·쓰기 사이에 await 이 없다
apps/web/server/reactions/memory-reaction-store.ts
  export interface MemoryReactionStore extends ReactionStore { snapshot(): ReactionRecord[]; failNext(method: keyof ReactionStore, error?: Error): void }
  export function createMemoryReactionStore(seed?: readonly ReactionRecord[]): MemoryReactionStore

// 기존 Store 의 결과 지우기. 메서드 이름은 가정이고 TASK-0a 가 실제 이름으로 이 줄을 고친다(시그니처 꼴은 유지)
apps/web/lib/db/types.ts
  interface Store { deleteResult(resultId: string): Promise<void> }   // 결과 행 지우기와 같은 batch(D1)·같은 동기 쓰기(파일)에서 delete from result_reactions where result_id = ?1
// AC-result-expectation-gap-015 의 두 구현 진입점은 기존 생성 함수다. 이름은 TASK-0a 가 N절에 적는다(apps/web/lib/db/d1.ts·file.ts)

apps/web/server/reactions/handle-reaction.ts
  export type ReactionRequest = { resultId: string; itemKey: string; op: 'save'; value: ReactionValue } | { resultId: string; itemKey: string; op: 'clear' }
  export type ReactionErrorCode = 'invalid_input' | 'unsupported_media_type' | 'forbidden' | 'not_found' | 'unknown_item' | 'store_failed'
  export type ReactionResult =
    | { status: 'saved'; itemKey: string; value: ReactionValue; reactedAt: string }   // reactedAt 은 ISO 문자열
    | { status: 'cleared'; itemKey: string }
    | { status: 'error'; code: ReactionErrorCode }
  export interface ReactionDeps { store: ReactionStore; clock: Clock; creators: CreatorCheck; readings: ResultReadingSource }
  export function parseReactionRequest(body: unknown): ReactionRequest | null
  export function handleReactionRequest(request: Request, deps?: ReactionDeps): Promise<ReactionResult>   // 2절 처리 순서 1~4. deps 를 빼면 get* 기본값
  export function httpStatusOfReaction(result: ReactionResult): 200 | 400 | 403 | 404 | 415 | 500
  export const RESULT_REACTIONS_ENDPOINT = '/api/result-reactions'   // route 파일은 Next.js 가 정한 export 만 둘 수 있어 상수를 여기에 둔다

apps/web/app/api/result-reactions/route.ts
  export async function POST(request: Request): Promise<Response>   // handleReactionRequest(request) 를 부른다. 응답 본문 ReactionResult, 상태 코드 httpStatusOfReaction

apps/web/components/reactions/reaction-state.ts
  export type ReactionPhase = 'idle' | 'loading' | 'error' | 'offline'
  export interface ReactionItemState { saved: ReactionValue | null; phase: ReactionPhase }
  export type ReactionItemEvent = { type: 'press'; value: ReactionValue } | { type: 'saved'; value: ReactionValue } | { type: 'cleared' } | { type: 'server_failed' } | { type: 'network_failed' }
  export function reactionItemReducer(state: ReactionItemState, event: ReactionItemEvent): ReactionItemState   // loading 중 press 는 그대로. press 는 loading(saved 그대로). saved·cleared 는 idle 과 새 saved. 실패 둘은 saved 그대로 error·offline
  export function requestFor(state: ReactionItemState, pressed: ReactionValue): 'save' | 'clear'   // pressed === saved 면 clear

apps/web/components/reactions/messages.ts
  export interface ReactionMessages { heading: string; yes: string; no: string; saved: string; clearHint: string; processing: string; errorServer: string; errorOffline: string }
  export const REACTION_MESSAGES_KO: ReactionMessages   // UX-result-expectation-gap-03 3절 표 ko 값과 글자 그대로 같다
  export const REACTION_MESSAGES_EN: ReactionMessages   // 같은 표 en 값
  export function getReactionMessages(locale: AppLocale): ReactionMessages   // apps/web/i18n/<locale>/ 의 resultReaction.* 를 읽는다

apps/web/components/reactions/ReactionList.tsx   // 'use client'
  export interface ReactionListProps { resultId: string; items: readonly { itemKey: string; text: string }[]; saved: Readonly<Record<string, ReactionValue>>; messages: ReactionMessages; endpoint?: string }   // endpoint 기본값 RESULT_REACTIONS_ENDPOINT
  export function ReactionList(props: ReactionListProps): JSX.Element
    // Key(03): reaction_list(section) > reaction_heading(h2) > 항목마다 reaction_item(role=group, aria-labelledby=문장 id, loading 이면 aria-busy=true) > reaction_text, reaction_yes(button, aria-pressed), reaction_no(button, aria-pressed), reaction_saved(저장된 값이 있고 loading 이 아닐 때), reaction_clear_hint(저장된 버튼의 aria-describedby 대상, 화면에 숨김), reaction_progress(loading, role=status), reaction_error(error·offline, role=alert)
    // 요청: fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(ReactionRequest) }). reject → network_failed, 2xx 밖 → server_failed

apps/web/i18n/<locale>/   // 기존 문구 파일 자리(ADR-0014 N절)
  resultReaction.heading, resultReaction.yes, resultReaction.no, resultReaction.saved, resultReaction.clearHint, resultReaction.processing, resultReaction.errorServer, resultReaction.errorOffline
```

N절 원문 요약: 결과 지우기 메서드 이름·두 구현 생성 함수 이름·결과 표 이름·결과 행을 지우는 길 전부(이용자 지우기, 운영자 지우기, ADR-0007 들어오기 보상)·소유 쿠키 SameSite 를 TASK-0a 가 확인한다. 운영자가 결과를 SQL 로 직접 지우는 절차가 있으면 `deleteResult` 를 부르는 운영 스크립트로 바꾸는 task 를 S4a 에 둔다. `unknown_item` 판정의 `'ko'` 는 반응 항목의 판정·자리가 로캘과 상관없다는 데 기댄다.

반응 문구 값(UXDR-0016 2절, 테스트 계획 1절): ko heading `이 특징이 나와 맞나요?`, yes `맞다`, no `아니다`, saved `저장됨`, clearHint `같은 답을 다시 누르면 저장한 답을 지워요`, processing `처리하는 중…`, errorServer `처리하지 못했어요. 다시 눌러 주세요.`, errorOffline `인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.` en yes `That's me`, no `Not me`. en 나머지 값은 UX-result-expectation-gap-03 3절 표가 정본이고 이 사본에 없다(INDEX N절 상류 확인 요청).

### 2.3 ADR-0018 운영 집계와 전환 대조

제목: 반응 집계와 전환 대조는 운영자 스크립트 둘이 저장소 행을 읽어 순수 함수로 세고, 전환 대조는 기존 결과·구매 칸만 읽으며 테스트 결제는 기존 결제 금액 칸의 소액 기준으로 가린다

2절 원문:

> **결정**: 운영자 스크립트 `reaction-tally --from S --to E` 와 `conversion-rate --from S --to E` 를 두고, 둘 다 저장소에서 행을 읽어 순수 함수 `tallyReactions`·`computeConversion` 이 반열린 기간 [S, E) 로 세며, 전환 대조는 기존 결과 표와 `purchases` 의 기존 칸만 읽고 테스트 결제는 원화 `amount` 가 `TEST_PAYMENT_MAX_AMOUNT.KRW`(999) 이하인 구매로 가린다(Q-result-expectation-gap-29 답대로).
>
> - 반응 집계(`tallyReactions`, AC-result-expectation-gap-016). 입력은 ADR-0017 `ReactionStore.listReactionRows()` 의 전체 행과 기간이다. `from <= reactedAt < to` 인 행만 항목 키마다 센다. 출력 줄은 항목 키 오름차순이고 줄마다 `yes`·`no`·`yesRatePercent = Math.round(yes / (yes + no) * 10000) / 100` 이다. 기간 안에 행이 없는 항목 키는 줄이 없다. 지운 반응(ADR-0017 지우기, 결과 지우기)은 저장소에 없으므로 세지 않는다.
> - 전환 대조(`computeConversion`, AC-result-expectation-gap-017·018·019).
>   - 결과 수: 개인 무료 결과 가운데 만든 시각이 `from <= createdAt < to` 인 것.
>   - 결제 확인 결과 수: 그 결과 가운데 `product_id = 'luck-deep'`, `target_id` 가 그 결과 id, `settled = 1`, `refunded_at is null`(쿼리를 돌리는 시각의 값), `isTestPayment` 가 거짓인 구매가 하나 이상 딸린 결과. 결과마다 한 번만 센다(AC-result-expectation-gap-018). 구매 시각은 보지 않는다(PRD 정의는 그 기간에 만든 결과에 딸렸는지다). 환불 처리 중(`refund_claimed_at` 만 있음, ADR-0002)은 아직 환불되지 않은 결제라 센다.
>   - 비율: `Math.round(converted / results * 10000) / 100`, 결과 수가 0 이면 null.
>   - 읽는 것: 결과 표의 아이디·만든 시각과 `purchases` 의 `id`·`product_id`·`target_id`·`settled`·`refunded_at`·`amount`·(있으면)`currency` 뿐이다. `result_reactions` 와 이 에픽이 더하는 어떤 칸·표도 읽지 않는다. 그래서 화면 변경 전 기간과 뒤 기간이 같은 정의이고 AC-result-expectation-gap-019 의 비운 저장소에서도 같은 수가 나온다(REQ-result-expectation-gap-015). 이 성질을 상수 `CONVERSION_READ_COLUMNS` 로 적어 두고 D1 구현의 SQL 이 이 칸만 고른다.
> - 테스트 결제(`isTestPayment`, 용어집 test_payment). 통화가 `KRW`(칸이 없으면 `KRW`)이고 `amount <= TEST_PAYMENT_MAX_AMOUNT.KRW`(999)이면 테스트 결제다. 실판매가 1000원인 구매는 테스트 결제가 아니다(Q-result-expectation-gap-29 답대로). 다른 통화는 금액으로 가리지 않는다. 이 기준은 운영 확인용 결제를 실판매가보다 작은 소액으로 낸다는 지금까지의 운영 관행(open-to-unlock 테스트 계획의 `amount` 100 꼴)에 기댄 것이고, 실판매가로 낸 운영 테스트 결제는 운영자가 환불 처리해 두면 `refunded_at` 으로 빠진다. 실판매가로 내고 환불하지 않은 테스트 결제는 이 기준으로 가릴 수 없다(3절 리스크). 인수 시험의 전제는 "실판매가는 기준값(999) 초과" 다. S4a TASK-0a 가 운영 `purchases` 에서 luck-deep 결제 확인 구매의 `amount` 분포(999 이하 건과 실판매가 최저값)를 읽어 N절에 적고, 실판매가가 999 이하이거나 실판매가 미만이면서 999 를 넘는 테스트 결제가 있으면 이 기준값을 먼저 고친다.
> - 결과 지우기와 견줌(PRD N절 "S3 가 확인"). 결과를 지우면 결과 행이 없어져 그 결과는 어느 기간의 분모에도 들지 않는다. 구매 행이 남는지는 Source 에 달렸다(N절). … 대신 `conversion-rate` 가 기간과 상관없이 "결과 행이 없는 결제 확인·환불 안 됨·테스트 아님 luck-deep 구매 수"(`orphanPaid`)를 함께 내어 운영자가 지워진 유료 결과의 규모를 본다. 구매 행이 결과와 함께 지워지는 구현이면 이 값은 늘 0 이다.
> - 출력. 두 스크립트 모두 첫 줄에 넣은 기간(`formatKst`)을 다시 보이고, 사람이 읽는 줄 뒤에 JSON 한 줄을 낸다. 종료 코드 0 성공, 1 실패(인자 꼴 오류, `from >= to` 포함)다.
> - 저장소 읽기 포트 `ConversionSource` 는 `getConversionSource()` 가 `store()` 위에 얹는다. 테스트는 `createD1ConversionSource(sqliteD1())` 에 결과·구매 픽스처를 넣거나 순수 함수에 행을 바로 넘긴다.

6절 원문:

```text
apps/web/server/metrics/period.ts
  export interface Period { from: Date; to: Date }   // 반열린 [from, to). from < to 가 아니면 parsePeriod 가 throw
  export function parsePeriod(fromRaw: string, toRaw: string): Period   // 둘 다 parseIsoWithOffset
  export function inPeriod(at: Date, period: Period): boolean   // from <= at < to
  export function ratePercent(numerator: number, denominator: number): number | null   // Math.round(n / d * 10000) / 100, d 가 0 이면 null

apps/web/server/metrics/reaction-tally.ts
  export interface ReactionTallyRow { itemKey: string; yes: number; no: number; yesRatePercent: number }
  export interface ReactionTallyResult { period: Period; rows: ReactionTallyRow[] }   // rows 는 itemKey 오름차순, 기간 안 행이 없는 키는 없다
  export function tallyReactions(records: readonly ReactionRecord[], period: Period): ReactionTallyResult
  export function formatReactionTally(result: ReactionTallyResult): string[]   // 첫 줄 기간(formatKst), 키마다 한 줄, 끝 JSON 한 줄

apps/web/server/metrics/conversion-source.ts
  export const CONVERSION_READ_COLUMNS: { results: readonly ['id', 'created_at']; purchases: readonly ['id', 'product_id', 'target_id', 'settled', 'refunded_at', 'amount', 'currency'] }   // 전환 대조가 읽는 칸 전부. currency 는 칸이 있을 때만. 이 에픽이 더하는 칸·표는 없다
  export interface PersonalResultRow { id: string; createdAt: Date }
  export interface LuckDeepPurchaseRow { id: string; targetId: string; settled: boolean; refundedAt: Date | null; amount: number; currency: string }   // currency 칸이 없으면 'KRW'
  export interface ConversionSource {
    listPersonalResults(): Promise<PersonalResultRow[]>   // 지금 있는 개인 무료 결과 전부
    listLuckDeepPurchases(): Promise<LuckDeepPurchaseRow[]>   // product_id = 'luck-deep' 전부(결제 확인 전·환불 포함)
  }
  export function getConversionSource(): ConversionSource   // apps/web/lib/db/index.ts 의 store() 위
  export function createD1ConversionSource(db: D1Database): ConversionSource   // 시험은 sqliteD1()
  export function createFileConversionSource(dir: string): ConversionSource

apps/web/server/metrics/test-payment.ts
  export const TEST_PAYMENT_MAX_AMOUNT: Readonly<Record<string, number>>   // { KRW: 999 }(Q-result-expectation-gap-29). 실판매가 1000 은 테스트 결제가 아니다. 다른 통화 키는 없다
  export function isTestPayment(purchase: { amount: number; currency: string }): boolean   // TEST_PAYMENT_MAX_AMOUNT[currency] 가 있고 amount 가 그 값 이하

apps/web/server/metrics/conversion.ts
  export interface ConversionResult { period: Period; results: number; convertedResults: number; ratePercent: number | null; orphanPaid: number }   // orphanPaid 는 기간과 상관없이 결과 행이 없는 결제 확인·환불 안 됨·테스트 아님 luck-deep 구매 수
  export function computeConversion(results: readonly PersonalResultRow[], purchases: readonly LuckDeepPurchaseRow[], period: Period): ConversionResult
  export function formatConversion(result: ConversionResult): string[]   // 첫 줄 기간(formatKst), 결과 수·결제 확인 결과 수·비율·orphanPaid, 끝 JSON 한 줄

apps/web/scripts/ops/reaction-tally.ts
  CLI 인자: --from <ISO 8601 + 오프셋> --to <ISO 8601 + 오프셋>   // 둘 다 필수. 출력 formatReactionTally. 종료 코드 0 성공, 1 실패
apps/web/scripts/ops/conversion-rate.ts
  CLI 인자: --from <ISO 8601 + 오프셋> --to <ISO 8601 + 오프셋>   // 둘 다 필수. 출력 formatConversion. 종료 코드 0 성공, 1 실패
```

N절 원문 요약: 결과 표 이름과 만든 시각 칸, 결과 표에 개인 결과만 있는지, `purchases.amount` 단위와 `currency` 칸, 결과를 지울 때 구매 행도 지우는지, 운영 luck-deep 결제 확인 구매의 `amount` 분포와 지금 판매가를 TASK-0a 가 확인한다. 칸이 다르면 `CONVERSION_READ_COLUMNS` 와 SQL 만 고치고 정의는 그대로 둔다. `ratePercent` 가 이미 공용 모듈에 있으면 다시 내보낸다. 상류 확인 요청(PO, 테스트 결제 가리기): (a) 소액 기준 + 실판매가 테스트 결제는 환불 처리 / (b) 표지 칸 + AC-019 CR / (c) 스크립트 인자 + REQ-014 CR. 제안 (a).

### 2.4 ADR-0019 한국어 문장 다시 쓰기 가드

제목: 결과 문장 다시 쓰기는 한국어 문장 사전의 글만 바꾸고, 바꾸기 전 커밋에서 뽑은 판정·출처 자리 골든과 문체 규칙 검사로 지킨다

2절 원문:

> **결정**: 다시 쓰기는 한국어 결과 문장 사전의 값(글)만 바꾸고 키·목록 길이·순서와 고르는 코드는 건드리지 않으며, 다시 쓰기 task 보다 먼저 머지되는 task 가 바꾸기 전 커밋에서 픽스처 입력마다 판정·구획별 출처 자리·한국어 밖 문장 글을 뽑은 골든 파일을 커밋하고, 시험이 지금 판의 같은 값과 골든을 견주며, 한국어 사전 전체를 `docs/conventions.md` 7번 섹션을 옮긴 규칙 표로 검사한다.
>
> - 다시 쓰는 곳. 무료 개인 결과 문장 사전의 한국어 값(구획 문장, 성격 설명 특징 문장과 나머지, 올해 운세 글)이다. 이달 운세 문장은 코드에 없다(Q-result-expectation-gap-30 질문 전제).
> - 올해 운세 글과 운세 요약. 운세 요약은 고른 올해 운세 글을 ADR-0016 `splitFortuneSentences` 로 나눈 앞쪽 1~3문장이다(REQ-result-expectation-gap-002, Q-result-expectation-gap-30 답). 그래서 올해 운세 글을 다시 쓰면 그 글의 문장 수만큼 요약 줄 수가 바뀔 수 있다. 이것은 고른 자리(출처 자리)를 바꾸지 않아 REQ-result-expectation-gap-017 과 맞는다. 다시 쓴 올해 운세 글은 값마다 `splitFortuneSentences` 로 1문장 이상이어야 하고, 첫 화면 요약이 되므로 앞쪽 세 문장이 그 해 운세의 요지를 담게 쓴다. 문장 끝은 ADR-0016 의 끝 부호(`.` `?` `!`)로 맺고 줄임표 `…` 로 문장을 끝내지 않는다(줄임표는 경계가 아니라 두 문장이 한 줄로 붙는다). 단위 시험 `listYearFortuneTexts('ko')` 의 값마다 문장 수가 1 이상인지 본다(문체 단위 시험과 같은 자리, ADR-0020 7절 전제의 머지 순서를 따른다). 사전의 키, 한 판정에 딸린 문장 목록의 길이와 순서, 문장을 고르는 함수는 바꾸지 않는다. 그래서 출처 자리(`slot`)와 ADR-0016 의 항목 키가 다시 쓰기 뒤에도 같다. 궁합 결과·유료 리포트 본문 사전은 다시 쓰지 않는다(PRD 5절).
> - 골든 뽑기(`dumpSelection`). 입력 하나·로캘 하나·기준 시각 하나에 대해 `SelectionSnapshot` 을 낸다: 32개 유형 값, 성향 점수, 교차 판정 값, 구획마다 고른 문장의 출처 자리 목록(순서대로), 구획마다 고른 문장 글 목록. 기존 결과 계산·문장 고르기를 부르기만 하고 계산을 다시 하지 않는다(ADR-0016 `buildResultReading` 과 같은 어댑터 위에 판정 값 셋을 더해 낸다).
> - 골든 파일. `apps/web/server/results/__fixtures__/selection-base.json` 에 `{ baseCommit, referenceTime, snapshots: { [inputId]: { [locale]: SelectionSnapshot } } }` 로 둔다. `baseCommit` 은 이 에픽의 epic root 가 갈라진 main 커밋이다. 기준 시각은 고정값 `SELECTION_REFERENCE_TIME`(2026-09-06T12:00:00+09:00, 기존 결과 시험의 고정 날짜와 같은 날) 이다. 픽스처 입력 `SELECTION_FIXTURE_INPUTS` 는 32개 유형이 모두 한 번 이상 나오고 자시 경계·윤년 2월 29일·양력 연말을 포함하는 생년월일 목록이며 S4a TASK-0a 가 기존 결과 시험의 입력에서 고르고 모자라는 유형을 채운다.
> - 골든 만드는 순서. 골든 task 는 `dumpSelection` 과 뽑기 스크립트를 더하고 `baseCommit` 위에서 스크립트를 돌려 파일을 만든 뒤 같은 PR 에서 "지금 판 = 골든" 시험이 green 인 채로 머지된다. 이 PR 은 사전 글을 바꾸지 않는다. 다시 쓰기 task 는 이 PR 뒤에 머지된다(S4a deps). 레이아웃 task(ADR-0016)는 고르기를 바꾸지 않으므로 순서와 상관없다.
> - 골든 시험(AC-result-expectation-gap-021·023). 픽스처 입력마다 모든 로캘에서 지금 판의 `dumpSelection` 을 골든과 견준다. 판정 세 값과 구획별 출처 자리 목록은 모든 로캘에서 같아야 한다. 문장 글 목록은 `ko` 밖 로캘에서 같아야 하고 `ko` 는 견주지 않는다. 시험 이름 앞머리는 테스트 계획의 TC-ID 를 쓴다.
> - 문체 규칙(AC-result-expectation-gap-022). `docs/conventions.md` 7번 섹션의 금지어와 AI 투 규칙을 `STYLE_RULES_KO`(규칙마다 id, 종류 `banned_word`·`pattern`, 문자열이나 정규식, 7번 섹션의 줄 인용)로 옮긴다. `findStyleViolations(text)` 가 규칙마다 걸린 자리를 낸다. 검사 대상은 `listKoreanResultSentences()` 가 내는 무료 개인 결과 한국어 사전의 모든 값이다(고른 문장만이 아니다). 시험은 위반 문장 수가 0 인지 본다. 이 시험은 경로에 `acceptance` 가 없는 단위 시험으로도 하나 두어 다시 쓰기 PR 이 위반을 담으면 필수 게이트에서 막힌다(배치는 인프라 트랙과 테스트 계획이 정한다).
> - 규칙 표 맞추기. `STYLE_RULES_KO` 의 머리 주석에 옮겨 온 `docs/conventions.md` 의 커밋 sha 를 적는다. 7번 섹션이 바뀌면 같은 PR 에서 이 표를 고친다(3절 리스크).

6절 원문:

```text
apps/web/server/results/selection-snapshot.ts   // import 'server-only' 없음(스크립트와 시험이 함께 쓴다)
  export type BirthFixtureInput = unknown   // 기존 생년월일 입력 꼴. TASK-0a 가 기존 타입으로 바꿔 다시 내보낸다(이름은 그대로)
  export interface SelectionSnapshot {
    type32: string
    scores: Readonly<Record<string, number>>   // 성향 점수
    crossVerdicts: readonly string[]   // 교차 판정 값(기존 순서)
    sections: readonly { sectionId: string; sources: readonly SentenceSource[]; texts: readonly string[] }[]   // 구획마다 고른 문장의 출처 자리와 글(같은 순서)
  }
  export const SELECTION_REFERENCE_TIME: Date   // 2026-09-06T12:00:00+09:00
  export function dumpSelection(input: BirthFixtureInput, locale: AppLocale, referenceTime: Date): Promise<SelectionSnapshot>   // 기존 계산·고르기를 부르기만 한다
  export const SELECTION_FIXTURE_INPUTS: readonly { id: string; input: BirthFixtureInput }[]   // 32개 유형을 모두 덮는다

apps/web/server/results/__fixtures__/selection-base.json
  { baseCommit: string; referenceTime: string; snapshots: { [inputId: string]: { [locale: string]: SelectionSnapshot } } }   // baseCommit 위에서 dump-selection 으로 만든다. 다시 쓰기 task 가 바꾸지 않는다

apps/web/scripts/ops/dump-selection.ts
  CLI 인자: --out <파일 경로>   // SELECTION_FIXTURE_INPUTS × 지원 로캘 전부를 SELECTION_REFERENCE_TIME 으로 뽑아 위 꼴로 쓴다. baseCommit 은 git rev-parse HEAD. 종료 코드 0 성공, 1 실패

apps/web/server/results/style-rules.ts
  export interface StyleRule { id: string; kind: 'banned_word' | 'pattern'; match: string | RegExp; source: string }   // source 는 docs/conventions.md 7번 섹션의 그 줄 인용
  export const STYLE_RULES_KO: readonly StyleRule[]   // 머리 주석에 옮겨 온 docs/conventions.md 커밋 sha
  export interface StyleViolation { ruleId: string; index: number; matched: string }
  export function findStyleViolations(text: string): StyleViolation[]

apps/web/server/results/korean-sentences.ts
  export function listKoreanResultSentences(): readonly { key: string; text: string }[]   // 무료 개인 결과 한국어 사전의 모든 값. 궁합·유료 리포트 사전은 들지 않는다
  export function listYearFortuneTexts(locale: AppLocale): readonly { key: string; text: string }[]   // 문장 고르는 규칙이 올해 운세 글로 고를 수 있는 사전 값 전부. ADR-0016 TASK-0a 의 문장 수 셈과 1문장 이상 단위 시험이 쓴다
```

N절(2026-11-02 Q-30~33 뒤 판) 원문 요약: Q-33 의 골든 다시 맞추기는 결과 페이지 시험 도우미와 유료 안내 자리 골든이 대상이고(ADR-0016) 이 ADR 의 `selection-base.json` 은 대상이 아니다. 골든은 그대로 epic root 가 갈라진 main 커밋에서 뽑는다.

N절 원문 요약: 결과 문장 사전의 파일 자리와 꼴, 기존 생년월일 입력 타입, 성향 점수와 교차 판정의 이름, 기존 결과 시험의 고정 날짜(2026-09-06 가정), `docs/conventions.md` 7번 섹션의 규칙 목록 꼴을 TASK-0a 가 확인한다. 고정 날짜가 다르면 `SELECTION_REFERENCE_TIME` 을 그 날로 맞춘다.

### 2.5 ADR-0020 배포

2절 결정 원문:

> **결정**: 이관 `<다음 번호>_result_reactions.sql` 적용 → 배포 전 확인(영어 개인정보처리방침 운영 열림, 처리방침 문구 운영자 확인, 테스트 결제 금액 분포 확인) → 처리방침 반응 기록 항목·결과 페이지 배치·반응 저장·한국어 다시 쓰기를 담은 한 배포 → 배포가 끝난 시각을 D 로 체크리스트에 적고 배포 뒤 확인 순서로 내며, 처리방침 항목은 모든 약관 판의 개인정보처리방침에 요청 로캘의 문구로 넣고, 영어 개인정보처리방침이 운영에서 열리기 전에는 그 배포를 내지 않으며(Q-result-expectation-gap-28 답대로), D 뒤에는 되돌리지 않고 앞으로 고친다.

2절 부연 「영어 판을 기다리는 일」 원문(2026-11-02 S3 재진입 판, Product ADR-0020 git blob `b93c1588c8e6dd90eaede875ba965fbd63e9c960`):

> - 배포 대기: 2절 배포 순서 3 은 운영 `/en/legal/<PRIVACY_SLUG>` 가 200 이고 공통 영어 판 `GLOBAL.en` 본문을 보일 때만 낸다. 그 근거는 global-launch 체크리스트의 「영어판을 연 시각」(ADR-0015 2절 6)이고 그 시각이 3 의 배포 시각보다 앞서야 한다. 한국어 판만 먼저 내지 않는다. 처리방침 항목과 반응 저장은 REQ-result-expectation-gap-021 대로 한 배포라 반응 저장도 함께 기다린다. 배치·한국어 다시 쓰기도 같은 배포에 묶어 함께 기다린다(4절 D). 그래서 D 는 영어 처리방침이 열린 뒤의 시각이다.
> - 작업 대기: 처리방침 반응 기록 항목을 그리는 task 와 그 인수 TC(AC-result-expectation-gap-025)는 global-launch 의 공통 영어 판 약관 코드(ADR-0014 `GLOBAL.en` 판 고르기와 `GLOBAL.en.json`)가 main 에 머지되고 epic root 가 그것을 담은 뒤에 시작한다. 그 전에는 `en` 개인정보처리방침 페이지를 시험에서 렌더할 길이 없어 `en` 쪽 AC 를 확인할 수 없다. S4a 계획은 이 task 를 global-launch 머지를 기다리는 task 로 두고(deps 또는 사람 대기), 나머지 task(배치·반응 저장·집계·다시 쓰기)는 기다리지 않는다. 한국어 판만 먼저 구현해 머지해 두는 일도 하지 않는다.
> - 대기 중의 상태: 영어 판이 열리기 전에 S4b·S5 가 끝나도 운영 배포(3)는 열림을 기다린다. epic root 를 main 에 머지하는 것은 배포가 아니라 이 대기에 걸리지 않는다. 다만 main 에서 이 에픽 코드를 담은 빌드가 다른 배포로 먼저 나가면 반응 저장이 처리방침 `en` 항목 없이 켜진다. 그래서 epic root 의 main 머지도 영어 처리방침 운영 열림 뒤로 미룬다(3절 Risks).
> - 영어가 다시 꺼지는 경우: 운영에서 영어(ADR-0015 롤백, ADR-0011 의 `en` 빼기 배포)가 꺼지면 `en` 처리방침 항목도 함께 사라진다. 그때 반응 저장은 이미 켜진 채이므로 운영자가 그 사실과 시각을 체크리스트 「배포 뒤 확인」 에 적고 PO 에게 알린다. 이 에픽은 그 경우 반응 저장을 따로 끄는 장치를 두지 않는다(4절 C).

2절 부연 원문 가운데 S4 가 짓는 것:

> - 이관(되돌릴 수 있는 표 추가만): `apps/web/migrations/<다음 번호>_result_reactions.sql` 이 ADR-0017 2절의 표 `result_reactions` 와 색인 `result_reactions_reacted_idx` 를 만든다. 기존 표와 칸은 바꾸지 않는다. 번호는 머지 때 `apps/web/migrations/` 의 마지막 번호 다음이다. fortune-calendar(0006)·global-launch(ADR-0013 이관)와 같은 번호를 잡으면 나중에 머지되는 쪽이 번호를 올린다. 로컬 파일 저장소는 반응이 없는 파일을 빈 목록으로 읽는다(ADR-0017).
> - 그리는 곳: 기존 약관 라우트 `apps/web/app/[locale]/legal/[slug]/page.tsx` 가 slug 가 `PRIVACY_SLUG` 일 때 고른 약관 판과 상관없이 지금 판 본문 안에 `ReactionPrivacyItem` 을 둔다. 문구는 요청 로캘(`ko`·`en`)로 고른다. 그래서 `KR.ko`, 다른 `<국가>.ko` 판, `GLOBAL.en` 모두에 항목이 있다(REQ-result-expectation-gap-021 "지원하는 언어 판마다"). 「이전 판」 접힘 안의 지난 판 글에는 넣지 않는다. 항목을 그리는 코드는 로캘 `en` 이 켜졌는지 따로 읽지 않는다. `en` 약관 페이지가 열리는지는 global-launch 의 스위치(ADR-0014·0015)가 정하고, 열린 페이지에는 늘 항목이 있다.
> - 문구 파일: 약관 판 본문 파일(`KR.ko.json`·`GLOBAL.en.json` 등)을 고치지 않고 옆 별도 파일 `apps/web/i18n/legal/result-reaction-privacy.json`(`{ ko: {...}, en: {...} }`)에 둔다.
> - 자리: 지금 판 본문의 수집 항목 조항들 뒤, 보관·파기 조항 앞이다(UXDR-0017 2절 권고). 렌더할 때 그 두 조항 사이에 끼운다. 두 조항을 가를 수 없는 판이면 지금 판 본문 끝(「이전 판」 접힘 앞)에 둔다. 조항 번호가 매겨진 판이면 항목 제목 앞에 그 판의 다음 번호 꼴을 붙이고 뒤 조항 번호는 렌더에서 하나씩 민다. 번호 꼴과 끼울 자리는 S4a TASK-0a 가 판마다 N절에 적는다. 제목 글은 그대로다(UX-result-expectation-gap-04 N절).
> - 개정일·판: 개인정보처리방침에 개정일(시행일) 표시가 있으면 이 배포의 D 의 KST 날짜로 바꾸고 바꾸기 전 지금 판 글을 기존 「이전 판」 접힘의 방식대로 지난 판에 더한다. 이 배포에서 바뀌는 문서는 개인정보처리방침 하나라 이용약관·환불 정책의 판은 그대로다. 앱 안에 따로 띄우는 개정 공지 화면은 두지 않는다.
> - 배포 체크리스트: Source `.planning/epics/result-expectation-gap/deploy-checklist.md`. 항목마다 상태(확인됨·해당 없음·미확인), 확인 시각(오프셋이 붙은 ISO 8601), 근거 칸을 둔다. 항목은 6절에 적었다.
> - 롤백: 이관은 되돌리지 않는다(표는 지우지 않는다). 3 뒤에는 롤백하지 않고 앞으로 고친다.
> - 실패 관측: `/api/result-reactions` 의 500(`store_failed`)·403·400(`unknown_item`) 수, 결과 페이지의 운세 요약 0문장·반응 항목 3개 미만 로그 수(ADR-0016)를 기존 서버 로그로 본다(2026-11-02 Q-30 뒤 판: 1~2줄은 정상이라 로그가 아니다).

배포 순서 원문 요약: 1 이관 운영 적용(적용 시각·행 수 0) → 2 배포 전 확인 넷(영어 개인정보처리방침 운영 열림: global-launch 체크리스트 「영어판을 연 시각」 과 운영 `/en/legal/<PRIVACY_SLUG>` 200·`GLOBAL.en` 본문을 본 시각, 열리지 않았으면 3 을 내지 않고 기다림 / 처리방침 문구·자리·개정일 운영자 확인 / 테스트 결제 금액 분포 / 빌드 커밋 필수 CI green 과 골든 `baseCommit`) → 3 한 배포, 끝난 시각 = D → 4 배포 뒤 확인(D 뒤 1시간 안: `Cache-Control` 이 `private`·`no-store`, ko·en 처리방침 항목, 결과 없는 반응 행 0). 측정: P(payment-launch TASK-6 체크리스트 줄 또는 첫 비테스트 결제 `paid_at`), 전환 대조(D + (D − P) 뒤 같은 날 두 기간 `conversion-rate`), 다시 묻기 기록, 반응 집계(필요할 때).

6절 원문:

```text
apps/web/migrations/<다음 번호>_result_reactions.sql   // D1 이관. 번호는 머지 때 마지막 번호 다음
  create table result_reactions (result_id text not null, item_key text not null, value text not null check (value in ('yes', 'no')), reacted_at text not null, primary key (result_id, item_key));
  create index result_reactions_reacted_idx on result_reactions (reacted_at);

apps/web/components/reactions/privacy-messages.ts
  export interface ReactionPrivacyMessages { heading: string; fields: string; purpose: string; retention: string }   // fields·purpose·retention 은 머리말('모으는 항목:' 등)까지 담은 문단 글
  export const REACTION_PRIVACY_MESSAGES: Readonly<Record<AppLocale, ReactionPrivacyMessages>>   // 값은 UX-result-expectation-gap-04 3절 표 ko·en 과 글자 그대로 같다. result-reaction-privacy.json 과 엄격히 같다
  export function getReactionPrivacyMessages(locale: AppLocale): ReactionPrivacyMessages   // apps/web/i18n/legal/result-reaction-privacy.json 을 읽는다

apps/web/i18n/legal/result-reaction-privacy.json
  { ko: { heading, fields, purpose, retention }, en: { heading, fields, purpose, retention } }   // 약관 판 본문 파일(KR.ko.json·GLOBAL.en.json 등)은 이 에픽에서 고치지 않는다

apps/web/components/reactions/ReactionPrivacyItem.tsx   // 훅이 없는 표시 컴포넌트
  export interface ReactionPrivacyItemProps { messages: ReactionPrivacyMessages; clauseNumberPrefix?: string }   // clauseNumberPrefix 는 조항 번호가 매겨진 판에서 제목 앞에 붙이는 글(예: '제7조 '). 없으면 붙이지 않는다
  export function ReactionPrivacyItem(props: ReactionPrivacyItemProps): JSX.Element
    // Key(04): reaction_privacy_item(section) > reaction_privacy_heading(h2 또는 기존 조항 제목과 같은 수준), reaction_privacy_fields(p), reaction_privacy_purpose(p), reaction_privacy_retention(p). 글꼴·간격은 기존 조항과 같은 클래스

// 기본 export 의 인자 꼴은 ADR-0003 6절 legal 페이지와 같다
apps/web/app/[locale]/legal/[slug]/page.tsx
  export default async function Page(props: { params: Promise<{ locale: string; slug: string }> }): Promise<JSX.Element>
  // slug 가 PRIVACY_SLUG 면 pickLegalEdition 이 고른 판과 상관없이 지금 판 본문의 수집 항목 조항들 뒤·보관·파기 조항 앞(가를 수 없으면 지금 판 본문 끝, 「이전 판」 접힘 앞)에 <ReactionPrivacyItem messages={getReactionPrivacyMessages(locale)} /> 를 둔다. 「이전 판」 접힘 안에는 두지 않는다
  // 개인정보처리방침에 개정일 표시가 있으면 D 의 KST 날짜로 바꾸고 바꾸기 전 판 글을 기존 「이전 판」 방식대로 지난 판에 더한다(TASK-0a 가 방식을 N절에 적는다). 다른 slug 는 바꾸지 않는다

apps/web/components/reactions/privacy-page-element.ts   // page.tsx 는 Next.js 가 정한 export 만 둘 수 있어 시험 진입점을 이 파일에 둔다
  export function privacyPageElement(locale: AppLocale): Promise<JSX.Element>
    // Page({ params: Promise.resolve({ locale, slug: PRIVACY_SLUG }) }) 를 await 한 페이지 전체를 i18n 제공자와 함께 감싼 요소. 감싸는 규칙은 ADR-0003 6절 refundPolicyPageElement 와 같다. ko 판 고르기가 나라에 기대면 그 나라 값은 기존 판 고르기 시험이 주는 방식을 따른다
    // locale 'en' 은 global-launch 의 GLOBAL.en 판 코드가 epic root 에 든 뒤에만 쓸 수 있다(2절 작업 대기). en 이 켜진 문맥은 지금 main 의 영어 켜기 방식(ADR-0021 의 enabledLocales() 를 vi.mock, 스위치가 더 있으면 ADR-0015 7절의 isGlobalLaunchEnabled vi.mock 도)을 따르고 CI job 환경 값에 기대지 않는다(Q-result-expectation-gap-33)

.planning/epics/result-expectation-gap/deploy-checklist.md   // Source 저장소. 경로는 가정(2절 배포 체크리스트)
  항목: 이관 운영 적용 | 영어 개인정보처리방침 열림 | 처리방침 반응 기록 항목 운영자 확인 | 테스트 결제 금액 분포 | 배포 빌드 확인 | 화면 변경 운영 배포(D) | 배포 뒤 확인 | 실결제를 연 시각(P) | 전환 대조 측정 | 다시 묻기 기록
  칸: 상태(확인됨 | 해당 없음 | 미확인), 확인 시각(ISO 8601 + 오프셋), 근거
  이관 운영 적용 근거: 이관 파일 이름, 적용 시각, 적용 뒤 result_reactions 행 수
  영어 개인정보처리방침 열림 근거: global-launch 체크리스트의 「영어판을 연 시각」, 운영 /en/legal/<PRIVACY_SLUG> 응답 상태(200)와 본 시각. 이 항목이 확인됨이 아니면 epic root 의 main 머지와 화면 변경 운영 배포(D)를 하지 않는다. 해당 없음으로 두지 않는다(Q-result-expectation-gap-28)
  처리방침 반응 기록 항목 운영자 확인 근거: 확인한 ko·en 문구와 판마다 놓는 자리, 개정일 처리, 법무 검토 날짜와 결과(받았으면)
  테스트 결제 금액 분포 근거: luck-deep 결제 확인 구매 가운데 amount 999 이하 건수, 실판매가 최저값, 읽은 시각
  배포 빌드 확인 근거: 빌드 커밋 sha, 필수 CI 체크 결과, selection-base.json 의 baseCommit 과 epic root 가 갈라진 main 커밋
  화면 변경 운영 배포(D) 근거: 배포 커밋 sha, 운영 배포 기록에서 읽은 배포가 끝난 시각(= D)
  배포 뒤 확인 근거: 결과 페이지 Cache-Control 값, ko·en 처리방침 항목 있음, 결과 없는 반응 행 수(0). D 뒤 운영에서 영어가 꺼지면 꺼진 시각과 PO 에게 알린 시각
  실결제를 연 시각(P) 근거: payment-launch TASK-6 체크리스트 줄, 또는 첫 비테스트 결제 확인 행 id 와 paid_at
  전환 대조 측정 근거: 실행 시각, [P, D) 와 [D, D + (D − P)) 의 conversion-rate 출력(결과 수 | 결제 확인 결과 수 | 비율 | orphanPaid), 뒤 비율 − 앞 비율(%p), 실판매가로 내고 환불하지 않은 운영 테스트 결제 수, 뒤 기간 안 다른 배포의 커밋과 시각
  다시 묻기 기록 근거: 물은 날짜, 물은 지인 수, 바꾸기 전·뒤 "운세를 기대했는데 다른 것이 나왔다" 수, 바꾸기 전·뒤 "끝까지 읽기 쉽다" 수, 바꾸기 전 수의 출처
```

7절 원문 요약(CI 체크): 이 에픽은 새 CI 체크와 새 job 을 두지 않고 ADR-0003 7절의 `.github/workflows/ci.yml` 두 job 을 그대로 쓴다. CIC-0001 local gates(필수): `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build`. 로컬 게이트 `ultra.config.json` 의 `gates` 다섯 명령과 순서·글자가 같다. CIC-0002 acceptance(비필수): 설치 뒤 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`, 이어 `actions/upload-artifact@v4`(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`). 리포트 두 단계는 main 에 없을 때만 TASK-0a 가 더한다고 했고, 2026-11-02 재실행 계획 세션이 epic root 의 `.github/workflows/ci.yml` 84~92행에 이미 있는 것을 보았다. 골든 판정 자리는 Product `pipeline.yaml` 의 `ci.golden: local` 이라 골든 TC(008·024·026)는 로컬 실행 결과로 판정한다. CIC-0002 「다른 에픽 인수 시험」 문단(2026-11-02 Q-36·37 판): 유료 안내 자리 골든(TC-008)은 지금 main 결제 화면 기준으로 지금 렌더 그대로 다시 뜨고 TC-006·008 의 결제 진입 결과 아이디 단언은 뺀다. 「`process.env.ENABLED_LOCALES` 대입 0줄」 조건은 이 에픽 인수 시험 폴더에만 걸고, 대입이 남은 fortune-calendar 시험 넷은 이 job 에서 계속 돌며 이 에픽이 그 파일을 고치지 않는다. 그 대입은 시험 코드 안의 값이라 job 환경에 `ENABLED_LOCALES` 를 넣지 않는다는 전제와 부딪치지 않는다. Q-result-expectation-gap-38 판에서 더해진 줄: TC-006 의 결제 진입 단언은 결제창을 여는 요청에 그 결과와 상품이 담겼는지만 보고 결제 확인을 흉내 내지 않아 이 job 은 결제 대행사 자격이나 결제 확인 웹훅 값이 필요 없고 job 환경에 결제 관련 키를 더하지 않는다. job id·이름·대상 경로는 그대로다. 이 에픽이 지킬 전제:

> - ADR-0019 비인수 단위 시험의 머지 순서. 골든 단위 시험은 골든 파일과 같은 PR(골든 task)에서 더하고 그 PR 에서 green 이다. 다시 쓰기 뒤에도 `ko` 문장 글은 견주지 않으므로 green 으로 남는다. 문체 단위 시험은 지금 한국어 사전이 규칙을 어길 수 있어 다시 쓰기 PR 과 같은 PR 이나 그 뒤에 더한다. `STYLE_RULES_KO` 와 `findStyleViolations` 만 먼저 머지하는 PR 이 위반 0 단위 시험까지 담으면 CIC-0001 이 red 가 되어 그 뒤 모든 task PR 이 막힌다. 다시 쓰기를 여러 PR 로 나누면 문체 단위 시험은 마지막 다시 쓰기 PR 에 둔다. 이 순서는 S4a deps 로 적는다.
> - 골든 시험은 git 을 부르지 않는다. … `dump-selection.ts` 는 CI 에서 돌리지 않는다.
> - 이관은 CI 에서 어느 D1 에도 적용하지 않는다. … 이관 번호가 다른 에픽과 겹치는지는 CI 가 보지 않고 S4b 리뷰가 본다.
> - `TZ` 는 job 환경에 넣지 않는다. … 한쪽(UTC 실행기·KST 터미널)만 red 면 시간대 의존으로 보고 코드를 고친다.
> - 시크릿·서명 키: 두 job 은 쓰지 않는다. … 결과 소유 쿠키의 HMAC 키(ADR-0007)는 기존 시험이 쓰는 시험 값 방식을 따르고 이 에픽이 CI 환경 값을 더하지 않는다.

N절이 TASK-0a 에 맡긴 것(원문 요약): (Q-result-expectation-gap-28) `en` 약관 페이지가 지금 404 를 내는 자리와 global-launch 의 `GLOBAL.en` 판 코드가 main 에 머지됐는지와 그 커밋, `apps/web/migrations/` 의 마지막 번호, `PRIVACY_SLUG` 값, 개인정보처리방침이 있는 약관 판 목록, 판마다 수집 항목 조항과 보관·파기 조항의 자리와 조항 번호 꼴, 개정일 표시와 「이전 판」 접힘에 지난 판을 더하는 방식, 결과 표 이름, payment-launch TASK-6 체크리스트의 실결제 시각 줄.

## 3. S4a 가 Source 에서 본 것

S4a 계획 세션이 작업 트리 `epic/result-expectation-gap`(HEAD `f5662a4`, main 과 같은 커밋)에서 읽었다. TASK-0a 가 원격 epic root 에서 다시 확인해 PR 본문 대응표에 적는다. 이 세션은 Source 의 `ultra.config.json`(작업 트리 밖을 가리키는 심볼릭 링크)을 읽지 못했다.

| 확인 항목 | S4a 가 본 것 | ADR 가정과 견줌 |
|---|---|---|
| 결과 페이지 | `apps/web/app/[locale]/result/[id]/page.tsx` 의 기본 export 이름은 `ResultPage`. `computeAll`(`@crossfate/engines`)·`crossRead`(`@crossfate/axes`)·`buildProfile`·`thisYearLine`·`lifeChapters`·`luckChapters`·`luckyItems`·`systemSummaries`·`buildLuckReport`(`@crossfate/narrate`)를 부른다. 문구는 `pageContext(params)` 의 `ui`(`apps/web/i18n/<locale>/ui.json`) | 6절 `Page` 인자 꼴과 같다. 문구 파일 이름은 `ui.json` |
| 지금 본문 순서 | 머리(`CROSSFATE` 글·`h1 t.title`) → `ProfileHero` → (시각 없음 안내 `p`) → `StatBoard` → `SeenVsReal` → 영역 구획 A·C·D·B(`DomainSectionView`) → `LifeFlow` → `LuckFlow` → 올해 칸(`t.thisYear` + `thisYearLine`) → 시기 구획 E → 조심할 것(`cautions`) → `LuckyPanel` → `ReportArea`·`PurchaseReceipt`(열기 전·연 뒤) 또는 `Paywall`/`LuckReportView`(unchanged) → `GenderPick`(성별 없음, 소유자) → 계산 근거 `details`(`howSummary`, `BirthPlaceRow`, `systemSummaries`) → `ShareBar` → 궁합 초대 링크(`matchCta`) → `DeleteReading`(소유자) | 머리·페이지 끝 요소 목록의 출발점. 교차 비교 `details` 는 계산 근거 접힘으로 보인다. TASK-0a 가 Source ADR-0003·0005 와 맞춘다 |
| 올해·이달 운세 문장 | `thisYearLine(readings, locale)` 이 문자열 하나를 낸다(ko 틀 `"{year}년에는 {headline} {body}"`, `packages/narrate/src/locales/ko/fortune.json` 101행). `packages/` 에서 `이달`·`이번 달`·`thisMonth`·`monthLine` 검색 결과 0건 | ADR-0016 이 가정한 올해 목록·이달 목록과 다르다. 이달 운세 문장이 없으면 운세 요약이 3줄이 될 수 없다(INDEX N절 상류 확인 요청 1). 2026-11-02 Q-30 답으로 닫혔다: 운세 요약은 이 올해 글을 문장으로 나눈 앞쪽 1~3줄이다(ADR-0016 새 판, TASK-14) |
| 성격 설명 특징 문장 | `buildProfile(cross, nickname, locale)` 의 출력. `profile.sections`·`profile.cautions`·유형 설명. 특징 문장 목록의 자리는 이 세션이 확정하지 못했다 | TASK-0a 가 32개 유형의 특징 문장 수 최소값을 센다 |
| 소유 쿠키 | `apps/web/lib/ownership.ts`. 쿠키 이름 `own_<결과 id>`, 값은 결과 id 의 HMAC-SHA256 base64url, `httpOnly`·`secure`·`sameSite: "lax"`. 열쇠는 `OWNER_SECRET`(없으면 개발 모드만 개발 열쇠, 그 밖에는 쿠키를 주지 않고 `isOwner` 가 false). `grantOwnership(id)`·`isOwner(id)`·`revokeOwnership(id)` 는 `next/headers` 의 `cookies()` 를 읽고 서명 함수 `sign` 은 export 되지 않는다 | `CreatorCheck.isCreator(resultId, cookieHeader)` 는 헤더 문자열을 받으므로 서명 검증을 헤더에서도 쓰게 나눠야 한다. SameSite 는 `lax` 라 ADR-0017 리스크 조건(`None`)에 걸리지 않는다 |
| 결과 지우기 | `Store.deleteReading(id): Promise<boolean>`(`apps/web/lib/db/types.ts` 54행). D1 `d1Store(db)`(`d1.ts` 89행)의 `deleteReading` 이 `db.batch([궁합 지우기, readings 지우기])`(115~125행). 파일 `fileStore()`(`file.ts` 80행, 인자 없음, `DATA_DIR = cwd/.data`)의 `deleteReading`(101행). 호출: `app/actions.ts` 128행(125행 소유자 확인 뒤) | ADR-0017 의 `deleteResult(resultId): Promise<void>` 는 `deleteReading(id): Promise<boolean>` 이다. 이름·반환은 기존 그대로 쓴다 |
| 결과를 지우는 다른 길 | 보관 기간 지우기 `purgeExpired(store, now)`(`apps/web/lib/db/retention.ts` 24행)와 D1 `delete from readings where created_at < ?`(`d1.ts` 243행) | ADR-0017 이 "결과 행을 지우는 길 전부" 라 한 것에 든다. 이 길도 그 결과들의 반응을 지워야 한다 |
| 결과 표 | `readings`(칸 `id`·`nickname`·`input`·`created_at`, `d1.ts` 108행) | ADR-0018 `CONVERSION_READ_COLUMNS.results` 의 `created_at` 과 같다 |
| 이관 | `apps/web/migrations/` 마지막 번호 `0005_open_step_columns.sql` | 이 에픽 이관은 `0006_result_reactions.sql`. fortune-calendar 가 0006 을 먼저 잡으면 나중에 머지되는 쪽이 올린다 |
| 시험 DB 대역 | `apps/web/lib/__tests__/sqliteD1.ts` 의 `sqliteD1()`(66행)·`sqliteD1UpTo(lastMigration)`(74행) | 테스트 계획 TC-022 의 `sqliteD1UpTo` 가 있다 |
| 로캘 | `apps/web/i18n/` 아래 ar·en·id·ja·ko·th·vi·zh-hans·zh-hant 디렉터리, `ENABLED_LOCALES` 가 `LOCALE_SETTINGS[l].enabled` 로 고른다(`config.ts` 46행). 약관 판 파일은 `AE.ar`·`EG.ar`·`HK.zh-hant`·`ID.id`·`JP.ja`·`KR.ko`·`MY.en`·`PH.en`·`SG.en`·`TH.th`·`TW.zh-hant`·`VN.vi` 이고 `GLOBAL.en.json` 이 없다 | ADR-0014(global-launch, 로캘 `ko`·`en`, `GLOBAL.en`)가 이 main 에 없다. 켠 로캘과 처리방침 판 목록을 TASK-0a 가 적는다(INDEX N절 상류 확인 요청 2) |
| 문체 규칙 | `docs/conventions.md` 112행 `## 7. 글로벌 컨벤션과의 차이` 아래 소절 「사용자 노출 문구 규약」(120행~)의 금지어 표(124~133행)와 문장 규칙. 기존 시험은 `packages/narrate/src/__tests__/narrate.test.ts`·`apps/web/lib/__tests__/faq.test.ts` | ADR-0019 "7번 섹션의 금지어와 AI 투" 가 이 표다 |
| 한국어 결과 문장 사전 | `packages/narrate/src/locales/ko/` 의 `axes`·`basis`·`domains`·`fortune`·`luckReport`·`match`·`matchReport`·`names`·`products`·`profile`·`types` JSON | `luckReport`·`match`·`matchReport`·`products` 는 다시 쓰기 밖(궁합·유료 리포트). 영어 사전은 `locales/en/` 따로다 |
| 불러오는 중 | `apps/web/app/[locale]/result/[id]/loading.tsx` 가 있다(내용은 TASK-0a 가 적는다) | — |
| CI | `.github/workflows/ci.yml` 에 `cic-0001-local-gates`(CIC-0001 local gates)·`cic-0002-acceptance`(CIC-0002 acceptance). `pull_request` 에 가지 필터가 없다 | ADR-0020 7절과 같다. TASK-0c 를 두지 않는다 |
| `en` 약관 404 자리와 `GLOBAL.en`(2026-11-02 재계획, 작업 트리 `epic/result-expectation-gap` HEAD `9010ae6`) | 약관 라우트 `apps/web/app/[locale]/legal/[slug]/page.tsx` 57~58행이 `findLegal(locale, slug, country)` 가 없으면 `notFound()` 다. `apps/web/lib/legal.ts` 161~183행의 판 목록에서 `en` 판(`MY.en`·`SG.en`·`PH.en`)이 모두 `status: "draft"` 라 화면에 나가지 않는다. `apps/web` 아래 `GLOBAL.en`·`GLOBAL_LAUNCH`·`isGlobalLaunchEnabled` 검색 결과 0건, `apps/web/i18n/legal/GLOBAL.en.json` 없음 | global-launch 의 `GLOBAL.en` 판 코드가 이 epic root 에 아직 없다. TASK-10·7 은 그 코드가 main 에 머지되고 epic root 가 그것을 담은 뒤에 시작한다(ADR-0020 2절 「작업 대기」). 들어온 커밋 sha 는 TASK-10 PR 본문에 적는다 |
| 결과 페이지 지금 꼴(2026-11-02 Q-30~33 뒤 재계획, 작업 트리 `epic/result-expectation-gap` HEAD `a12b1c7`) | `page.tsx` 가 fortune-calendar 의 `YearArea`·`PeriodDeepArea`·`PastPeriodList`·`GroupArea`·`KeptDeepPanel`(`@/components/fortune-calendar/*`, `isPhaseReleased`·`getResultYearView`·`getResultGroupArea`·`getKeptDeepPanels`), global-launch 의 `OfferArea`·`getSaleContext`·`resolveSaleOffer`, 유료 판매 가름 `shouldOmitPaidOffer`(`@/server/paid-sale/paid-sale-gate`, 같은 파일에 `isPaidSaleOpen`), 결제 화면 `CheckoutOpenStepBlock`(`@/components/open-step/`)을 이미 부른다. `@/i18n/config` 에 `enabledLocales`·`isGlobalLaunchEnabled` 가 있다. 결과 읽기 어댑터(`result-reading.ts`)는 `yearFortune` 한 항목(`thisYearLine`)과 빈 `monthFortune` 을 내고, 선택 스냅숏(`selection-snapshot.ts`)과 `korean-sentences.ts`·`sentence-sources.ts` 가 `monthFortune` 을 `month_fortune` 구획으로 읽는다. 골든 `selection-base.json` 에 `month_fortune` 구획(빈 목록)이 있다. 결과 문구(`components/result-layout/messages.ts`)는 옛 제목 `올해와 이달의 운세` 다. 이 에픽 인수 시험 밖에서 결과 페이지를 렌더하는 시험이 `integration_test/acceptance/{open-to-unlock,fortune-calendar,seo-geo-aeo,global-launch}/` 에 있다 | fortune-calendar 자리가 epic root 에 있어 ADR-0016 2절 「fortune-calendar 자리」 가 지금 해당한다(INDEX N절 상류 확인 요청 4). `month_fortune` 구획 id 는 골든 비교(TC-024)가 보므로 `monthFortune` 칸을 빼도 스냅숏의 빈 구획은 남겨야 한다(TASK-14). 깨질 수 있는 다른 에픽 시험은 TASK-16 이 고친다 |
| 사지 않은 결과의 결제 진입이 결과 id 를 넘기는 길(2026-11-02 Q-36·37 뒤 재계획, 작업 트리 `epic/result-expectation-gap` HEAD `8ce4237`) | `page.tsx` 362~375행이 사지 않은 결과(`reportView.kind === "unchanged"`, `view === "paywall"`)에서 `<Paywall targetId={id} action={unlockReport} sale={offer} …>` 를 그린다. `Paywall`(`components/Paywall.tsx`)은 `targetId` 를 `CheckoutForm` 으로 넘긴다. `CheckoutForm` 은 `sale?.kind === "sell"` 이고 기간 상품·`initialPhase` 가 없으면 `SaleCheckoutForm`, 아니면 `LegacyCheckoutForm` 이다. `SaleCheckoutForm`(`components/premium/SaleCheckoutForm.tsx`)의 폼은 `onSubmit` 에서 `preventDefault` 만 하고 숨은 입력 칸이 없다. 결제 시작 `baseStart()`(76~96행)가 새 `FormData` 에 `locale`·`productId`·`targetId`(React prop 값)·`consent`·`offerCurrency`·`offerAmount` 를 넣어 서버 액션 `unlockReport(prev, formData)`(`app/actions.ts` 123행, 151행에서 `formData.get("targetId")`)를 부른다. 결제창을 거친 확인은 `confirmPayment({ paymentId, productId, targetId, locale })`(121~131행)이고 국내 결제창 복귀 주소도 `/api/payment/return/<locale>/<productId>/<targetId>` 다. 시험용 `payFlowDeps` prop 이 있으면 `start()`·`opener` 를 그것으로 바꾼다. `LegacyCheckoutForm` 은 기간 상품이 아니면 숨은 입력 칸 `targetId` 를 마크업에 담는다(310~314행) | 결과 id 는 마크업 밖, 클라이언트 컴포넌트 prop 이 만든 `FormData` 로 서버 액션에 간다. TASK-15 가 뽑은 사지 않음 골든에 결과 id 가 없다는 것과 맞는다(그 렌더가 `SaleCheckoutForm` 갈래다). TC-006 「진입을 누른 결과」 는 이 길로 `unlockReport` 를 부르고 구매 저장소의 `target_id` 를 본다(TASK-17). TASK-5 는 `paid_slot` 안에 같은 `Paywall` 을 같은 prop(`targetId={id}`·`action={unlockReport}`)으로 넣어 이 길을 바꾸지 않는다 |
| 결제창 요청 값의 꼴(2026-11-02 Q-38 뒤 재계획, 작업 트리 `epic/result-expectation-gap` HEAD `9064388`) | `FormState.checkout` 은 `PaymentCheckout` 또는 `PortOneCheckoutParams`(`app/actions.ts` 31행). `PaymentCheckout`(`lib/purchase.ts` 58행)은 `storeId`·`channelKey`·`paymentId`·`orderName`·`totalAmount`·`customData`, `PortOneCheckoutParams`(`server/payment/checkout-params.ts` 12행)는 그 위에 `currency`·`locale`·`redirectUrl`·`payMethod`·`customer`. 상품 id·대상 id 칸이 따로 없고 `customData` 가 `encodeCustomData(productId, targetId)` = `JSON.stringify({ p, t })`(`lib/payment/verify.ts` 63행, 읽기는 `decodeCustomData`)이다. 운영 어댑터 `lib/purchase.ts` 172행과 `checkout-params.ts` 60행(`encodeCustomData(offer.product, subjectId)`)이 채운다. 엑심베이 갈래는 `customData` 가 빈 문자열이고 `redirectUrl` 이 `/api/payment/return/<locale>/<productId>/<targetId>` 다. `unlockReport`(123~191행)는 활성 로캘이면 `decideUnlockCheckout`(`getSaleContext`)로 `checkout` 을 다시 만든다. 기존 시험 도우미 `runUnlockReportForTest`(`apps/web/test-support/locale-flows.ts` 70행)의 대역 어댑터는 `prepare` 가 `{ ok: true, mode: "instant" }` 라 `checkout` 이 생기지 않는다 | `submitPaidCheckoutEntryForTest` 는 `checkout.customData` 를 `decodeCustomData` 로, 비었으면 `redirectUrl` 로 상품 id·대상 id 를 읽는다. 결제창 갈래가 필요해 `runUnlockReportForTest` 에 기본값이 지금 동작인 선택 인자를 더할 수 있다(TASK-18). 도우미 자리 `apps/web/test-support/` 는 QA 쓰기 범위 밖이라 엔지니어 task 다 |

## N. Notes

- 2026-11-02 S4a 재계획: ADR-0020 이 S3 재진입(Q-result-expectation-gap-28 답 「영어 판 열릴 때까지 대기」)으로 바뀌어 2.5 의 결정 원문, 「영어 판을 기다리는 일」, 그리는 곳 끝 문장, 배포 순서 요약, 6절 `privacyPageElement` 주석과 체크리스트 항목(「영어 개인정보처리방침 열림」 더함, 열 항목)을 새 판으로 고쳤다. ADR N절이 TASK-0a 에 맡긴 Q-28 확인 둘(`en` 약관이 404 를 내는 자리, `GLOBAL.en` 판 코드의 main 머지 여부)은 TASK-0a 가 이미 done 이라 이 계획 세션이 3절 마지막 행에 적었다.
- 2026-11-02 S4a 재계획(Q-result-expectation-gap-30~33 답 뒤): 1절 sha 표, 2.1(ADR-0016 결정·운세 요약·문장 경계·0문장 글·출생 시각 없음 안내·페이지 조립 1·2·접힌 구획의 빈 구획·불러오는 중·문구·덩어리 세기·기존 인수 시험 맞추기, 6절 `ResultReading`·`fortune-summary.ts`·`ResultBodyModel`·`assembleResultBody`·`ResultElement01`·`ResultLayoutMessages`·`ResultBody`·`page.tsx`·i18n 줄, N절 확인 항목과 상류 확인 요청 둘), 2.4(다시 쓰는 곳, 올해 운세 글과 운세 요약, `listYearFortuneTexts`, N절), 2.5(실패 관측, `privacyPageElement` 주석), 3절 올해·이달 행과 결과 페이지 지금 꼴 행을 고쳤다.
- 2026-11-02 S4a 재계획(Q-result-expectation-gap-34·35 답 뒤): 1절 sha 표(UXDR-0020 행 더함)와 2.1(페이지 조립 2 의 `shouldOmitPaidOffer` 규칙, 덩어리 세기, 「기존 인수 시험 맞추기」 의 Q-34·35 세 줄, 1절 제약 요약, 6절 `paidSlotShown`·`paidSlot: JSX.Element | null`·`ResultBody` Key 주석·`page.tsx` 의 `purchased` 줄, 상류 확인 요청 (1) 닫힘)을 고쳤다. 지금 epic root 의 `shouldOmitPaidOffer(locale, purchased, globalLaunch = false)`(`apps/web/server/paid-sale/paid-sale-gate.ts`)는 이미 `!purchased && !isPaidSaleOpen(locale, globalLaunch)` 이고 결과 페이지가 `purchase !== null`(`findUnlockedPurchase`)로 부른다. ADR 의 `purchased`(결제 확인되고 환불되지 않음, `getReportView` 결과)와 같은지는 TASK-5 가 맞춘다.
- 2026-11-02 S4a 재계획(Q-result-expectation-gap-36·37 답 뒤): 1절 sha 표(ADR-0016·0020·테스트 계획)와 바뀐 범위 문단, 2.1(「기존 인수 시험 맞추기」 첫 줄의 `ENABLED_LOCALES` 대입 조건과 결제 진입 줄, 1절 제약 요약, N절의 Q-36 확인 항목과 그 확인을 맡은 곳), 2.5(7절 CIC-0002 문단 요약), 3절 결제 진입 행을 고쳤다.
- 2026-11-02 S4a 재계획(Q-result-expectation-gap-38 답 뒤): 1절 sha 표(ADR-0016·0020·테스트 계획)와 바뀐 범위 문단, 2.1(「기존 인수 시험 맞추기」 결제 진입 줄, 1절 제약 요약, 6절 `paid-entry-flow.ts` 블록, N절의 Q-36·38 확인 항목과 그 확인을 맡은 곳, 상류 확인 요청 (3)), 2.5(7절 CIC-0002 문단 요약의 Q-38 줄), 3절 「결제창 요청 값의 꼴」 행을 고쳤다. 도우미는 새 엔지니어 task TASK-18 이 짓는다.
- TASK-0a 가 원격 epic root 에서 다시 확인해 PR 본문 대응표에 적을 것: 2.1~2.5 의 "TASK-0a 가 확인" 항목 전부와 3절 표의 행. 권고와 다른 값이 상류 결정을 바꾸는지(이달 운세 없음, 로캘, 특징 문장 수 3 미만)는 INDEX N절 상류 확인 요청대로 처리한다. S4b 는 Product 에 쓰지 못하므로 ADR N절에 옮겨 적는 일은 PO·사람 몫이다.
