# context TASK-4 — 화면 문장 해요체·83건·재물 문장·골든·문체 문서의 ADR 절, TC 원문, 운영자 검토 원문

S4b 워커는 Product 저장소를 읽지 못한다. 이 파일은 원문 사본이다. 원문과 다르면 원문이 이긴다. 시그니처는 `context/TASK-0a.md` 2절, 공통 시험 규칙은 `context/TASK-0d.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 이 파일의 절 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | 487c1d343dd347867330c068c4050929a8a78813 | 2절(2.9) |
| decisions/adr/0030-deployment.md | b86b43e33b64b9013115ae9d4d6d4a44ae14bb65 | 2절 끝(7절 「문장 고침 PR 묶음」) |
| epics/epic-20261104/venture/inputs/copy.md | 493dfb30421438c01d6c9953b38588bbdf84b1ee | 3절(0~3절 원문) |
| epics/epic-20261104/test-plan.md | fcd8339cee9c2c12686aed6b3f89f6073308257b | 4절(TC 원문), 5절(N절 5·6) |

## 2. ADR-0029 2.9 화면 문장 (원문)

- 해요체 검사(AC-epic-20261104-028). 검사 범위는 `listKoreanScreenSentences()` 가 모으는 것: 한국어 메시지 사전(`apps/web/messages/ko.json`), 문구 파일(`apps/web/i18n/ko/` 아래), 결과 문장 사전(ADR-0019 `listKoreanResultSentences`), 궁합·유료 리포트·그룹·유형 해설 문장 사전, 상품 문장(`products.json` ko). 약관 본문(약관·처리방침·환불 정책 본문 파일과 처리방침 GA4 항목 `privacyGa4.*`)은 `LEGAL_BODY_SOURCES` 로 뺀다. 결제 화면 법 고지 문장과 영수증 칸은 약관 본문이 아니라 범위에 든다. 판정은 `findFormalEndings(text)`: 문장(ADR-0016 `splitFortuneSentences` 경계)마다 끝 부호·닫는 부호를 뗀 끝이 「습니다」·「습니까」·「십시오」 이거나 받침 ㅂ 음절 + 「니다」·「니까」(입니다·합니다 꼴)면 위반이다. 위반을 의도적으로 남겨야 하는 글(인용 등)은 `HAEYO_ALLOWLIST` 에 출처·키·이유와 함께 적는다. 스크립트 `apps/web/scripts/qa/haeyo-check.ts` 가 위반을 한 줄씩 내고 위반이 있으면 종료 1 이다. 같은 판정을 단위 시험이 한다.
- 83건(AC-epic-20261104-029). 운영자 검토 `venture/inputs/copy.md` 2절 목록을 S4a 가 `apps/web/test-support/copy-review-83.json`(`{ id, screen, locale, route, before }` 83행)으로 옮긴다. 시험은 행마다 `screenTextForTest` 로 그 화면을 렌더한 글 전체에 `before` 가 없는지 본다.
- 재물 문장(AC-epic-20261104-030). `findInvestmentAdvice(sentence, assets, adviceTerms)` 가 자산 이름(`INVESTMENT_ASSET_TERMS` = 주식·코인·부동산·펀드·채권)과 권유 표현이 한 문장에 함께 든 문장을 낸다. 권유 표현 목록은 테스트 계획이 정한다(PRD N절). 대상은 `listMoneySentences()`(결과 재물 구획과 유료 리포트 재물 문장 전부)다.
- 결과 계산 불변(AC-epic-20261104-031). 골든 `selection-base.json`(ADR-0019)을 새 판으로 다시 뽑는 스크립트는 ADR-0019 `dump-selection.ts` 그대로다. `diffSelectionSnapshots(before, after)` 가 차이를 문장 글 칸(`text`)과 그 밖 칸(유형 키·축 값·점수·결과 아이디·궁합 판정·출처 자리)으로 나눠 내고, 시험은 그 밖 칸 차이가 0 인지 본다. 결과 아이디는 저장 키라 골든에 있으면 같아야 한다.
- 다른 에픽 시험 맞추기(REQ-epic-20261104-031). epic-20261102·result-expectation-gap·fortune-calendar·open-to-unlock·e2-e3-54-23 인수 시험과 smoke 문자열 가운데 이 에픽이 바꾼 문장·순서·결제 진입 Key 를 글자 그대로 단언하는 줄만 새 값으로 고친다. 그 시험이 보는 AC 의 뜻(무엇이 있는가·없는가·같은가)은 바꾸지 않는다. 문장 기대값은 문자열을 시험에 다시 적지 않고 운영 상수(`getCheckoutLegalMessages`·`RECEIPT_WITHDRAWAL_KO`·문구 사전)를 import 해 쓴다. 옛 Key `ux.result_expectation_gap.01.paid_checkout_entry` 를 찾던 시험은 `guide_button` 으로 옮긴다. 결제 진입 골든(ADR-0016 「기존 인수 시험 맞추기」)은 결제 화면에서 다시 뽑는다. 고친 파일·단언 목록과 뜻이 그대로인 근거는 TASK-0a 가 N절에 적고 뜻이 바뀌는 단언이 있으면 고치지 않고 상류 확인 요청으로 올린다. 앞 에픽 AC 에 CR 이 필요한지는 테스트 계획이 정한다(PRD N절).
- 문체 기준 문서(REQ-epic-20261104-032). Source `docs/conventions.md` 7절의 「섞어 쓴다」 줄을 「화면 문장은 해요체, 약관 본문만 합니다체」 줄로 바꾸고 ADR-0019 `STYLE_RULES_KO` 의 출처 sha 를 새 커밋으로 맞춘다.

ADR-0030 7절 「문장 고침 PR 묶음」(원문 발췌): 화면 문장(결과 문장 사전 포함)을 고치는 PR 은 그 PR 안에서 ① ADR-0019 `selection-base.json` 을 `dump-selection` 으로 다시 뽑고 ② 고친 문장이 문체 시험을 통과하며 ③ 그 문장을 글자 그대로 단언하던 비인수 시험·smoke 문자열을 운영 상수 import 로 고친다. `docs/conventions.md` 7절을 고치는 PR 은 같은 PR 에서 `STYLE_RULES_KO` 의 출처 sha 를 맞춘다. … 하나라도 뒤 PR 로 미루면 CIC-0001 2(또는 3)가 red 가 되어 그 뒤 모든 task PR 이 막힌다. … 골든 시험은 git 을 부르지 않고 커밋된 골든만 읽는다(ADR-0020 7절). `dump-selection.ts`·`haeyo-check.ts`·`contrast-audit.ts`·`first-view-check.ts` 는 CI 에서 돌리지 않는다.

S4a 메모: Source 에는 `apps/web/messages/ko.json` 이 없다. 문구 자리는 `context/TASK-0a.md` 8절 첫 행이다. 「다른 에픽 시험 맞추기」 가운데 인수 시험 경로(`test/acceptance/**`·`integration_test/acceptance/**`)는 QA 소유라 TASK-0q 가 맡고, 이 task 는 비인수 시험과 `scripts/smoke.mjs` 를 맡는다.

## 3. 운영자 검토 copy.md 0~3절 (원문)

검토 범위: 한국어 화면. 홈, 생년월일, 결과, 궁합·초대, 그룹(fortune-calendar), 유형·체계 해설, 404, 쿠키 배너, 바닥글, `packages/narrate` 결과 본문 표본.
경로 약칭: `ui` = `apps/web/i18n/ko/ui.json`, `home` = `apps/web/components/home/messages.ts`, `fc` = `apps/web/components/fortune-calendar/messages.ts`, `grp` = `apps/web/components/fortune-calendar/group-messages.ts`, `nr` = `packages/narrate/src/locales/ko/`.

### 0. 먼저 풀어야 할 규칙 충돌

| 위치 | 지금 규칙 | 충돌 | 제안 |
|---|---|---|---|
| `docs/conventions.md` 7절 「문장」 | "화면 문구는 '합니다'와 '해요'를 섞어 쓴다(`app/invite/[id]/page.tsx`)" | `~/.ai-config/references/design-korean.md` 3절 "한 화면 안에서, 가능하면 제품 전체에서 해요·합니다를 섞지 않는다" | conventions 줄을 "화면 문구는 해요체로 쓴다. 법적 고지(약관·청약철회 본문)만 합니다체" 로 바꾸는 것을 먼저 정한다. 이 줄이 남아 있으면 아래 말투 항목을 고쳐도 다음 작업자가 되돌릴 근거가 된다 |
| AGENTS.md 「사용자 노출 문구」 | 교차 비교는 접힘 안 | 홈 `why`·`systemsIntro`·메타 설명이 비교 자체를 주인공으로 세움 | 홈은 결과 화면이 아니라 규칙 대상이 아니라고 볼 수도 있음. 사용자 피드백("Claude 티")이 이 문단들을 겨냥하므로 홈에도 같은 원칙을 적용하자고 제안 |

### 1. 유형별 건수

| 유형 | 건수 |
|---|---|
| A. 말투 불일치(합니다·해요 섞임, "-시-" 존대 섞임, 해라체 버튼) | 22 |
| B. AI 투(누구에게나 맞는 말, 추상 주어, "~지만 한번 ~하면" 달래기 틀) | 12 |
| C. 서비스 자기 설명 | 8 |
| D. 내부 용어 노출 | 9 |
| E. 딱딱한 한자어·번역투 | 10 |
| F. 너무 긴 문장·문단 | 6 |
| G. 같은 것을 다른 이름으로 부름(버튼·제목·상품) | 9 묶음 |
| H. 영문 대문자 라벨 | 7곳(2종) |
| 합계 | 83 |

### 2. 상세 표

우선순위: P1 첫인상(홈·생년월일·결과 윗부분), P2 결과 본문·궁합·초대, P3 그룹·해설·기타.
"고정" 칸: 바꾸면 같이 고쳐야 하는 테스트·명세(3절 약칭).

#### A. 말투 불일치

| # | P | 파일:줄 | 지금 | 제안 | 고정 |
|---|---|---|---|---|---|
| A1 | P1 | ui:58 `birth.lead` | 네 가지 전통 체계로 한 번에 계산합니다. 회원가입은 필요 없어요. | 생년월일만 있으면 돼요. 가입은 필요 없어요. | 없음 |
| A2 | P1 | ui:60-62 `birth.hints` | 생년월일만 넣어도 결과가 나옵니다. / 태어난 시간을 알면 사주의 시주와 서양 점성술의 상승궁까지 봅니다. / 성별을 밝히면 10년 단위로 바뀌는 운의 흐름이 나옵니다. | 생년월일만 넣어도 결과가 나와요. / 태어난 시간까지 넣으면 풀이가 더 자세해져요. / 성별을 고르면 10년마다 바뀌는 운까지 볼 수 있어요. (D 유형도 함께 해결) | 없음 |
| A3 | P1 | ui:64 `birth.privacyNote` | 넣은 정보는 ... 데만 씁니다. 결과는 Cloudflare 해외 서버에 3년 동안 보관합니다. ... | 말투만: "~데만 써요. 결과는 Cloudflare 해외 서버에 3년 동안 보관해요." (내용은 법 검토자 몫) | 처리방침과 문장 대응 확인 필요 |
| A4 | P1 | ui:71 `birthForm.nicknamePlaceholder` | 결과 화면에 표시됩니다 | 결과에 이 이름으로 나와요 | 없음 |
| A5 | P1 | ui:76-77 `genderNote`, `genderReportNote` | ...반대 방향으로 셉니다. 밝히지 않으면 그 부분은 빼고 봅니다. / ...열 수 있습니다. ...고를 수 있습니다. | 10년마다 바뀌는 운은 남녀가 반대 방향으로 세요. 고르지 않으면 그 부분만 빼고 봐요. / 10년 단위 상세 리포트는 성별을 골라야 열려요. 지금 안 골라도 나중에 결과 화면에서 고를 수 있어요. | 없음 |
| A6 | P1 | ui:88, 94, 95 `timeNote`, `cityEmpty`, `placeNote` | ...덜 자세해집니다. / 찾는 도시가 없습니다... / ...따져 계산합니다. 목록에 없으면 가까운 큰 도시를 고르세요. | 시간을 모르면 풀이 일부가 빠져요. / 찾는 도시가 없어요. 가까운 큰 도시를 골라 주세요. / 그날 그곳의 시차와 서머타임까지 따져서 계산해요. | 없음 |
| A7 | P1 | ui:372-381 `errors.*` (badDate·noLeapMonth·badLunarDate·badTime·badProduct·badInvite·underAge·notOwner) | ~해 주세요 / ~없습니다 / ~올바르지 않습니다 | 해요체로. 예: "그해 그 달에는 윤달이 없어요. 윤달 표시를 풀고 다시 넣어 주세요." "초대 링크가 맞지 않아요. 링크를 다시 확인해 주세요." | smoke.mjs 가 "생년월일을 숫자 여덟 자리로", "만 14세 미만은 이용할 수 없습니다" 를 텍스트로 찾음 |
| A8 | P1 | ui:15-16 `footer.disclaimerLine1/2` | 재미로 보는 콘텐츠입니다. 점술이 맞는지는 검증할 수 없습니다. / ...적어 둡니다. | 재미로 보는 운세예요. 점이 맞는지는 누구도 증명할 수 없어요. / 풀이마다 어느 전통 해석에서 나왔는지 적어 뒀어요. (오락 목적 안내 뜻은 유지) | AGENTS.md 오락 안내 유지 규칙(뜻만 지키면 됨) |
| A9 | P1 | ui:406 `notFound.body` | ...수 있어요. 결과는 만든 날부터 3년이 지나면 지워집니다. | ...지워져요. | 없음 |
| A10 | P1 | ui:46 `home.matchTitle` | 홈 섹션 제목 「연인 궁합도 봅니다」 | 연인 궁합도 볼 수 있어요 | smoke.mjs:309 "연인 궁합도 봅니다" |
| A11 | P2 | ui:205-212 `invite.title`, `howTitle`, `howItems` | {who:과}의 궁합을 봅니다 / 궁합을 이렇게 봅니다 / 기질은 달라야 좋습니다. ...정해지지 않습니다. / 가치관은 같아야 좋습니다. ...부딪힙니다. | {who:과} 내 궁합을 봐요 / 이렇게 봐요 / 앞에 나서는 성향은 서로 달라야 편해요. 둘 다 나서면 부딪히고 둘 다 물러서면 아무것도 못 정해요. / 돈 쓰는 기준과 생활 리듬은 같아야 편해요. 어긋나면 같은 일로 매번 다퉈요. | conventions.md 7절이 이 파일을 "섞어 쓰는" 예로 인용(0절) |
| A12 | P2 | ui:212 `invite.howNote` | ...결과에 적어 둡니다. | ...결과에 적어 뒀어요. | 없음 |
| A13 | P2 | ui:214 `invite.partnerLead` | 초대를 받으셨다면 여기에 본인 생년월일을... | 초대받았다면 여기에 내 생년월일을 넣어 주세요. ("-시-" 존대는 이 화면에만 있음) | 없음 |
| A14 | P2 | ui:220 `inviteLink.body` | 이 링크를 받은 사람이 생일을 넣으면 두 사람의 궁합 결과가 나옵니다. | 이 링크를 받은 사람이 생년월일을 넣으면 둘의 궁합이 나와요. | 없음 |
| A15 | P2 | ui:250 `paywall.freeAlready` | 무료로 이미 보신 것 | 무료로 이미 본 것 | 없음 |
| A16 | P2 | ui:284, 390 `premium.unsettled`, `purchase.devNotice` | ...받지 않았습니다 / ...연결되지 않았습니다. 지금은 돈을 받지 않고 열어 드립니다. | ...받지 않았어요 / 아직 결제 수단을 연결하지 않았어요. 지금은 돈을 받지 않고 열어 드려요. | smoke.mjs:192 "아직 결제 수단이 연결되지 않았습니다" 로 화면 방식을 판별함 |
| A17 | P2 | `apps/web/i18n/result-reaction.json` ko `yes`/`no`/`saved` | 맞다 / 아니다 / 저장됨 | 맞아요 / 아니에요 / 저장했어요 (질문이 "맞나요?"라 해라체 답이 튐) | reactions `messages.test.ts`, 인수 `result-expectation-gap/support/copy.ts:34-36`, `page-creator-only.test.ts`, 명세 UX-result-expectation-gap-01~04, UX-e2-e3-54-23-01·02 |
| A18 | P2 | ui:363, 369 `og.resultFooter`, `og.matchFooter` | ...함께 봤습니다 / 네 가지 전통으로 함께 본 궁합 | 공유 이미지 문구. 해요체로 맞추거나 체계 나열을 빼고 "생년월일로 본 운세" 정도로(C 유형과 겹침) | 공유 이미지 테스트 확인 필요 |
| A19 | P3 | ui:317 `legalPage.businessPending` | ...마치지 않았습니다... | 법 검토자 몫. 말투만 표시 | — |
| A20 | P3 | fc:168-224 결제 안내 본문 | 합니다체(청약철회·제공 방법) | 법적 고지라 합니다체 유지 가능. 단 같은 카드의 `intro`·`buyButton` 은 해요체라 한 덩어리 안에서 섞임. 0절 결정에 따름 | 인수 `epic-20261102/support/copy.ts:68-79` 문장 동등 비교 |
| A21 | P3 | ui:6, 21 `meta.siteDescription`, `home.metaDescription` | ...보여 줍니다. ...알려 드립니다. / ...함께 봅니다. ...확인하세요. | 검색 결과 문구. 해요체 한 벌로 통일 확인 필요(SEO 에픽 기준 있음) | `server/seo/page-seo.ts` 가 홈 설명을 따로 만듦, seo-geo-aeo 인수 시험 확인 필요 |
| A22 | P3 | ui:385 `errors.notOwnerPick` 과 ui:381 `errors.notOwner` | 같은 상황을 해요체/합니다체로 다르게 씀 | 둘 다 해요체 | 없음 |

#### B. AI 투 (결과 본문 표본 포함)

| # | P | 파일:줄 | 지금 | 문제 | 제안 | 고정 |
|---|---|---|---|---|---|---|
| B1 | P2 | nr/domains.json:46, 77, 120 (B.negative, C.negative, E.positive 제목줄) | 돈이 천천히 모이지만 한번 들어오면 잘 안 나가요. / 마음을 천천히 열지만 한번 열면 잘 안 닫아요. / 늦게 풀리지만 한번 풀리면 오래가요. | 같은 "~지만 한번 ~하면" 틀이 영역 세 곳에서 되풀이. 앞을 깎고 뒤에서 달래는 구조라 찍어낸 티가 남 | 남들 쓸 때 안 쓰는 사람이에요. / 사귀자는 말이 나오기까지 몇 달이 걸려요. / 서른 즈음엔 친구들보다 늦은 것 같아 조급해져요. (장면부터) | `server/results/__fixtures__/selection-base.json` 골든(문장 본문 포함), `narrate.test.ts` |
| B2 | P2 | nr/domains.json:31 (B.positive 제목줄) | 돈은 묶어 두기보다 굴려야 커져요. | 돈을 주어로 세운 추상 문장이고 투자 권유로 읽힐 수 있음 | 버는 달과 못 버는 달이 크게 갈리는 편이에요. | 골든 |
| B3 | P2 | nr/domains.json:42 (B.negative 짚을 점) | 남들 다 벌었다는 소문을 듣고 들어가면 대개 꼭대기에서 사요. | 투자 조언으로 읽힐 여지(AGENTS.md 금지). 확인 필요 | 남들 다 한다는 재테크는 늘 한발 늦게 들어가요. | 골든 |
| B4 | P2 | nr/domains.json:111 (E.negative 제목줄) | 일찍부터 기회가 찾아와요. | 기회를 주어로 세운 누구에게나 맞는 말 | 이십 대에 이미 할 일이 정해지는 편이에요. | 골든 |
| B5 | P2 | nr/domains.json:89 (D.positive 제목줄) | 하는 일을 넓힐수록 잘 풀리는 사람이에요. | "잘 풀리는" 이 무엇인지 안 보임 | 새 일을 맡은 첫 달에 제일 잘하는 사람이에요. (copy 의 장면을 제목으로) | 골든 |
| B6 | P2 | nr/domains.json:125 (E.positive 짚을 점) | 쌓아 둔 게 한꺼번에 결과로 나오는 때가 와요. | 누구에게나 맞는 예언 | 몇 년 해 온 일이 한 해에 몰아서 인정받는 일이 생겨요. | 골든 |
| B7 | P2 | nr/fortune.json:37-38 (정재 life·decade) | 성실한 사람이 인정받는 때예요. 꾸준히 해 온 것들이 조용히 쌓여 가요. / 화려하진 않아도 이때 다져 둔 게 오래 가요. | 범용 칭찬 + "~않아도" 달래기 | 출퇴근 시간이 일정한 날이 이어져요. 이때 모은 돈이 나중에 목돈이 돼요. | 골든, `year-fortune-texts.test.ts` 확인 필요 |
| B8 | P2 | nr/fortune.json:61-63 (편관 life·decade·year) | 버티면서 단단해지는 때예요. / 이 시기를 버티고 나면 웬만한 일에는 흔들리지 않아요. / 이번 해를 버틴 게 나중에 자신감이 돼요. | 세 문장 모두 "버티면 단단해진다" 위로로 끝남 | 맡은 일이 남보다 많아 주말에도 일 생각을 해요. / 할 일은 늘고 기댈 사람은 줄어요. 혼자 처리한 일 목록을 적어 두면 다음 이직 때 쓸모가 있어요. | 골든 |
| B9 | P2 | nr/fortune.json:86-87 (plain life = decade) | 눈에 띄는 일 없이 하던 대로 지나가요. (두 칸 같은 문장) | 같은 화면에 같은 문장이 나올 수 있음(규약 "같은 장면 되풀이 금지") | decade 를 "이직이나 이사 같은 큰 변화 없이 10년이 지나가요." 로 가름 | 골든 |
| B10 | P2 | nr/match.json:138-139 `summaryNoStrength`, `summaryHigh` | ...그다음부터는 둘 사이가 쉽게 흔들리지 않아요. / ...그것만 미리 얘기해 두면 오래 가요. | 끝을 달래는 말로 닫음 | ...정해 두면 같은 일로 두 번 싸우지 않아요. / ...그것만 미리 얘기해 두면 돼요. | `narrate.test.ts` 총평 테스트, smoke "사이예요." |
| B11 | P2 | nr/axes.json:5 (A1.positive 제목줄) | 있으면 티가 나고 없으면 더 티가 나는 사람이에요. | 듣기 좋은 범용 칭찬. 확인 필요(취향 차) | 모임에 빠지면 "오늘 누구 안 왔지?" 소리가 나오는 사람이에요. | 골든 |
| B12 | P1 | ui:137 `result.cautionsIntro` | 상황에 따라 정반대로 나오는 면이에요. 어떤 날은 이쪽이 나오고 어떤 날은 저쪽이 나와요. | "이쪽·저쪽" 지시어가 무엇인지 안 보임 | 같은 사람인데 상황마다 반대로 움직이는 모습이에요. | 없음 |

#### C. 서비스 자기 설명

| # | P | 파일:줄 | 지금 | 제안 | 고정 |
|---|---|---|---|---|---|
| C1 | P1 | home:16 `introTitle` (h1) | 생년월일 하나로 네 가지 운세를 겹쳐 봐요 | 생년월일로 보는 내 성격, 연애, 돈 이야기 (방법 대신 얻는 것) | 인수 `epic-20261102/support/copy.ts:19`, 명세 UX-epic-20261102-01 「보이는 문구」, planning `epics/epic-20261102/context/TASK-1.md` |
| C2 | P1 | home:20 `cards.personal.desc` | 네 가지 풀이를 겹쳐 내 운세를 봐요 | 성격부터 연애·일·돈까지 무료로 봐요 | 같은 copy.ts:24, 명세 01 |
| C3 | P1 | ui:38-42 `home.whyTitle`, `why` | 왜 네 가지로 보나요 / 운세 사이트는 대개 한 가지 방식만 써요. 그런데... (두 문단 6문장) | 섹션 삭제. FAQ 첫 문답(`faq.json:3-4`)이 같은 말을 거의 그대로 함. 남긴다면 한 문장: "사주가 못 보는 건 별자리로, 별자리가 못 보는 건 사주로 채워요." | 없음(smoke 안 봄) |
| C4 | P1 | ui:43-44 `systemsTitle`, `systemsIntro` | 어떤 체계를 쓰나요 / 계산 방법이 정해져 있어서 근거를 보여 줄 수 있는 것만 골랐어요. | 무엇으로 보나요 / (intro 삭제 또는) 네 가지 모두 생년월일로 계산해요. | smoke "네 체계를 소개한다"는 체계 이름만 봄 |
| C5 | P1 | ui:47-50 `home.match` | 두 문단 7문장(가격·결제·방법론 설명) | 링크를 보내면 상대는 생년월일만 넣으면 돼요. 둘이 어디서 잘 맞고 어디서 부딪히는지 1,000원에 볼 수 있어요. 한 사람만 결제해도 둘 다 봐요. | 없음 |
| C6 | P1 | ui:139 `result.howBody` | ...따로 계산해서 겹쳐 봤어요. 한 가지로만 볼 때보다 한쪽으로 치우친 풀이가 줄어요. | 네 가지를 따로 계산해서 견줘 봤어요. (뒤 문장은 자랑이라 삭제) | 없음 |
| C7 | P3 | ui:6 `meta.siteDescription` | ...함께 계산해 나란히 보여 줍니다. 방식마다 풀이가 다르면 다르다고 알려 드립니다. | 생년월일로 성격, 연애, 일, 돈을 무료로 봐요. 사주·점성술·수비학을 함께 계산해요. (비교 강조 빼기) | SEO 인수 확인 필요 |
| C8 | P3 | ui:354 `typePage.note` | 여기 적힌 건 {name} 유형의 큰 틀이에요. 생년월일을 넣으면... 인생의 흐름과 행운의 색도 함께 볼 수 있어요. | 같은 {name}이라도 생년월일마다 연애·돈 풀이가 달라져요. 내 생년월일로 확인해 보세요. | 없음 |

#### D. 내부 용어 노출

| # | P | 파일:줄 | 지금 | 제안 | 고정 |
|---|---|---|---|---|---|
| D1 | P1 | ui:43 `home.systemsTitle` | 어떤 **체계**를 쓰나요 | 무엇으로 보나요 | 없음 |
| D2 | P1 | ui:58 `birth.lead` | 네 가지 전통 **체계**로 | A1 과 같이 해결 | 없음 |
| D3 | P1 | ui:61 `birth.hints[1]` | 사주의 **시주**와 서양 점성술의 **상승궁** | 태어난 시간까지 넣으면 풀이가 더 자세해져요. (시주·상승궁은 FAQ 와 접힘으로) | 없음 |
| D4 | P1 | home:20, ui:26 | 네 가지 풀이를 **겹쳐** | C2 와 같이 | 위 C2 |
| D5 | P3 | fc:19, 130, 218; grp:96, 151 | **축별** 점수 / **축별** 풀이 | 일하는 방식 점수 / 일하는 방식 풀이 | `fortune-calendar/__tests__/{group-deep-area,group-messages,group-ux-keys,kept-deep-panel,messages}`, 인수 `fortune-calendar/{group-deep-leak-guard,group-deep-year-axes,group-pre-open-refund,kept-unopened-deleted}.test.ts`·`support/b21-kept.ts`, 명세 UX-fortune-calendar-06~09 |
| D6 | P3 | fc:204 `year-deep.description` | 이 결과의 그해 **세운**과 **개인년**으로 풀어 쓴 한 해의 상세가 담깁니다. | 그해 운세를 달마다 풀어 쓴 자세한 풀이가 담겨요. | 명세 UX-fortune-calendar-03·04 확인 필요 |
| D7 | P3 | ui:226, 202 `invite.eyebrow`, `match.eyebrow` | **교차** 궁합 | 궁합 (또는 빼기) | 없음 |
| D8 | P3 | `apps/web/i18n/ko/systems.json:39,73,107,140` `usage` | 열아홉 가지 판단 항목에 모두 참여해요 / 열일곱 가지에 참여해요 | 성격, 연애, 일, 돈, 시기 풀이에 모두 쓰여요. (내부 개수 빼기) | 없음 |
| D9 | P3 | ui:171 `fortune.thaiZodiac` | 태국식으로 본 띠 · **불기** {year}년 | 태국식으로 본 띠 (불기 연도는 접힘으로) 확인 필요 | 없음 |

참고: `ui.verdict.*`(갈림·다수·일치·유보·"체계마다 말이 달라요")는 `components/NarrativeCard.tsx` 만 쓰고, 그 부모 `DomainSection` 은 지금 결과 페이지 렌더 경로에서 import 하는 곳을 찾지 못했다(확인 필요). 쓰지 않는 문구라면 지금 손댈 필요 없음.

#### E. 딱딱한 한자어·번역투

| # | P | 파일:줄 | 지금 | 제안 | 고정 |
|---|---|---|---|---|---|
| E1 | P1 | `apps/web/i18n/result-layout.json` ko `birthTimeNotice` | **출생 시각**을 넣지 않아 시간에 따라 달라지는 풀이는 빼고 봤어요. | 태어난 시간을 넣지 않아서 시간이 있어야 나오는 풀이는 뺐어요. (입력 화면은 "태어난 시간") | result-layout `messages.test.ts`, 인수 `result-expectation-gap/support/copy.ts:22`, smoke.mjs, 명세 UX-result-expectation-gap-01·keys.md |
| E2 | P1 | ui:133 `result.title` | 생년월일로 본 **나의** 운세 | 내 운세 | 명세 확인 필요 |
| E3 | P1 | ui:140 `result.placeLabel` | 출생지 | 태어난 곳 (입력 화면과 같은 말) | 없음 |
| E4 | P2 | fc:86, 107, 128 등 | 이번 주 **상세** / 올해 **상세** / 내 기준 그룹 **상세** | 이번 주 자세한 풀이 / 올해 자세한 풀이 / 동료별 자세한 풀이 | fortune-calendar 단위·인수 시험 20여 개(3절), 명세 UX-fortune-calendar-01~04·07~09 |
| E5 | P3 | fc:123 `pastHeading` | 지난해 **올해** 상세 | 지난해 풀이 | 같음 |
| E6 | P3 | fc:45, 107 | {year}년 **올해** 운세 / {year}년 올해 상세 | {year}년 운세 / {year}년 자세한 풀이 | 같음 |
| E7 | P3 | grp:141-142, 148 | 나: 동료 3 / **내 기준** 동료 궁합 / 내 기준 그룹 상세 | 나 (동료 3) / 나와 동료들 궁합 / 동료별 자세한 풀이 | grp 단위 시험, 명세 UX-fortune-calendar-07 |
| E8 | P2 | `apps/web/i18n/result-reaction.json` ko `processing`, `errorServer` | **처리**하는 중… / **처리**하지 못했어요. | 저장하는 중… / 저장하지 못했어요. 다시 눌러 주세요. (design-korean "처리 대신 구체 동사") | A17 과 같은 시험 |
| E9 | P2 | ui:236 `match.heroEyebrow` | 두 사람의 **결** | 두 사람 성향 (추상어) | smoke.mjs 가 "두 사람의 결"로 연 뒤 화면을 기다림(4곳) |
| E10 | P2 | ui:247 `match.tryThis` | 이렇게 **해보세요** | 이렇게 해 보세요 (띄어쓰기, 다른 곳은 "써 보세요") | 없음 |

#### F. 너무 긴 문장·문단

| # | P | 파일:줄 | 지금 | 제안 |
|---|---|---|---|---|
| F1 | P1 | ui:64 `birth.privacyNote` | 4문장 한 덩어리(쓰는 곳·보관·공유 주의·남의 정보) | 두 줄로 나눔: "넣은 정보는 결과를 보여 주는 데만 써요. 3년 뒤 지워요." / "결과에는 태어난 해와 요일이 보여요. 링크는 보여 줄 사람에게만 보내 주세요." (내용 확정은 법 검토자) |
| F2 | P1 | ui:40 `home.why[0]` | 4문장, 체계 넷 설명 | C3 대로 삭제 |
| F3 | P2 | ui:206 `invite.lead` | 생년월일만 넣으면 궁합이 나와요. 점수와 풀이는 1,000원이고 한 사람만 결제하면 둘 다 볼 수 있어요. 회원가입은 필요 없어요. | 생년월일만 넣으면 궁합이 나와요. 가입은 필요 없어요. (가격은 결제 칸에서 한 번만) |
| F4 | P2 | ui:197 `share.match.note` | 3문장(저장·재결제·공유 범위) | 이 링크를 저장해 두면 언제든 다시 열 수 있어요. 생년월일을 다시 넣으면 새 궁합이라 다시 결제해야 해요. (공유 범위는 버튼 옆으로) |
| F5 | P3 | `apps/web/i18n/ko/faq.json:16` 성별 문답 | 대운·순행·역행까지 6문장 | 10년마다 바뀌는 운(대운)은 남녀가 세는 방향이 반대예요. 그래서 성별을 알아야 계산할 수 있어요. 고르지 않으면 그 부분만 빼고 봐요. |
| F6 | P3 | grp:33, 80, 96 | 그룹 소개·기기 안내·들어오면 보이는 것(96은 한 문장에 절 셋) | 96: "들어오면 동료들도 나와의 점수와 올해 한 줄을 봐요. 자세한 풀이를 산 동료는 일하는 방식 풀이까지 봐요." |

#### G. 같은 것을 다른 이름으로 부름

| # | P | 대상 | 지금 쓰는 이름들(위치) | 제안 | 고정 |
|---|---|---|---|---|---|
| G1 | P1 | 시작 버튼 | 무료로 내 운세 보기(ui:36) / 내 운세 무료로 보기(ui:52) / 내 운세 보기(ui:11, 66, 408) / 네 가지로 내 운세 보기(ui:333) / 네 가지로 한 번에 보기(ui:347) / 내 유형 확인하기(ui:355) | 모두 "무료로 내 운세 보기", 폼 제출만 "내 운세 보기" | smoke "시작 링크가 있다" 확인 필요 |
| G2 | P1 | 성격 영역 제목 | 타고난 성격(ui:29, nr/domains.json:5) / 성격 설명(result-layout.json personalityTitle) / 성향(nr/names.json domains.A) | "타고난 성격" 하나 | result-layout `messages.test.ts`, `ResultBody.test.tsx`, `server/result-view/__tests__/assemble.test.ts`, 인수 `result-expectation-gap/{env,page-content,page-order,reaction-api}.test.ts`·`support/copy.ts:20`, smoke.mjs:385, 명세 UX-result-expectation-gap-01~03·keys.md, UX-e2-e3-54-23-01 |
| G3 | P1 | "흐름" 남발 | 인생의 흐름(ui:158) / 10년 단위의 흐름(ui:160) / 올해의 흐름(ui:135) / 운의 흐름(nr/domains.json E title) / 올해의 운세(result-layout fortuneSummaryTitle) / 올해의 큰 흐름·달마다 흐름(fc:17) | 결과 접힘 이름을 가름: "나이대별 풀이" / "10년마다 바뀌는 운" / "올해" / "잘 풀리는 시기" / 맨 위 요약 "올해 운세" | smoke.mjs:388,395("인생의 흐름", "10년 단위의 흐름"), 인수 result-expectation-gap `env.test.ts`·copy.ts:19, 골든(섹션 제목이 들어 있는지 확인 필요) |
| G4 | P1 | 결과 접힘 이름 꼴 | 명사(애정운·직업운) 와 문장(이건 조심하세요, 어떤 계산으로 나온 결과인가요, 나한테 맞는 색·방향·숫자) 섞임 | 명사로 통일: 타고난 성격 / 애정운 / 직업운 / 재물운 / ... / 때에 따라 달라지는 모습 / 행운의 색·방향·숫자 / 계산 근거 | 접힘 제목은 시험 고정 없음(위 G2·G3 제외), 명세 UX-result-expectation-gap-02 확인 필요 |
| G5 | P2 | 유료 리포트 이름 | 인생 흐름 상세 리포트(nr/products.json:21, sale.json) / 상세 리포트(10년 단위 흐름)(ui:77) / 10년 단위 흐름 상세(ui:285) / 상세 리포트(ui:283) | "10년 운 상세 리포트" 하나 (상품 id 는 그대로) | 상품명은 결제 내역·영수증에 찍힘. 법 검토자와 함께 확인 필요 |
| G6 | P2 | 궁합 입구 | 궁합 보러 가기(ui:144) / 궁합 보기(ui:215) / 궁합 시작해요(start-intent) / 궁합 열기(smoke 라벨) | 결과 버튼 "궁합 보기", 초대 제출 "궁합 보기" 유지 | `lib/__tests__/start-intent.test.ts`, smoke.mjs:84, 406 이 "궁합 보러 가기" 링크를 누름 |
| G7 | P2 | 사는 버튼 | 결제하기(sale.json, fc:173) / 이번 주 상세 구매하기 · 1,000원(fc:90) / 올해 상세 구매하기(fc:111) / 열어보기 | 결제창을 여는 버튼은 "1,000원 결제하기" 꼴로 통일 | 인수 `CHECKOUT_PAY_BUTTON`·fortune-calendar `week-buy-state` 등 |
| G8 | P2 | 생일/생년월일 | 생일(ui:145, 187, 220, 195) / 생년월일(나머지) | 생년월일. "생일"은 연도가 빠진 날짜로 읽힘 | 없음 |
| G9 | P3 | 그룹 기능 이름 | 그룹 운세(home:21, start-intent) / 직장 동료와 궁합 보기(grp:28) / 직장 그룹 궁합 초대(grp:78) / 우리 직장 그룹(grp:140) / "동료·친구와"(home:21) | 이름 하나("동료 궁합")와 대상 하나(동료)로. 홈 카드 "동료·친구" 와 그룹 화면 "직장" 이 어긋남 | 인수 `epic-20261102/support/copy.ts:25,45-47`, `home-cards.test.ts`, smoke:305, 명세 UX-epic-20261102-01~03, UX-fortune-calendar-05 |
| (참고) | P2 | 궁합 "정답 없는" 칸 | 좋고 나쁨을 따지지 않는 부분(ui:234) / 정답이 없는 것(ui:245) | 한 화면에 두 이름. "정답이 없는 부분" 으로 | 없음 |

#### H. 영문 대문자 라벨

| # | P | 파일:줄 | 지금 | 제안 | 고정 |
|---|---|---|---|---|---|
| H1 | P1 | `apps/web/app/[locale]/birth/page.tsx:40` | STEP 1 | 빼기. 2단계가 없어 "1"이 뜻이 없음. 남긴다면 "1/2" 대신 페이지 제목만 | 없음 |
| H2 | P1 | `apps/web/app/[locale]/page.tsx:91` | CROSSFATE | "교차운세" 로고 글자로 바꾸거나 빼기(한국어 판 브랜드는 교차운세) | 없음 |
| H3 | P1 | `apps/web/app/[locale]/result/[id]/page.tsx:423` | CROSSFATE | 같음 | `components/result-layout/__tests__/result-page-element.test.ts` 가 CROSSFATE 를 씀 |
| H4 | P3 | `system/[slug]/page.tsx:64`, `compare/[slug]/page.tsx:65`, `type/[slug]/page.tsx:112`, `legal/[slug]/page.tsx:135` | CROSSFATE(홈 링크) | 같음. 로캘별로 `ui.meta.brand` 를 쓰면 한 번에 해결 | 없음 |

### 3. 같이 고쳐야 할 테스트·명세 목록 (원문)

인수 시험(골든 TC, 하네스가 판정에 씀. 문장 동등 비교라 바꾸면 반드시 같이 고치고 TC 재서명 필요):
- `integration_test/acceptance/epic-20261102/support/copy.ts` — 홈 소개·카드 셋·시작 표시·쿠키 배너·결제 안내 본문. 이 파일을 쓰는 `home-cards.test.ts` 등.
- `integration_test/acceptance/result-expectation-gap/support/copy.ts` — 올해의 운세, 성격 설명, 출생 시각 안내, 반응 버튼(맞다·아니다·저장됨·처리하는 중). 쓰는 곳: `env.test.ts`, `page-content.test.ts`, `page-order.test.ts`, `reaction-api.test.ts`, `page-creator-only.test.ts`.
- `integration_test/acceptance/fortune-calendar/*` — "이번 주 상세" 20여 파일, "축별 점수" 4파일과 `support/b08-week-deep.ts`·`b11-deep-reading.ts`·`b21-kept.ts`.

단위 시험:
- `apps/web/components/result-layout/__tests__/{messages.test.ts,ResultBody.test.tsx,result-page-element.test.ts}`
- `apps/web/server/result-view/__tests__/assemble.test.ts`
- `apps/web/components/reactions/__tests__/messages.test.ts`
- `apps/web/components/fortune-calendar/__tests__/{messages,group-messages,group-deep-area,group-ux-keys,kept-deep-panel}.test.ts(x)`
- `apps/web/lib/__tests__/start-intent.test.ts` ("궁합 보러 가기")
- `packages/narrate/src/__tests__/narrate.test.ts` (금지어·총평), `apps/web/server/results/__tests__/korean-style.test.ts` (문체 규칙 표)

골든:
- `apps/web/server/results/__fixtures__/selection-base.json` (1.3MB, 결과 문장 본문 포함). `nr/domains.json`·`fortune.json`·`axes.json` 문장을 바꾸면 `scripts/ops/dump-selection.ts` 로 다시 떠야 함. 재생성 허용 절차는 확인 필요(`baseCommit` 고정).

연기 시험 `scripts/smoke.mjs`: 개인 운세·그룹 운세·궁합(305), 연인 궁합도 봅니다(309), 성격 설명(385), 인생의 흐름(388), 10년 단위의 흐름(395), 궁합 보러 가기(84·406), 두 사람의 결(4곳), 아직 결제 수단이 연결되지 않았습니다(192), 결제하기, 결과를 불러오고 있어요, 생년월일을 숫자 여덟 자리로, 만 14세 미만은 이용할 수 없습니다.

### S4a 결정: 승인된 화면 명세와 검토 제안이 다를 때

검토 표의 「제안」 칸은 고칠 방향이고, 승인된 화면 명세(UX-epic-20261104-01~09 3절)가 정한 글이 있으면 화면 명세가 이긴다. 그래서 G6 의 결과 버튼은 「궁합 보러 가기」(UX-03), 초대 제출은 「궁합 보기」(UX-06), G7 결제 버튼은 「결제하기」(UX-04), G5 결제 화면 상품 이름은 「인생 흐름 상세 리포트」(UX-04), 생년월일 제출은 「내 운세 보기」(UX-02)를 그대로 둔다. 그 밖의 제안은 뜻을 지키며 이 task 가 문장을 정한다. 법 검토자 몫이라고 적힌 행(A3·A19·F1)은 사실·조건을 바꾸지 않고 끝맺음만 해요체로 고친다. 이 결정은 INDEX N절 상류 확인 요청 4 로 올린다.

## 4. 테스트 계획 TC 원문 (이 task 가 tested-by 로 받는 셋)

### TC-epic-20261104-032 재물 풀이 문장에 자산 매매·투자 권유가 없다
verifies: AC-epic-20261104-030; oracle: integration

- 전제: `listMoneySentences()`, `INVESTMENT_ASSET_TERMS`. 권유 표현 목록 `ADVICE_TERMS`(이 계획이 정한다): 「사세요」·「사 두세요」·「사두세요」·「사 두면」·「사두면」·「사라」·「팔아」·「파세요」·「팔아라」·「매수」·「매도」·「투자하세요」·「투자해」·「투자하면 좋」·「투자를 하」·「넣어 두세요」·「넣으세요」·「묻어 두」·「갈아타」·「담으세요」·「손절」·「익절」·「몰빵」·「올인」.
- 동작: 견본 판정을 먼저 본다: `findInvestmentAdvice('올해는 주식을 사 두세요.', INVESTMENT_ASSET_TERMS, ADVICE_TERMS)` 와 `('코인을 지금 매수하면 좋아요.', …)` 는 true, `('재물이 들어오는 흐름이에요.', …)` 와 `('부동산 계약은 서두르지 않아도 돼요.', …)` 는 false. 그다음 목록 문장마다 부른다.
- 관측 결과: 견본 판정이 위와 같다. 목록에 결과 재물 구획 문장과 유료 리포트 재물 문장이 각각 1개 이상 있다. true 인 문장이 0개다(있으면 출처·키·문장을 싣는다).

### TC-epic-20261104-033 결과 문장 골든을 새 판으로 다시 뽑아도 문장 밖 칸 차이가 없다
verifies: AC-epic-20261104-031; oracle: golden; baseline: green

- 전제: 골든 `selection-base.before.json` 과 이 에픽 판 `selection-base.json`(ADR-0019 `dump-selection` 으로 다시 뽑아 커밋한 것).
- 동작: `diffSelectionSnapshots(before, after)` 를 부른다. 견본으로 같은 객체 둘에서 `text` 하나만 바꾼 쌍과 유형 키 하나만 바꾼 쌍을 먼저 넣어 본다. 궁합 판정을 보는 기존 시험(ADR-0019·궁합 판정 단위 시험)을 기대값을 바꾸지 않은 채 돌린다.
- 관측 결과: 견본에서 앞 쌍은 `field: 'text'` 1건, 뒤 쌍은 `field: 'other'` 1건이다. 실제 두 골든의 차이에서 `field: 'other'` 가 0건이다(있으면 `path` 를 싣는다). 두 골든의 결과 수가 같다. 궁합 판정 시험이 통과한다.

### TC-epic-20261104-035 문체 기준 문서 7절에 「섞어 쓴다」 줄이 없고 해요체·합니다체 규칙 줄이 있다
verifies: AC-epic-20261104-033; oracle: integration

- 전제: Source 저장소 루트의 `docs/conventions.md`.
- 동작: 파일을 읽어 `## 7` 로 시작하는 제목부터 다음 `## ` 제목 앞까지를 7절로 자른다.
- 관측 결과: 7절이 있고 비지 않았다. 7절에 「섞어 쓴다」 가 0번이다. 7절에 「화면」·「해요체」 를 함께 담은 줄과 「약관」·「합니다체」 를 함께 담은 줄이 있다(한 줄이어도 된다).

## 5. 테스트 계획 N절 5·6 (원문)

5. 해요체 검사의 허용 목록(TC-epic-20261104-030): AC-epic-20261104-028 은 위반 0건을 요구하므로 허용 목록을 법 고지 옛 판 메시지로만 묶었다. 옛 판은 `liveAt` 앞 화면과 동의 기록 읽기·뜻 대조에 쓰이고 새 판 시행 뒤 화면에 나오지 않는다. 그 밖에 허용할 글이 생기면 이 절 승인 목록에 출처·키·이유를 적어 S3 승인을 다시 받는다. 지금 승인 목록은 비어 있다.
6. 재물 풀이 검사의 권유 표현 목록(TC-epic-20261104-032 `ADVICE_TERMS`)은 PRD N절이 이 계획에 맡긴 것이다. 「사·팔·투자·매수·매도」 의 권유형과 투자 은어를 담았다. 「재물」·「돈」·「저축」 은 권유 대상 자산이 아니라 넣지 않았다. 자산 이름은 ADR-0029 `INVESTMENT_ASSET_TERMS` 다섯 그대로다.
