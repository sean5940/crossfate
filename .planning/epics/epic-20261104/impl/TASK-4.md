<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-13
last-reviewed: 2026-11-13
status: draft
epic-key: epic-20261104
task-id: TASK-4
input-docs:
  - .planning/epics/epic-20261104/brief.md
  - .planning/epics/epic-20261104/tasks/TASK-4.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-4 기존 문구 사전·결과 문장 사전의 한국어 화면 문장을 해요체·83건 판으로 고치고 재물 문장의 매매 권유를 걷으며 결과 골든을 다시 뽑고 문체 기준 문서와 해요체·재물 검사 도구를 둔다

## 판정 요약

- 만드는 것: 해요체 검사·재물 권유 검사·골든 차이 견줌의 몸체를 채우고 그 도구가 뽑는 위반을 따라 ko 문구 파일·메시지 상수·narrate 결과 문장 사전을 값만 해요체·83건 판으로 고친다(키·순서·항목 수 불변). 이어서 결과 골든 재생성·`docs/conventions.md` 7절 줄 교체·`STYLE_RULES_KO` 출처 sha 맞춤·네 해설 페이지의 `CROSSFATE` 홈 링크를 `ui.meta.brand` 로 바꾼다. 16 batch.
- 지금 판정할 것(무인이라 아래 기본값으로 간다. 모두 task V·brief·청사진과 어긋나지 않는다고 읽었다):
  1. 결과 구획 이름은 승인된 화면 명세 UX-03 낱말이 이긴다(S4a 결정 절). G2 는 검토 제안 「타고난 성격」 대신 「성격 설명」 으로 통일하고 G3·G4 는 명세의 「인생 흐름」·「10년 단위 흐름」·「조심할 때」·「행운의 색·방향·숫자」 를 쓴다(원문: `context/TASK-4.md` 3절 G2~G4 · brief 5.3).
  2. E1(출생 시각 안내)은 83건을 따른다. brief 5.3 default 줄의 「UXDR-0015 그대로」 는 운세 요약 칸 이야기이고 「보이는 문구」 마지막 줄이 「그 밖의 결과 문장은 해요체·83건 판」 이라 정했다고 읽었다.
  3. 해요체 목록을 ADR 문장(`listKoreanResultSentences`)보다 넓혀 접힘 안 축 설명(`axes.<id>.about` 19줄)과 `profile.systemLine` 1줄도 넣고 해요체로 고친다. 화면에 나오는 합니다체라 AC-028 의 0건에 걸린다. `docs/conventions.md` 의 「축 설명은 ~봅니다로 끝나도 된다」 문장도 7절 개정에서 고친다.
  4. (2026-11-13 메인 결정으로 바뀜) `open-step-checkout.json` 의 ko 값은 목록에서 빼지 않는다. `listKoreanScreenSentences()` 가 모으고 합쇼체로 걸리는 법 고지 옛 판 칸(`openStepCheckout` 네 칸)을 `OPEN_STEP_CHECKOUT_MESSAGES_KO` 네 칸과 함께 `HAEYO_ALLOWLIST` 에 출처·키·이유로 적는다. 영수증 옛 제공 방법(`openStepContract.deliveryMethod`)은 글이 옛 판 결제 고지 글과 달라 TC-030 의 허용 목록 시험(「옛 판 글이거나 승인 목록 항목」)을 지나지 못한다. 그래서 허용 목록에 넣지 않고 위반 2줄로 남긴다. 영수증이 새 상수 `RECEIPT_DELIVERY_METHOD_KO` 로 옮겨 가는 일은 결제 task 몫이다.
  5. F1·A3(개인정보 안내)은 사실을 두고 끝맺음만 고친다. F1 `before` 는 이미 해요체인 마지막 문장이라 어순만 바꾼다. 법 검토자 확인 항목으로 PR 본문에 적는다.
  - UI 명세 표: 있음. 문구 값은 brief 5.1~5.3 「보이는 문구」와 N.2 의 83행 표다. 화면 배치와 구조는 건드리지 않는다.
- 남은 위험: 글자 단언 비인수 시험이 많다(fortune-calendar 시험 일곱 파일 등). 앞 에픽 인수 시험의 글자 단언은 CIC-0002 에서만 red 가 될 수 있다. 골든(1.3MB)을 두 번 다시 뽑아 diff 가 크다. 평 node 도구의 모듈 해석은 실행해 봐야 안다(5절). `verify_gate_mapping.py` 는 task V 줄 형식 밖이라 `skipped` 였고 V1~V5 매핑은 손으로 확인했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1: 입력은 `tasks/TASK-4.md`·`context/TASK-4.md`·`context/TASK-0a.md`·brief 「UX 요지」 뿐이다. 진입 웨이브(TASK-0m)가 머지된 `origin/epic/epic-20261104` 위에서 일한다.
- A2: 문구는 **값만** 바꾼다. JSON 키·narrate 사전 항목 수·순서는 불변이다(예외: `home.why`·`home.match` 배열 2→1, `string[]` 타입이라 타입 검사는 그대로). 그래야 골든의 구획별 문장 수(`selection-golden.test.ts`)와 `sources` 가 그대로라 TC-033 이 green 이다.
- A3: 영어 값은 뜻이 바뀐 곳이 없어 건드리지 않는다(UXDR-0013). 영어 골든 칸도 그대로여야 한다.
- A4: `apps/web/test-support/copy-review-83.json` 은 TASK-0a 가 옮긴 값이라 고치지 않는다. 화면 렌더 대조(`screenTextForTest`)는 TASK-6 몫이다. 이 task 는 값을 고친 뒤 `before` 글자가 해당 소스 파일에 남았는지 파일별 Grep 으로만 본다.
- A5: 이 에픽 새 키(`epic-20261104-*.json`)·법 고지 새 판(`CHECKOUT_LEGAL_MESSAGES_HAEYO_KO`)·`RECEIPT_*` 는 TASK-1·2·5 몫이라 목록에는 들어가되 이 task 의 0건 단언에서는 빠진다(N.3).
- A6: 같은 `ui.json` 을 다른 task 도 고칠 수 있다. batch 하나에 구획 하나만 건드리고 batch 시작마다 `origin/epic/epic-20261104` 를 받는다.
- A7: 새 화면·뷰를 띄우지 않는다(문구와 링크 글자뿐). 컨테이너 대안 검토는 해당 없다.

## 2. 영향 파일

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/lib/copy/haeyo.ts` | 수정 | 스텁 몸체 채움: `listKoreanScreenSentences`·`LEGAL_BODY_SOURCES`·`findFormalEndings`·`HAEYO_ALLOWLIST` | read |
| `apps/web/lib/copy/investment-advice.ts` | 수정 | `findInvestmentAdvice`·`listMoneySentences` 몸체 | read |
| `apps/web/scripts/qa/haeyo-check.ts` | 수정 | 위반 `source:key matched` 한 줄씩 · 있으면 종료 1 | read |
| `apps/web/server/results/selection-snapshot.ts` | 수정 | `diffSelectionSnapshots` 몸체 | read |
| `apps/web/scripts/ops/dump-selection.ts` | 조건부 수정 | 평 node 모듈 해석이 막히면 `alias-hook.mjs` 등록 한 줄(5절) | read |
| `apps/web/lib/copy/__tests__/haeyo.test.ts` | 신규 | `findFormalEndings` 견본·목록·허용 목록 | read |
| `apps/web/lib/copy/__tests__/investment-advice.test.ts` | 신규 | `findInvestmentAdvice` 견본·`listMoneySentences` 출처 | read |
| `apps/web/scripts/qa/__tests__/haeyo-check.test.ts` | 신규 | 출력 줄·종료 코드 | read |
| `apps/web/server/results/__tests__/selection-diff.test.ts` | 신규 | text·other 갈림 견본 | read |
| `apps/web/lib/copy/__tests__/haeyo-violations.test.ts` | 신규 | 이 task 몫 출처의 위반 0 · 문구 파일 누락 가드 | read |
| `apps/web/lib/copy/__tests__/brand-link.test.ts` | 신규 | 네 페이지가 `CROSSFATE` 글자 대신 `ui.meta.brand` 를 쓰는지 소스로 본다 | read |
| `apps/web/i18n/ko/ui.json` | 수정 | 홈·바닥글·입력·오류·404·결과·궁합·초대·결제·영수증·공유·해설 페이지 ko 값 | qmd, read |
| `apps/web/i18n/ko/faq.json` | 수정 | F5 성별 문답 · G8 생일 낱말 | read |
| `apps/web/i18n/ko/systems.json` | 수정 | D8 `usage` 네 줄 | read |
| `apps/web/i18n/ko/compares.json` | 조건부 수정 | 도구 출력에 위반이 나올 때만 | read |
| `apps/web/i18n/result-layout.json` | 수정 | E1 `birthTimeNotice` | read |
| `apps/web/i18n/result-reaction.json` | 수정 | A17·E8 ko 값 | read |
| `apps/web/i18n/blocked.json` | 수정 | 차단 안내 ko 줄 합니다체 | read |
| `apps/web/components/home/messages.ts` | 수정 | C1·C2·G9 `HOME_MESSAGES_KO` | read |
| `apps/web/components/start-intent/messages.ts` | 수정 | G6 「궁합을 시작해요」 | qmd, read |
| `apps/web/components/fortune-calendar/messages.ts` | 수정 | A20·D5·D6·E4~E6·G7 | read |
| `apps/web/components/fortune-calendar/group-messages.ts` | 수정 | D5·E4·E7·F6·G7·G9 | read |
| `apps/web/app/[locale]/system/[slug]/page.tsx` | 수정 | H4a `CROSSFATE` → `ui.meta.brand` | read |
| `apps/web/app/[locale]/compare/[slug]/page.tsx` | 수정 | H4b 같음 | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 | H4c 같음 | read |
| `apps/web/app/[locale]/legal/[slug]/page.tsx` | 수정 | H4d 같음 | read |
| `packages/narrate/src/locales/ko/domains.json` | 수정 | B1~B6 영역 풀이 · G2 성격 영역 제목 | read |
| `packages/narrate/src/locales/ko/fortune.json` | 수정 | B7~B9 십신별 문장 | read |
| `packages/narrate/src/locales/ko/axes.json` | 수정 | B11 · 축 설명 19줄 해요체 | read |
| `packages/narrate/src/locales/ko/match.json` | 수정 | B10 총평 두 줄 | read |
| `packages/narrate/src/locales/ko/profile.json` | 수정 | `systemLine` 해요체 | read |
| `apps/web/server/results/__fixtures__/selection-base.json` | 재생성 | `dump-selection.ts` 로 다시 뽑기(batch 13·14) | read |
| `docs/conventions.md` | 수정 | 7절 「섞어 쓴다」 줄 교체 · 축 설명 문장 고침 | read |
| `apps/web/server/results/style-rules.ts` | 수정 | 머리 주석 기준 커밋 sha·행 번호 | read |
| `scripts/smoke.mjs` | 수정 | 바뀐 문장 기대값을 JSON 상수 import 로 | read |
| `apps/web/components/fortune-calendar/__tests__/messages.test.ts` · `group-messages.test.ts` · `group-deep-area.test.tsx` · `group-ux-keys.test.tsx` · `kept-deep-panel.test.tsx` · `period-checkout-screen.test.tsx` · `period-deep-area.test.tsx` | 조건부 수정 | 글자 단언 → N.4 규칙 | qmd |
| `apps/web/server/groups/__tests__/group-deep-content.test.ts` · `apps/web/server/fortune-calendar/copy-rules.test.ts` | 조건부 수정 | 같음(게이트가 지목하면) | qmd |
| `apps/web/components/result-layout/__tests__/messages.test.ts` · `ResultBody.test.tsx` · `apps/web/server/result-view/__tests__/assemble.test.ts` | 조건부 수정 | 글자 단언(`personalityTitle` 은 불변) | qmd |
| `apps/web/components/reactions/__tests__/messages.test.ts` · `reaction-item-trait-feedback.test.tsx` · `reaction-item-timing.test.tsx` | 조건부 수정 | A17·E8 버튼·상태 글 | qmd |
| `apps/web/lib/__tests__/start-intent.test.ts` · `copy.test.ts` · `genderPickCopy.test.ts` · `blocked.test.ts` · `faq.test.ts` | 조건부 수정 | 글자 단언 | qmd |
| `apps/web/server/results/__tests__/korean-style.test.ts` · `timing-style.test.ts` · `year-fortune-texts.test.ts` · `packages/narrate/src/__tests__/narrate.test.ts` | 조건부 수정 | 새 문장에서 걸리면 문장을 고친다(기대값은 안 낮춘다) | qmd |

**손대지 말 것**: `apps/web/app/[locale]/{result,match,birth,invite}/**`·홈 `[locale]/page.tsx`(H1~H3 은 다른 task) · `apps/web/i18n/epic-20261104-*.json` · `apps/web/i18n/open-step-checkout.json` · `apps/web/i18n/{open-step,result-timing,sale}.json`(해요체이거나 명세·상품 이름) · `components/open-step/{legal-editions,checkout-messages}.ts`·`lib/receipt.ts`(TASK-1) · 약관·처리방침·환불 본문 · `packages/narrate/src/locales/ko/{luckReport,matchReport,products,types,names,basis}.json`(도구 출력이 위반을 낼 때만) · `copy-review-83.json` · 인수 시험 경로 · `package.json` · 결과 계산·유형 키·궁합 판정.

## 3. Commit 로드맵

각 batch 는 한 커밋이고 끝마다 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 가 green 이어야 한다(중간 확인은 `--only <시험 파일>`). 문구 batch 는 해당 출처의 위반을 `haeyo-check.ts` 로 뽑아(N.3) 고친 뒤 그 출처 줄이 0 인지 본다. 깨진 글자 단언 시험은 N.4 규칙으로 같은 batch 에서 고친다. 83행 대응은 N.2 의 「배치」 열이 batch 번호다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 해요체 검사 도구 몸체 | `haeyo.ts` · `haeyo-check.ts` · 새 `haeyo.test.ts` · 새 `haeyo-check.test.ts` · (조건부) `dump-selection.ts` | 새 시험 두 파일(판정 순서·경계값 결함 종류를 새로 쓰므로 `findFormalEndings` 견본 단위 시험 필수). 끝에 `haeyo-check.ts` 를 돌려 출처별 전수 개수를 6절에 적는다 |
| 2 | 재물 권유 검사 몸체 | `investment-advice.ts` · 새 `investment-advice.test.ts` | `corepack pnpm test integration_test/acceptance/epic-20261104/task4-copy` 에서 TC-032 둘 · 새 단위 시험(견본 4개·출처 2종 이상·현재 사전 오탐 0) |
| 3 | 골든 차이 견줌 몸체 | `selection-snapshot.ts` · 새 `selection-diff.test.ts` | `corepack pnpm test test/acceptance/epic-20261104/task4-selection-golden` 3건 green · 새 시험(text 1건·other 1건·길이 차이·`baseCommit` 무시) |
| 4 | 홈·바닥글·FAQ 문구 | `ui.json`(`meta`·`footer`·`home`) · `faq.json` · `home/messages.ts` + 깨진 단언 시험 | 해당 출처 위반 0 · 배치 4 행의 `before` 가 소스에 없음 |
| 5 | 해설 페이지 문구 | `ui.json`(`systemPage`·`comparePage`·`typePage`) · `systems.json` · (조건부) `compares.json` | 위반 0 · 배치 5 행 |
| 6 | 해설 페이지 브랜드 링크 | `system/[slug]/page.tsx` · `compare/[slug]/page.tsx` · `type/[slug]/page.tsx` · `legal/[slug]/page.tsx` · 새 `brand-link.test.ts` | 시험이 네 파일에서 `CROSSFATE` 글자 0 · `ui.meta.brand` 사용을 본다 |
| 7 | 입력·오류·404 문구 | `ui.json`(`birth`·`birthForm`·`errors`·`notFound`·`deleted`·`genderPick`·`loading`) · `start-intent/messages.ts` + 깨진 단언 시험 | 위반 0 · 배치 7 행 |
| 8 | 결과 겉면·반응·차단 문구 | `ui.json`(`result`·`fortune`) · `result-layout.json` · `result-reaction.json` · `blocked.json` + 깨진 단언 시험 | 위반 0 · 배치 8 행 |
| 9 | 궁합·초대·결제·영수증·공유 문구 | `ui.json`(`invite`·`inviteLink`·`match`·`share`·`paywall`·`premium`·`purchase`·`og`·`legalPage`) + 깨진 단언 시험 | 위반 0 · 배치 9 행 |
| 10 | 그룹 운세: 이번 주·올해·결제 안내 | `fortune-calendar/messages.ts` + 같은 출처를 단언하는 시험(`messages.test.ts` · `period-*.test.tsx`) | 위반 0 · 배치 10 행 |
| 11 | 그룹 화면 문구 | `group-messages.ts` + `group-messages.test.ts` · `group-deep-area.test.tsx` · `group-ux-keys.test.tsx` · `kept-deep-panel.test.tsx` | 위반 0 · 배치 11 행 |
| 12 | 연기 테스트 문장 기대값 | `scripts/smoke.mjs` | `node --check scripts/smoke.mjs`. 바뀐 문장은 JSON import 값으로 비교한다(N.5) |
| 13 | 결과 문장 사전: 영역·운 문장 + 골든 | `domains.json` · `fortune.json` · `selection-base.json` + 깨진 시험 | `task4-selection-golden`(`other` 차이 0) · `selection-golden.test.ts` · `korean-style.test.ts` green · 재물 문장에 매매·투자 권유 0 |
| 14 | 결과 문장 사전: 축·궁합·프로필 + 골든 | `axes.json` · `match.json` · `profile.json` · `selection-base.json` + 깨진 시험 | 같음. 배치 14 행 · 축 설명 20줄 |
| 15 | 문체 기준 문서 7절 + 위반 0 시험 | `docs/conventions.md` · 새 `haeyo-violations.test.ts` | `rg -n "섞어 쓴다" docs/conventions.md` 0줄 · `task4-copy` 전부 green(TC-035 둘 포함) · 새 시험이 이 task 몫 출처의 위반 0 을 단언 |
| 16 | 문체 규칙 출처 sha 맞춤 | `style-rules.ts` | 머리 주석 sha 가 `git log -1 --format=%H -- docs/conventions.md` 값(batch 15 커밋). 전체 게이트 마지막 한 번 |

batch 15 와 16 을 나눈 까닭은 sha 가 커밋 뒤에야 알려지기 때문이다. 같은 PR 안이라 ADR-0030 7절은 지킨다(스쿼시 병합이면 sha 가 사라진다).

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 16 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` 래퍼 하나가 CIC-0001 순서로 돌아 종료 0. batch 1~15 끝에도 같은 래퍼를 돌린다 | `corepack pnpm install --frozen-lockfile --prefer-offline`, `corepack pnpm test --exclude '**/acceptance/**'`, `corepack pnpm typecheck`, `corepack pnpm --filter @crossfate/web lint`, `corepack pnpm build` 가 이 순서로 모두 종료 코드 0 이다(CIC-0001 명령. 골든 시험·문체 시험·바꾼 문장을 단언하던 비인수 시험이 이 PR 에서 green 이다). |
| V2 | 2, 15 | integration | `corepack pnpm test integration_test/acceptance/epic-20261104/task4-copy` — TC-032(견본 판정과 재물 문장 목록 권유 0) · TC-035(7절 「섞어 쓴다」 0 · 「화면」·「해요체」 줄 · 「약관」·「합니다체」 줄) | `corepack pnpm test integration_test/acceptance/epic-20261104/task4-copy` 에서 TC-epic-20261104-032·035 가 통과한다(재물 문장에 매매 권유 0, 문체 기준 문서 7절). |
| V3 | 3, 13, 14 | integration | `corepack pnpm test test/acceptance/epic-20261104/task4-selection-golden` — TC-033 세 건(task 라벨은 golden 이나 vitest 가 커밋된 골든 파일을 읽는 시험이라 `integration` 으로 적는다) | `corepack pnpm test test/acceptance/epic-20261104/task4-selection-golden` 에서 TC-epic-20261104-033 이 통과한다(다시 뽑은 골든과 바꾸기 전 골든의 문장 밖 칸 차이 0, `baseline: green` 보존). |
| V4 | 1, 4~15 | static | `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 출력에서 batch 별 출처 줄 0(N.3). 남은 줄은 출처별 개수를 PR 본문에 적는다. 골든은 batch 13·14 에서 `corepack pnpm exec node apps/web/scripts/ops/dump-selection.ts --out apps/web/server/results/__fixtures__/selection-base.json`. 단위 시험(`haeyo.test.ts`·`haeyo-check.test.ts`·`haeyo-violations.test.ts`)이 판정·출력·0건을 고정한다 | `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts`(같은 디렉터리 `scripts/ops/dump-selection.ts` 와 같은 실행 꼴)의 출력 가운데 이 task 가 고친 출처(위 2절 문구 값 파일)의 줄이 0이다. 남은 줄(이 에픽 새 키·다른 task 몫 파일)은 출처별 개수와 함께 PR 본문에 적는다. 골든도 `corepack pnpm exec node apps/web/scripts/ops/dump-selection.ts --out apps/web/server/results/__fixtures__/selection-base.json` 으로 다시 뽑는다. |
| V5 | 15, 16 | static | `rg -n "섞어 쓴다" docs/conventions.md` 0줄. `git diff --name-only origin/epic/epic-20261104...HEAD` 를 batch 마다 보고 금지 경로가 하나도 없음을 확인 | `rg -n "섞어 쓴다" docs/conventions.md` 가 0줄이다. `git diff --name-only origin/epic/epic-20261104...HEAD` 가 `apps/web/**`·`packages/narrate/**`·`docs/conventions.md`·`scripts/smoke.mjs` 와 이 task 의 구현 문서 밖의 경로를 내지 않고, `apps/web/app/[locale]/{result,match,birth,invite}/**`·`apps/web/i18n/epic-20261104-*.json`·`apps/web/i18n/open-step-checkout.json` 을 담지 않는다. | <!-- style-exempt: task V5 원문 인용 -->

## 5. 리스크·트레이드오프

- 리스크 1(도구 실행 꼴): `haeyo-check.ts`·`dump-selection.ts` 는 평 node 로 돈다. `selection-snapshot.ts` 와 narrate 소스가 확장자 없는 상대 import 를 쓰므로 vitest 가 통과해도 평 node 는 막힐 수 있다. 대응: batch 1 시작에 `node apps/web/scripts/ops/dump-selection.ts --out /tmp/x.json` 을 먼저 돌려 본다. 막히면 두 스크립트 맨 위에서 `seo-english-smoke.ts` 처럼 `alias-hook.mjs` 를 `register` 한 뒤 동적 `import` 한다. `haeyo.ts` 는 `server-only` 모듈을 import 하지 않는다.
- 리스크 2(깨진 글자 단언): fortune-calendar `messages.test.ts` 한 파일만 글자 단언이 48곳이다. 대응은 N.4 규칙이다.
- 리스크 3(골든 diff 1.3MB 두 번): 대응으로 `diffSelectionSnapshots` 출력 요약(문장 칸 차이 수 · 문장 밖 칸 0)을 6절과 PR 본문에 적는다.
- 리스크 4(항목 수 불변): 사전 항목을 더하거나 빼면 `sources` 가 달라져 TC-033 이 `other` 로 걸린다. 행 B5 는 같은 항목 안에서 겹치는 구절만 뺀다.
- 리스크 5(행 A20): 결제 화면은 `liveAt`(2026-12-31) 전에 옛 판을 그리고 옛 판 글에 A20 `before`(「환불해 드립니다」)가 있어 TC-031 결제 화면 행이 걸릴 수 있다. 옛 판은 TASK-1 몫이고 `screenTextForTest` 의 기준 시각은 TASK-6 이 정한다. PR 본문에 적는다.
- 리스크 6(법 검토자 몫과 목록 밖 글): A3·A19·F1 은 사실을 바꿔야 한다고 보이면 그 행만 바꾸지 않고 PR 본문에 적는다(INDEX N절 상류 확인 요청 4). 컴포넌트 파일에 박힌 글(`ConsentBanner.tsx` 등)은 목록 밖이라 TASK-6 이 TC-031 로 닫는다.
- 공용 심볼 fan-in: 바꾸는 export 는 `findFormalEndings`·`listKoreanScreenSentences`·`findInvestmentAdvice`·`listMoneySentences`·`diffSelectionSnapshots` 이고 모두 스텁에서 몸체만 채운다. 호출처는 인수 시험(`task4-copy`·`task4-selection-golden`·`task6-copy-all`)과 `dump-selection` 계열뿐이다(Grep 확인). 문구 JSON 은 값만 바꾼다. graphify skip 사유: worktree 에서 graphify MCP 가 막혀 있다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해,
나중에 "규칙을 안 지킨 것"과 "적을 자리가 없던 것"을 못 가른다.
비어 있으면 `_N/A_` 로 채우지 않는다 — **비어 있다는 것 자체가 미실행 신호**다
(`templates/_conventions.md` 빈 섹션 규약의 예외).
조건부로 무엇을 더 적는지는 `skills/impl-worker/SKILL.md` 가 SSoT 다.

`V 대조` 칸: V별 충족/미충족과 실제로 돌린 게이트. 배정을 바꿨으면
  `V2 충족 · unit test/foo_test.dart (재조정: golden → unit, {사유})`
`테스트` 칸: `~/.ai-config/references/test-conventions.md` 「보고」의 `테스트:`·`테스트 이름:`·`케이스 판단:`
(상한 예외면 `모킹:`) 줄에 이어 `주석 문체:` 줄을 `<br>` 로 잇는다. 칸을 새로 만들지 않는다.
"통과" 한 마디는 점검 기록이 아니다 — 점검하지 않아도 채워진다.
-->

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V4(batch 1 몫) 충족 · unit `apps/web/lib/copy/__tests__/haeyo.test.ts`·`apps/web/scripts/qa/__tests__/haeyo-check.test.ts`(래퍼 `--only` green) · static `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts` 를 평 node 로 실행: 화면 문장 1897개, 위반 96줄로 종료 1(문구 batch 4~14 가 비울 몫). 출처별 전수: `apps/web/i18n/ko/ui.json` 45 · `apps/web/components/fortune-calendar/messages.ts` 28 · `packages/narrate/src/locales/ko/axes.json` 19 · `apps/web/i18n/open-step-checkout.json` 2(`openStepContract.deliveryMethod`, 허용 목록 밖 · 판정 요약 4) · `apps/web/i18n/blocked.json` 1 · `packages/narrate/src/locales/ko/profile.json` 1. 허용 목록 8항목은 출력에서 빠졌다. `dump-selection.ts` 도 평 node 로 돌아 커밋된 골든과 `baseCommit` 줄만 달랐다. V1 전체 래퍼 green(checks=5, sha f95eac4d 위 batch 1 작업트리). 커밋 규모 훅(프로덕션 200줄)에 걸려 batch 1 을 세 커밋(판정·스크립트 `329d5032` / 문구 파일·메시지 상수 모으기 `48dce849` / 법 고지·narrate 모으기)으로 나눴고 커밋마다 래퍼 `--only` green 이었다 | skip: worktree 라 graphify MCP 가 막혀 Grep 으로 fan-in 을 셌다. `haeyo.ts` export 호출처는 인수 시험 2(`task6-copy-all` 전부 · `task1-checkout` 의 `findFormalEndings`)와 `adr-0029-exports.test.ts` 1, 새 시험·스크립트뿐이다. 기존 export 시그니처는 그대로(스텁 몸체만 채움)이고 `listFormalViolations`·`FormalViolation` 을 더했다. `haeyo-check.ts` 의 `main` 시그니처가 바뀌었고 호출처는 새 시험 1 이다 | `findFormalEndings` 를 빈 배열을 내는 스텁으로 되돌리자 3건 red(합쇼체 견본 · 태그로 감싼 문장 · 스크립트 출력 줄). 되돌린 뒤 green | 테스트: `apps/web/lib/copy/__tests__/haeyo.test.ts` ← V4 — 케이스 6개 / 경계값 2(받침 ㅂ 판정 양쪽)·판정 순서 1(태그 지우기 뒤 문장 나누기)·null 빈값 1(빈 칸·약관 본문 제외)·종류 밖 2(함수 칸 견본 호출 · 허용 목록 항목 실재, V4 목록 범위를 지키려고 남김)<br>테스트: `apps/web/scripts/qa/__tests__/haeyo-check.test.ts` ← V4 — 케이스 2개 / 판정 순서 1(허용 목록을 먼저 빼고 끝맺음 판정)·경계값 1(위반 0개면 종료 0)<br>테스트 이름: 「문장 끝이 습니다·십시오·받침 ㅂ 뒤 니다·습니까면 그 끝맺음을 하나씩 낸다」 · 「해요체 문장·문장 중간의 합쇼체 낱말·받침 없는 니다는 위반으로 내지 않는다」 · 「태그로 감싼 첫 문장이 합쇼체로 끝나면 뒤 문장이 해요체여도 그 문장을 위반으로 낸다」 · 「함수로 만드는 문구는 견본 인자로 불러 완성된 글을 인자를 적은 키로 담는다」 · 「빈 문자열 칸과 약관 본문 출처는 담지 않는다」 · 「허용 목록 항목은 모두 목록에 있고 그 글은 결제 화면 법 고지 옛 판 글이다」 · 「허용 목록 밖 합쇼체 문장이 있으면 그 문장만 source:key 끝맺음 한 줄로 내고 종료 코드 1 이다」 · 「합쇼체 문장이 없으면 표준 출력이 비고 종료 코드 0 이다」. 제목 8개 대조, 「그 문장을 잡는다」 → 「그 문장을 위반으로 낸다」<br>케이스 판단: 시나리오 8개 = 케이스 8개, 종류 밖 2개는 V4 목록 범위 보호라 남김<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2(batch 2 몫 TC-032) 충족 · integration `corepack pnpm test integration_test/acceptance/epic-20261104/task4-copy` 에서 TC-032 두 건 통과(TC-035 두 건은 batch 15 몫이라 아직 red: 7절에 「섞어 쓴다」 줄이 남아 있음) · unit `apps/web/lib/copy/__tests__/investment-advice.test.ts`(래퍼 `--only` green). 출처 이름은 `result-money`(`domains.copy.B` 사전 글과 픽스처 39개의 `domain_b` 구획 문장)와 `paid-report-money`(`luckReport.details.<십신>.wealth`·`childWealth` 와 `matchReport.scenes.M5`)로 정했다. V1 전체 래퍼 첫 회는 `offer-area-pages.test.tsx` 등 2파일이 `Unexpected end of JSON input` 으로 red 였고 같은 트리로 다시 돌려 green(checks=5, sha 61c8fecd 위 batch 2 작업트리) | skip: worktree 라 graphify MCP 가 막혀 Grep 으로 fan-in 을 셌다. `investment-advice.ts` export 호출처는 인수 시험 `task4-copy` 1 과 `adr-0029-exports.test.ts` 1, 새 시험뿐이다. 시그니처는 그대로이고 스텁 몸체만 채웠다 | `findInvestmentAdvice` 를 늘 거짓으로 되돌리자 2건 red(견본 판정 · 권유 견본 문장을 섞은 「권유 0」 시험). 처음 쓴 「권유 0」 시험은 스텁에서도 통과해 견본 문장 하나를 섞어 그 문장만 걸리는지 보게 고쳤다. 되돌린 뒤 green | 테스트: `apps/web/lib/copy/__tests__/investment-advice.test.ts` ← V2 — 케이스 3개 / 판정 순서 1(자산 이름과 권유 표현이 둘 다 있어야 참)·null 빈값 1(재물 문장 목록의 두 출처가 비지 않음)·경계값 1(권유 문장 0개와 견본 1개)<br>테스트 이름: 「자산 이름과 권유 표현이 한 문장에 함께 들 때만 참이고 하나만 들면 거짓이다」 · 「결과 재물 구획 문장과 유료 리포트 돈 이야기 문장을 출처를 나눠 담는다」 · 「지금 재물 문장 가운데 자산 매매·투자 권유로 읽히는 문장은 없다」. 제목 3개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 3개 = 케이스 3개, 모두 V2·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3(batch 3 몫) 충족 · integration `corepack pnpm test test/acceptance/epic-20261104/task4-selection-golden` 에서 TC-033 세 건 통과(견본 text 1건 · 견본 other 1건 · 지금 두 골든의 문장 밖 칸 차이 0건, 골든은 아직 다시 뽑지 않아 같다) · unit `apps/web/server/results/__tests__/selection-diff.test.ts`(래퍼 `--only` green). V1 batch 3 끝 전체 래퍼 green(checks=5, sha 8c945f12 위 batch 3 작업트리). 같은 회차에 `task4-copy` 를 다시 돌려 TC-032 두 건 통과, TC-035 두 건은 batch 15 몫이라 red | skip: worktree 라 graphify MCP 가 막혀 Grep 으로 fan-in 을 셌다. `diffSelectionSnapshots` 호출처는 인수 시험 `task4-selection-golden` 1 과 `adr-0029-exports.test.ts` 1, 새 시험뿐이다. 시그니처는 그대로이고 스텁 몸체만 채웠다 | 견줌을 빈 배열을 내는 스텁으로 되돌리자 4건 모두 red. 골든 파일 통째일 때 머리 칸을 빼는 분기만 끄자 baseCommit 시험 1건이 `baseCommit` other 를 더 내며 red. 되돌린 뒤 green | 테스트: `apps/web/server/results/__tests__/selection-diff.test.ts` ← V3 — 케이스 4개 / 판정 순서 2(문장 글 칸과 그 밖 칸 나누기 · 골든 파일이면 머리 칸을 빼고 견주기)·경계값 1(문장 수가 같은가 다른가)·null 빈값 1(유형 키만 바뀌고 문장 글 차이는 없음)<br>테스트 이름: 「구획 문장 글 하나만 바뀌면 그 문장 경로로 text 차이 하나를 낸다」 · 「유형 키가 바뀌면 문장 글이 같아도 other 차이 하나를 낸다」 · 「구획의 문장 수가 달라지면 문장 글 차이가 아니라 그 배열 경로의 other 차이 하나다」 · 「골든 파일 통째를 넘기면 머리 칸 baseCommit 차이는 빼고 문장 글 차이만 낸다」. 제목 4개 대조, 걸린 것 없음<br>케이스 판단: 시나리오 4개 = 케이스 4개, 모두 V3·결함 종류 대응<br>주석 문체: `selection-snapshot.ts` 머리 주석 「재귀로 걸으며」·「더 걷지 않는다」 → 「재귀로 내려가」·「더 견주지 않는다」 |
| 4 | V4(batch 4 몫) 충족 · static `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts`: `ui.json` 의 `meta`·`footer`·`home` 줄 0(ui.json 전체 45 → 38, 남은 38줄은 batch 7~9 구획), `faq.json`·`home/messages.ts` 는 원래 0. 고친 83건 행: A8·A10·A21·C1·C2·C3(`whyTitle`·`why` 한 줄, 배열 2→1. batch 9 전체 게이트에서 `scripts/i18n/check-locale.test.mjs` 가 다른 로캘과 배열 길이가 달라 red 라 batch 9 커밋에서 같은 글을 두 문단으로 나눠 길이 2 로 되돌림)·C4·C5(`home.match` 배열 2→1, 같은 사유로 batch 9 에서 두 문단으로)·C7·D1·D4(`home.leadBody` 와 함께 FAQ 첫 답의 같은 구절 「한 번에 계산해서 겹쳐 봐요」 도 홈에 그려져 고침)·F2·F5·G1(`footer.birth`·`home.ctaBottom`, `home.cta` 는 원래 같은 글)·G2(`home.what[0]`)·G3 홈 부분(`home.what[4]` 「인생 흐름」)·G8 FAQ 두 곳·G9 홈 그룹 카드. 각 행 `before` 를 Grep 으로 ko 문구 파일·메시지 상수에서 찾아 0(남은 「타고난 성격」 두 곳은 batch 13 몫 `domains.json`) · V1 래퍼 `--only` 10파일(홈 시험 둘·`faq.test.ts`·SEO 시험 여섯·`haeyo.test.ts`) green(sha 53b53dc2 위 batch 4 작업트리) | skip: 문구 JSON 값과 메시지 상수 값만 바꿔 export 시그니처 변경 없음(worktree 라 MCP 막힘, `home.why`·`home.match` 를 읽는 곳은 Grep 으로 `app/[locale]/page.tsx` 의 `map` 하나라 배열 길이 변화에 안전) | 문구 값 변경이라 대상 아님 | 테스트: 미작성 — 문구 값만 바꿔 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 바꾼 문장을 글자 그대로 단언하던 비인수 시험도 Grep 으로 0건<br>테스트 이름: 새로 쓰거나 고친 제목 0개<br>케이스 판단: 해당 없음(시험 파일 변경 0)<br>주석 문체: 주석 변경 0건 |
| 5 | V4(batch 5 몫) 충족 · static `haeyo-check.ts`: `ui.json` 의 `systemPage`·`comparePage`·`typePage` 줄 0, `systems.json`·`compares.json` 0(compares 는 위반이 없어 고치지 않음). ui.json 전체 38 그대로(남은 줄은 batch 7~9 구획). 고친 83건 행: C8(`typePage.note`)·D8(`systems.json` usage 넷, 개수와 「참여」·「체계」 를 빼고 성격·연애·일·돈·시기 풀이로. 수비학이 빠지는 두 항목은 원문 limits 에 적힌 이름으로 밝힘)·G1(`systemPage.cta`·`comparePage.cta`·`typePage.cta` 「무료로 내 운세 보기」). 행 `before` 를 Grep 으로 찾아 0 · V1 래퍼 `--only` 5파일(`copy.test.ts`·guide 시험 둘·SEO 시험 둘) green(sha 35a7af18 위 batch 5 작업트리) | skip: 문구 JSON 값만 바꿔 export 변경 없음(worktree 라 MCP 막힘) | 문구 값 변경이라 대상 아님 | 테스트: 미작성 — 문구 값만 바꿔 새로 쓰거나 고친 판정이 없다. 바꾼 문장을 글자 그대로 단언하던 비인수 시험 0건(유형 페이지 글자는 `scripts/smoke.mjs` 만 보고 batch 12 몫)<br>테스트 이름: 새로 쓰거나 고친 제목 0개<br>케이스 판단: 해당 없음(시험 파일 변경 0)<br>주석 문체: 주석 변경 0건 |
| 6 | V4(batch 6 몫) 충족 · unit `apps/web/lib/copy/__tests__/brand-link.test.ts`(래퍼 `--only` 와 `guide-routing.test.ts` 함께 green, sha ff923ab8 위 batch 6 작업트리). 고친 83건 행: H4a(`system/[slug]`)·H4b(`compare/[slug]`)·H4c(`type/[slug]`)·H4d(`legal/[slug]`) 홈 링크 글자를 `ui.meta.brand`(ko 「교차운세」·en 「Crossfate」)로. 같은 링크의 클래스에서 대문자용 넓은 자간 `tracking-[0.35em]` 을 빼고(DESIGN.md 서체 절: 한글 자간 0) 글자색을 `gold` 70%(ink 위 2.92:1, `ui-quality.md` 1절 1 미달)에서 `gold-soft`(7.05:1)로 바꿨다. 네 파일 밖은 건드리지 않음. 화면 띄워 보기(375·1280 캡처)와 `ui_lint.py` 는 이 워커의 명령 권한에서 거부돼 못 했다(백그라운드 개발 서버 금지, `python3` 스크립트 실행 거부). 누르는 자리 높이(12px 한 줄, 44px 미달)는 고치지 않았다 | skip: 페이지 컴포넌트 안 글자·클래스만 바꿔 export 변경 없음(worktree 라 MCP 막힘) | 새 시험을 고치기 전 코드에서 먼저 돌려 4건 모두 red(`expected 'CROSSFATE' to be '{ui.meta.brand}'`). 고친 뒤 green | 테스트: `apps/web/lib/copy/__tests__/brand-link.test.ts` ← V4(H4 행) — 케이스 4개(같은 시나리오를 네 파일에 `it.each`) / 화면 동작 4(홈 링크가 그리는 글자가 로캘 브랜드 값인가)<br>테스트 이름: 「{파일} 의 홈 링크는 로캘 브랜드 이름을 쓰고 CROSSFATE 글자를 박지 않는다」 제목 1개(네 파일로 펼침) 대조, 걸린 것 없음<br>케이스 판단: 시나리오 1개 × 파일 4 = 케이스 4개, 모두 H4 행 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 7 | V4(batch 7 몫) 충족 · static `haeyo-check.ts`: `ui.json` 의 `birth`·`birthForm`·`errors`·`notFound`·`deleted`·`genderPick`·`loading` 줄 0(ui.json 전체 38 → 15, 남은 15줄은 batch 9 구획), `start-intent/messages.ts` 0. 고친 83건 행: A1·A2·A3(법 검토 몫, 사실·순서 그대로 끝맺음만 「써요」·「보관해요」)·A4·A5(`genderNote`·`genderReportNote`, G5 와 함께 「인생 흐름 상세 리포트」)·A6·A7(오류 여덟 칸 가운데 `badDate`·`noLeapMonth`·`badLunarDate`·`badTime`·`badProduct`·`badInvite`·`underAge`, `badPlace` 는 원래 해요체)·A9·A22·D2·D3·F1(법 검토 몫, 마지막 문장 어순만)·G1(`notFound.birth`)·G6(`start-intent` ko 궁합 `birthTitle`·`slotHeading` 둘 다 「궁합 보기를 시작해요」 꼴, 같은 `before` 를 담아서)·G8(`loading` 두 줄 「생일 숫자」 → 「생년월일 숫자」). `birth.metaDescription` 도 합쇼체라 「봐요」 로. 각 행 `before` 를 Grep 으로 찾아 0(「10년 단위 흐름 상세」 는 batch 9 몫 `premium.luckTitle`) · V1 래퍼 `--only` 7파일(`start-intent`·`genderPickCopy`·`birth-submit`·`parse`·`period-actions`·`CheckoutForm.redirect`·`haeyo`) green(sha 0525dd7c 위 batch 7 작업트리) | skip: 문구 JSON 값과 메시지 상수 값만 바꿔 export 변경 없음(worktree 라 MCP 막힘) | 문구 값 변경이라 대상 아님 | 테스트: 미작성 — 문구 값만 바꿔 새로 쓰거나 고친 판정이 없다. 바꾼 문장을 글자 그대로 단언하던 비인수 시험은 Grep 으로 0건(오류 문구는 `scripts/smoke.mjs` 만 글자로 보고 batch 12 몫)<br>테스트 이름: 새로 쓰거나 고친 제목 0개<br>케이스 판단: 해당 없음(시험 파일 변경 0)<br>주석 문체: 주석 변경 0건 |
| 8 | V4(batch 8 몫) 충족 · static `haeyo-check.ts`: `ui.json` 의 `result`·`fortune` 줄 0(원래 0, ui.json 전체 15 그대로), `blocked.json` 1 → 0, `result-layout.json`·`result-reaction.json` 0. 고친 83건 행: A17·E8(`result-reaction.json` ko 여섯 값, 영어는 그대로)·B12·C6·D9(`fortune.thaiZodiac` 「태국식으로 본 띠」, 호출부 `{year}` 인자는 남김. batch 9 전체 게이트에서 `check-locale.test.mjs` 가 다른 로캘의 `{year}` 자리 표시와 어긋나 red 라 batch 9 커밋에서 「태국식으로 본 띠 · 태국 달력 {year}년」 으로 고침. 내부어 「불기」 만 뺐다)·E1·E2(`result.title` 「내 운세」)·E3·G3(`fortune.lifeTitle`·`luckTitle`·`result.thisYear`)·G4(`cautionsTitle`·`luckyTitle`)·G8(`result.matchCtaNote`). 차단 안내 ko 줄도 해요체. 각 행 `before` 를 Grep 으로 ko 문구 파일·화면 코드에서 찾아 0 · V1 래퍼 `--only` 16파일(반응·결과 화면·결과 조립 시험과 `blocked`·`match-cta-price`·`haeyo`) green(sha 2cc18dcf 위 batch 8 작업트리) | skip: 문구 JSON 값만 바꿔 export 변경 없음(worktree 라 MCP 막힘) | 문구 값 변경과 기대값 출처만 바꿔 대상 아님 | 테스트: `apps/web/components/reactions/__tests__/messages.test.ts`·`apps/web/components/result-layout/__tests__/messages.test.ts`·`apps/web/lib/__tests__/blocked.test.ts`·`apps/web/server/global-launch/__tests__/match-cta-price.test.ts` ← 기대값만 고침(N.4) — 바꾼 문장 글자를 단언하던 줄을 문구 사전 값 import 로. 바뀌지 않은 값(`heading`·`clearHint`·`fortuneSummaryTitle` 등)의 글자 단언은 남김. `match-cta-price` 는 국내 가격 조각을 해외 가격으로 바꾼 사전 문장과 견주고, 사전 문장에 「궁합 풀이 1,000원」 이 있는지 앞에 단언을 하나 더해 바꿔 끼울 조각이 없을 때 거짓으로 통과하지 않게 했다<br>테스트 이름: 고친 제목 0개(시험 이름·흐름 그대로)<br>케이스 판단: 케이스 수 변화 없음<br>주석 문체: 새 주석 두 곳(반응·결과 화면 messages 시험 머리) 직역·의인화·자리 0건 |
| 9 | V4(batch 9 몫) **미충족 1건** · static `haeyo-check.ts`: `ui.json` 15 → 2. 남은 2줄은 `purchase.devNotice`(A16 뒤쪽 절반) 하나다. 「아직 결제 수단을 연결하지 않았어요. 지금은 돈을 받지 않고 열어 드려요.」 로 고치자 전체 게이트에서 `scripts/smoke-lib.test.mjs` 두 건이 red 였다(`detectPaymentMode` 가 `scripts/smoke-lib.mjs` 9행 `DEV_NOTICE` 옛 글자로 개발용 결제 화면을 가른다). `smoke-lib.mjs` 는 V5 허용 경로 밖이라(N.5) 고치지 않고 `devNotice` 를 옛 글로 되돌렸다. 범위를 넓혀 그 상수를 새 글 앞부분으로 바꾸거나 `ui.json` 에서 읽게 하면 이 2줄이 0 이 된다. 고친 83건 행: A11(`invite.title`·`howTitle`·`howItems`. `howTitle` 은 화면 명세 UX-06 owner 의 「궁합을 이렇게 봐요」 가 이겨 초안 「이렇게 봐요」 대신 씀)·A12(`howNote`, 앞 문장의 「기질」 도 `howItems` 에 맞춰 「앞에 나서는 성향」)·A13·A14(G8 포함)·A15·A16 앞쪽 절반(`premium.unsettled`)·A18·A19(법 검토 몫, 사실 그대로 끝맺음만 「마치지 않았어요」·「열어 드려요」·「적어요」)·D7(`invite.eyebrow`·`match.eyebrow`)·E9·E10·F3(화면 명세 UX-06 「리드의 결제 사실(1,000원·한 사람 결제)은 지금 리드 문장의 뜻을 그대로 둔다」 가 이겨 가격을 빼지 않고 「한 사람만 결제해도 둘 다 봐요」 로 `before` 만 없앰)·F4(둘째 문장만. 셋째 문장 「링크를 받은 사람도 … 볼 수 있어요」 는 공개 범위 고지라 남김)·G5(`premium.luckTitle` 「인생 흐름 상세 리포트」)·G8(`share.shareText`·`share.match.shareText`). 남긴 행: A16 뒤쪽 절반(`purchase.devNotice`, 위 사유). 각 행 `before` 를 Grep 으로 찾아 0(A16 「아직 결제 수단이 연결되지 않았습니다」 만 남음) · 이 커밋에 batch 4·8 의 게이트 맞춤도 담음: `home.why`·`home.match` 를 두 문단으로, `fortune.thaiZodiac` 에 `{year}` 를 되돌림(`check-locale.test.mjs` 8건 red 해소) · V1 래퍼 `--only` 5파일 green 뒤 `--only` 없이 전체 `GATE_VERIFY_RESULT=green checks=5 sha=cf3bceb7 tree=34ef369e`(batch 9 작업트리) | skip: 문구 JSON 값만 바꿔 export 변경 없음(worktree 라 MCP 막힘) | 문구 값 변경과 기대값 출처만 바꿔 대상 아님 | 테스트: `apps/web/components/__tests__/match-hero.test.ts` ← 기대값만 고침(N.4) — 옛 마크업 상수 안 눈썹 글자 「두 사람의 결」 을 `ui.match.heroEyebrow` 값으로. 마크업 전체 일치 단언은 그대로<br>테스트 이름: 고친 제목 0개<br>케이스 판단: 케이스 수 변화 없음<br>주석 문체: 주석 변경 0건 |
| 10 | V4(batch 10 몫) 충족 · static `haeyo-check.ts`: `apps/web/components/fortune-calendar/messages.ts` 28 → 0(전체 52 → 24, 남은 줄은 `ui.json` 2(`purchase.devNotice`, batch 9 사유)·`open-step-checkout.json` 2(판정 요약 4)·`axes.json` 19·`profile.json` 1). 고친 83건 행: A20(청약철회 안내 끝맺음만 「문의하면 … 환불해 드려요」·「환불할 수 없어요」, 기한·조건 글과 `. ` 문장 구분 그대로)·D5(`GROUP_DEEP_TITLES_KO`·그룹 사지 않은 소개·결제 화면 담긴 것 「일하는 방식 점수·풀이」. 그룹 화면의 담긴 것·목차는 서버 상수 `server/groups/group-deep-content.ts` 의 `GROUP_DEEP_SECTION_TITLES` 가 그려 그 값도 같은 글로 바꿈 — 영향 파일 표 밖)·D6(올해 결제 화면 담긴 것 「그해 운세를 달마다 풀어 쓴 자세한 풀이가 담겨요」)·E4(제목·상품 이름 「이번 주 자세한 풀이」·「올해 자세한 풀이」·「동료별 자세한 풀이」)·E5(`pastHeading` 「지난 주 자세한 풀이」·「지난해 풀이」)·E6(「{year}년 운세」·「{year}년 자세한 풀이」)·G7(구매 진입 버튼 「1,000원 결제하기」, 그룹은 「{year}년 풀이 1,000원 결제하기」로 연도를 남김. 결제 화면 `payButton` 「결제하기」 는 명세 이김으로 그대로). 결제 화면 나머지 칸(`description`·`deliveryMethod`·`openNotice`·`consentLabel`)도 끝맺음을 해요체로. 각 행 `before` 를 Grep 으로 찾아 화면 소스 0(남은 「축별 점수」 는 batch 11 몫 `group-messages.ts`. 결제창 주문 이름 `start-purchase.ts` 「운세 달력 이번 주 상세」 는 화면 문구가 아니고 PG 주문 이름이라 남김) · V1 래퍼 `--only` 4파일(고친 시험) green, 앞서 글자 검색에 걸린 비인수 시험 41파일 `--only` green(sha 8f29921d 위 batch 10 작업트리) | skip: 문구 값과 서버 상수 값만 바꿔 export 이름·시그니처 변경 없음(worktree 라 MCP 막힘). `GROUP_DEEP_SECTION_TITLES` 읽는 곳은 Grep 으로 `group-deep-view.ts`·`kept-view.ts`·`deep-content.ts` 셋과 시험 셋이고 모두 상수를 그대로 넘겨 값 변화에 안전 | `messages.ts` 청약철회 안내를 옛 합쇼체 글로 임시로 되돌리자 `messages.test.ts` 결제 화면 시험 3건 red(`findFormalEndings` 가 「립니다」·「습니다」 2건을 냄). 되돌린 뒤 green | 테스트: `apps/web/components/fortune-calendar/__tests__/messages.test.ts`·`apps/web/components/fortune-calendar/__tests__/area-components.test.tsx`·`apps/web/server/fortune-calendar/lotto-copy.test.ts`·`apps/web/server/fortune-calendar/deep-content.test.ts` ← 기대값만 고침(N.4) — 바꾼 칸의 글자 단언을 (나) 넣은 날짜·연도 부분 문자열과 합쇼체 끝맺음 0(`findFormalEndings`)·비지 않음으로, 청약철회 안내는 기한·조건 글 세 조각 포함으로 바꿨다. 바뀌지 않은 칸(`target`·`price`·제목 줄·`openButton` 등)의 글자 단언은 남김. `area-components` 는 `YEAR_AREA_MESSAGES_KO.title(2026)`, `lotto-copy` 는 결제 화면·사지 않은 주 메시지 값, `deep-content` 는 `GROUP_DEEP_SECTION_TITLES` 를 import 해 견준다<br>테스트 이름: 제목 13개 대조(단언을 바꾼 시험의 제목), 걸린 것 하나: `deep-content.test.ts` 「그룹 상품은 축별 점수·축별 풀이·같이 일하는 요령 세 항목이다」 → 「그룹 상품은 일하는 방식 점수·일하는 방식 풀이·같이 일하는 요령 세 항목이다」(옛 값을 적은 제목이라 고침). `messages.test.ts` 의 「올해 상세」·「그룹 상세」 제목은 화면 명세 상품을 가리키는 이름이라 남김<br>케이스 판단: 케이스 수 변화 없음(새 시험 0, 단언만 바꿈)<br>주석 문체: 새 주석 세 곳(`messages.test.ts` 머리 두 줄·청약철회 조건 상수, `lotto-copy.test.ts` 머리) 직역·의인화·자리 0건 |
| 11 | V4(batch 11 몫) 충족 · static `haeyo-check.ts`: `apps/web/components/fortune-calendar/group-messages.ts` 0(batch 1 부터 0, 전체 24 그대로). 고친 83건 행: D5(`tipsIntro`·`JOIN_VISIBILITY_NOTICE_KO` 의 「축별」 → 「일하는 방식」)·E4·E7(`deepTitle` 「동료별 자세한 풀이」·`selfLabel` 「나 (동료 N)」·`peersHeading` 「나와 동료들 궁합」, 남은 풀이 제목 `KEPT_PANEL_MESSAGES_KO.title` 과 `confirmKept*`·`reasonNotice` 의 「그룹 상세」 도 같은 이름 「자세한 풀이」 로)·F6(`JOIN_VISIBILITY_NOTICE_KO` 를 두 문장으로. 초안은 산 동료가 보는 것을 「일하는 방식 풀이까지」 로 줄였으나 공개 범위 고지라 「나와의 일하는 방식 점수와 풀이, 같이 일하는 요령까지」 로 사실을 그대로 둠)·G9(`GROUP_AREA` 「동료 궁합 보기」·`JOIN` 「동료 궁합 초대」·`GROUP_PAGE` 「우리 동료 그룹」). G7 그룹 구매 버튼은 batch 10 `messages.ts` 에서 고침. `JOIN.groupExists` 의 「직장 그룹 궁합」 은 83건 `before` 가 아니고 인수 정본이 글자로 묶어 남김. 각 행 `before` 를 Grep 으로 찾아 화면 소스 0(약관 `KR.ko.json` 은 약관 본문이라 범위 밖) · **상류 충돌 1건**: 인수 시험 정본 `test/acceptance/fortune-calendar/support/group-canonical.ts` 가 제목 세 칸을 옛 글로 묶고(`peersHeading`·`deepTitle`·`confirmKept*` 넷만 운영 상수에서 읽음) `group-create-area.test.tsx`·`integration_test/acceptance/fortune-calendar/group-peer-cards.test.ts` 가 「직장 동료와 궁합 보기」·「나: 동료 2」 를 글자로 단언해 CIC-0002 에서 red 가 된다. 83건 G9·E7 과 UX-09(「83건 판으로 고친 것」)를 따랐고 인수 경로는 읽기만 함 · V1 래퍼 `--only` 14파일(그룹 컴포넌트·그룹 서버·haeyo 시험) green(sha 8ba85f01 위 batch 11 작업트리) | skip: 문구 상수 값만 바꿔 export 이름·시그니처 변경 없음(worktree 라 MCP 막힘) | `GROUP_PAGE_MESSAGES_KO.title` 을 「우리 직장 그룹」 으로 임시로 되돌리자 `group-messages.test.ts` 「그룹 페이지 문구 … 글자 칸이 표의 문구와 글자까지 같다」 1건 red(`expected '우리 직장 그룹' to contain '동료'`). 되돌린 뒤 green | 테스트: `apps/web/components/fortune-calendar/__tests__/group-messages.test.ts`·`apps/web/components/fortune-calendar/__tests__/kept-deep-panel.test.tsx` ← 기대값만 고침(N.4) — 정본 통째 대조 셋은 제목 칸만 빼고 나머지 칸을 정본과 글자까지 견주며 제목은 대상 「동료」 를 담고 「직장」 이 없는지 본다(83건 G9). `selfLabel` 은 「동료 2」 포함과 동료 표시와 다름, `tipsIntro`·`reasonNotice` 는 바뀌지 않은 조각 포함·합쇼체 끝맺음 0·「축별」 없음, 남은 풀이 제목은 연도와 `deepTitle` 을 이은 글, `kept-deep-panel` 제목은 `KEPT_PANEL_MESSAGES_KO.title(2027)` 로 견준다. 그룹 상세 시험의 목차 픽스처 「축별 점수」 는 컴포넌트에 넘기는 입력이라 남김<br>테스트 이름: 제목 7개 대조(단언을 바꾼 시험의 제목), 걸린 것 없음<br>케이스 판단: 케이스 수 변화 없음(새 시험 0, 단언만 바꿈)<br>주석 문체: 새 주석 두 줄(`group-messages.test.ts` 머리) 직역·의인화·자리 0건 |
| 12 | V4·V5(batch 12 몫) 충족 · static `node --check scripts/smoke.mjs` 통과 · `scripts/smoke-lib.test.mjs` 래퍼 `--only` green. batch 4~11 이 바꾼 문장을 글자로 찾던 기대값 13곳을 문구 사전 값으로 바꿨다: `home.matchTitle`(A10)·`errors.badDate`·`errors.underAge`(A7)·`fortune.lifeTitle`(G3)·`fortune.luckTitle` 두 곳(G3. 성별 없는 결과의 「구획 없음」 도 새 값으로 봐야 빈 통과가 아님)·`match.heroEyebrow` 세 곳(E9)·`result-layout.json` `ko.birthTimeNotice`(E1)·`birthForm.genderReportNote` 두 곳(A5)·`paywall.freeAlready`(A15)·`premium.luckTitle`(G5)·`premium.unsettled`(A16 앞쪽)·실패 상세에 쓰던 `result.placeLabel`(E3). 파일 머리에서 `ui.json`·`result-layout.json` 과 narrate `ko/domains.json` 을 `with { type: "json" }` 으로 읽는다. 유형 페이지의 「타고난 성격」 은 batch 13 이 `domains.json` A 제목을 바꾸므로 `copy.A.positive.title` 로 읽게 해 batch 13 뒤에도 맞게 했다. 남긴 것: 개발용 결제 안내 「아직 결제 수단이 연결되지 않았습니다」(값이 batch 9 에서 옛 글로 남음)·결제 법 고지 「…환불할 수 없습니다」(N.5, TASK-1 판)·「성격 설명」·「궁합 보러 가기」·「결제하기」(명세 이김, 값 그대로). 흐름·단계·검사 이름은 그대로. 개발 서버를 띄운 실제 연기 테스트와 플래그 오류로 모듈 적재만 보는 실행(`node scripts/smoke.mjs --no-such-flag`)은 이 워커 권한에서 거부돼 못 했다. 대신 쓴 키 경로를 `ui.json` 절 줄 번호와 대조했다 · V1 `--only` 없이 전체 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=0208406f tree=6c341f29`(batch 12 작업트리) | skip: 스크립트 안 기대값만 바꿔 export 변경 없음(worktree 라 MCP 막힘) | 문구 기대값 출처만 바꿔 대상 아님 | 테스트: 미작성 — 연기 테스트 스크립트의 기대값 출처만 바꿔 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다<br>테스트 이름: 새로 쓰거나 고친 제목 0개(검사 이름 그대로)<br>케이스 판단: 해당 없음(시험 파일 변경 0)<br>주석 문체: 새 주석 두 곳(import 위 한 줄, 궁합 잠김 검사 위 한 줄) 직역·의인화·자리 0건 |
| 13 | V3(batch 13 몫) 충족 · integration `corepack pnpm test test/acceptance/epic-20261104/task4-selection-golden` 에서 TC-033 세 건 통과. 골든을 `dump-selection.ts` 로 다시 뽑고 cut base(`origin/epic/epic-20261104`) 골든과 `diffSelectionSnapshots` 로 견줌: text 245 · other 0 · 결과 수 78(입력 39 × 로캘 2) 그대로 · 바뀐 스냅숏 39(모두 ko, en 은 그대로) · V2(TC-032) 충족 · integration `task4-copy` 에서 TC-032 두 건 통과(TC-035 두 건은 batch 15 몫이라 red) · V4(batch 13 몫) 충족 · static `haeyo-check.ts`: `domains.json`·`fortune.json` 줄 0(원래 0. 전체 24 그대로: `ui.json` 2·`open-step-checkout.json` 2·`axes.json` 19·`profile.json` 1). 고친 83건 행: B1(B·C 부정 제목, E 긍정 제목. E 긍정 copy 첫 문장이 새 제목과 같은 서른 장면이라 「친구들 승진 소식을 들을 때마다 조급해져요.」 로 바꿈)·B2·B3(재테크 문장, 자산 이름 없음)·B4(초안 「…이미 월급을 받고 있는 편이에요」 는 같은 칸 points[0] 「남들 취업 준비할 때 이미 일을 하고 있는…」 과 장면이 겹쳐 「스물다섯 즈음엔 이미 명함이 있는 편이에요.」 로)·B5(copy 끝 같은 구절 뺌)·B6·B7(정재 life 초안 「출퇴근 시간이…」 는 narrate 시험 「구간 풀이에 어른에게만 맞는 말을 쓰지 않는다」 가 「퇴근」 으로 걸어 「아침에 나가고 저녁에 들어오는 시간이 일정한 날이 이어져요.」 로)·B8(decade 초안의 「이직」 이 같은 시험에 걸려 「혼자 해낸 일을 적어 두면 나중에 나를 소개할 때 쓸모가 있어요.」 로, year 끝은 「밀린 일을 적어 두고 달마다 하나씩 지워 가세요.」 로 두 문장 유지)·B9(decade 「이사 같은 큰 변화 없이 10년이 지나가요.」, 「이직」 은 같은 시험 사유로 뺌. `before` 가 life 칸에도 있어 life 도 「눈에 띄는 사건 없이 지금 생활을 이어 가요.」 로)·G2(`domains.json` A 제목 두 곳 「성격 설명」). 각 행 `before` 를 Grep 으로 ko 사전·비인수 시험에서 찾아 0 · V1 래퍼 `--only` 11파일(`selection-golden`·`korean-style`·`timing-style`·`year-fortune-texts`·`investment-advice`·`haeyo`·narrate 다섯) 첫 회 red 1건(위 어른 말 시험) 뒤 문장을 고쳐 green(sha 01b0c929 위 batch 13 작업트리) · V5: 바뀐 경로는 `packages/narrate/src/locales/ko/` 둘·골든·이 문서뿐 | skip: 사전 JSON 값만 바꿔 export 변경 없음(worktree 라 MCP 막힘, Grep 으로 확인) | 문구 값 변경이라 대상 아님. 새 시험 없음 | 테스트: 미작성 — 사전 값만 바꿔 결함 종류 다섯 중 새로 쓰거나 고친 판정이 없다. 바꾼 문장을 글자로 단언하던 비인수 시험은 Grep 으로 0건(smoke 는 batch 12 가 `copy.A.positive.title` 을 사전에서 읽게 해 둠)<br>테스트 이름: 새로 쓰거나 고친 제목 0개<br>케이스 판단: 해당 없음(시험 파일 변경 0)<br>주석 문체: 주석 변경 0건 |
| 14 | V3(batch 14 몫) 충족 · integration `task4-selection-golden` 에서 TC-033 세 건 통과. 골든을 다시 뽑았으나 이 batch 가 바꾼 문장(축 설명·`systemLine`·A1 긍정 제목·궁합 총평)은 픽스처 39개의 골든 구획에 나오지 않아 batch 13 커밋(b47ac7a9) 골든 대비 text 0 · other 0(파일 차이는 머리 칸 `baseCommit` 한 줄). cut base 골든 대비 누적은 text 245 · other 0 · 결과 수 78 그대로 · V2(TC-032) 충족 · integration `task4-copy` 에서 TC-032 두 건 통과(TC-035 두 건은 batch 15 몫이라 red) · V4(batch 14 몫) 충족 · static `haeyo-check.ts`: `axes.json` 19 → 0 · `profile.json` 1 → 0 · `match.json` 0. 전체 24 → 4(남은 줄: `ui.json` 2 `purchase.devNotice`(batch 9 사유)·`open-step-checkout.json` 2 `openStepContract.deliveryMethod`(판정 요약 4)). 축 설명 20줄(`axes.<id>.about` 19 · `profile.systemLine` 1)의 「봅니다」 를 「봐요」 로. 고친 83건 행: B10(`summaryNoStrength`·`summaryHigh` 끝맺음, 초안 그대로)·B11(A1 긍정 제목, 초안 그대로). 각 행 `before` 를 Grep 으로 ko 사전·비인수 시험·smoke 에서 찾아 0 · V1 래퍼 `--only` 11파일(`selection-golden`·`korean-style`·`timing-style`·`investment-advice`·`haeyo`·narrate 다섯·`narrative-card`) green 뒤 `--only` 없이 전체 `GATE_VERIFY_RESULT=green checks=5 sha=b47ac7a9 tree=8b36ad59`(batch 14 작업트리) · V5: 바뀐 경로는 `packages/narrate/**`·골든·이 문서뿐 | skip: 사전 JSON 값과 시험 기대값만 바꿔 export 변경 없음(worktree 라 MCP 막힘, Grep 으로 확인. `systemLine` 을 쓰는 곳은 `profile.ts`·`matchCopy.ts` 의 `fmt` 둘, `about` 은 `profile.ts`·`premium/matchReport.ts` 로 모두 값을 그대로 넘김) | `profile.systemLine` 을 「…'{side}' 편이라고 봐요.」 로 임시로 바꾸자 고친 시험 「체계별 입장이 사람 말로 나온다」 1건 red(`expected "' 편이라고 봐요." to contain '쪽으로'`). 되돌린 뒤 green | 테스트: `packages/narrate/src/__tests__/narrate.test.ts` ← 기대값만 고침(N.4) — 「체계별 입장이 사람 말로 나온다」 의 `/쪽으로 봅니다/` 를 사전 틀 `profile.systemLine` 의 끝 조각으로 견주게 바꾸고 그 조각에 「쪽으로」 가 있는지 단언을 하나 더해 틀이 바뀌어도 빈 통과가 되지 않게 했다. 「AI 투 문구」 머리 주석의 「"~봅니다"로 끝나도 되므로」 를 사실에 맞게 고침<br>테스트 이름: 고친 제목 0개(이름·흐름 그대로)<br>케이스 판단: 케이스 수 변화 없음<br>주석 문체: 새 주석 한 줄(문장 끝을 사전 틀에서 읽는 까닭)·고친 주석 한 줄 직역·의인화·자리 0건 |
| 15 | V2 충족 · `corepack pnpm test integration_test/acceptance/epic-20261104/task4-copy` 4/4 통과(TC-032 2 · TC-035 2). V5 일부 충족 · Grep 「섞어 쓴다」 0건. 7절 「문장」 줄을 「화면 문장은 해요체, 약관 본문만 합니다체」 로 바꾸고 축 설명 문단의 「~봅니다로 끝나도 된다」 를 해요체로 고침. 계획의 새 `haeyo-violations.test.ts` 는 쓰지 않았다: `ui.json` `purchase.devNotice` 가 `scripts/smoke-lib.mjs`(V5 허용 경로 밖) 때문에 옛 글로 남아 이 task 몫 출처 위반 0 을 단언하면 예외 목록을 시험 안에 하나 더 두게 된다. 허용 목록을 둘로 나누지 않으려고 뺐고 위반 0 판정은 `haeyo-check.ts` 와 TASK-6 의 TC-030 이 맡는다 | worktree 라 MCP 막힘, 문서만 바꿈 | 해당 없음(문서 변경) | 테스트: 새 시험 없음. 인수 `integration_test/acceptance/epic-20261104/task4-copy.test.ts` 로 확인<br>테스트 이름: TC-epic-20261104-035 두 건 · TC-epic-20261104-032 두 건<br>케이스 판단: 문서 줄 바꿈이라 인수 시험이 그대로 판정<br>주석 문체: 해당 없음 |
| 16 | V1 충족(마지막 전체 래퍼, PR 본문에 결과 줄). `STYLE_RULES_KO` 머리 주석의 기준 커밋을 batch 15 커밋 `0c86bf31be848bdbaca7b41913d324d991ad398d` 로 맞추고 표 행 번호를 지금 줄(133·135·137·138, 제외 134·136)로 고침. 규칙 값은 그대로 | worktree 라 MCP 막힘, 주석·출처 문자열만 바꿈. 출처 문자열을 단언하는 시험 없음(Grep) | 해당 없음(주석·출처 문자열) | 테스트: 새 시험 없음. `apps/web/server/results/__tests__/korean-style.test.ts` 가 규칙 값을 그대로 확인<br>테스트 이름: 기존 그대로<br>케이스 판단: 행 번호·sha 는 시험이 고정하지 않는다<br>주석 문체: 해당 없음 |

| 18 | V4 충족 · static `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts`: 위반 4 → 2. 남은 2줄은 `apps/web/i18n/open-step-checkout.json` `openStepContract.deliveryMethod`(판정 요약 4, 이 task 가 고치지 않는 출처)뿐이고 이 task 가 고친 출처 줄은 0. `ui.json` `purchase.devNotice` 를 A16 초안 「아직 결제 수단을 연결하지 않았어요. 지금은 돈을 받지 않고 열어 드려요.」 로 고치고 `scripts/smoke-lib.mjs` `DEV_NOTICE` 를 새 글 앞부분으로, `scripts/smoke.mjs` 개발용 결제 안내 기대값을 `koUi.purchase.devNotice` 로 바꿨다(아래 6.3 결정). V1 래퍼 `--only` 3파일(`smoke-lib.test.mjs`·`match-hero.test.ts`·`brand-link.test.ts`) green(sha 61e3956e 위 작업트리) | skip: 문구 값과 스크립트 상수만 바꿔 export 변경 없음 | `smoke-lib.test.mjs` 의 개발용 판별 시험이 앱 문구(`ui.json`)에서 픽스처를 읽어 batch 9 때 옛 상수로 red 였던 것이 이 고침의 빨간불 확인이다 | 테스트: 새 시험 없음. `scripts/smoke-lib.test.mjs` 「개발용 안내 문단만 있으면 dev 가 나온다」 가 새 문구와 상수가 맞물리는지 본다<br>테스트 이름: 기존 그대로<br>케이스 판단: 케이스 수 변화 없음<br>주석 문체: 주석 변경 0건 |
| 17 | 리뷰 지적 고침 · V1 충족(전체 래퍼 결과는 6.2) · `haeyo-check.ts` 를 직접 실행할 때 목록을 모으다 던지면 종료 코드 2 로 끝내 위반 1 과 가른다. `main` 이 돌려주는 값과 시험은 그대로 | skip: 직접 실행 분기 안만 바꿔 export 변경 없음 | 해당 없음(직접 실행 분기의 오류 처리, 시험은 `main` 만 부른다) | 테스트: 새 시험 없음. `apps/web/scripts/qa/__tests__/haeyo-check.test.ts` 가 `main` 을 그대로 확인<br>테스트 이름: 기존 그대로<br>케이스 판단: 직접 실행 분기는 시험이 부르지 않는다<br>주석 문체: 새 주석 두 줄 직역·의인화·자리 0건 |

### 6.2 마무리 확인 (2026-11-13 재개 세션)

- 전체 래퍼 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104`: batch 16 커밋(`74868ee4`)에서 `GATE_VERIFY_RESULT=green checks=5`. batch 17 뒤 다시 돌린 결과는 PR 본문 확인 기록에 적는다.
- V2·V3: `corepack pnpm test integration_test/acceptance/epic-20261104/task4-copy test/acceptance/epic-20261104/task4-selection-golden` 7/7 통과.
- V4: `haeyo-check.ts` 출력 4줄 — `apps/web/i18n/ko/ui.json` 2(`purchase.devNotice`, batch 9 사유)·`apps/web/i18n/open-step-checkout.json` 2(`openStepContract.deliveryMethod`, 판정 요약 4). `ui.json` 은 이 task 가 고친 출처라 이때 V4 는 미충족이었다. 하네스 결정(6.3)으로 batch 18 이 닫았고 지금 출력은 `open-step-checkout.json` 2줄뿐이다.
- V5: `git diff --name-only origin/epic/epic-20261104...HEAD` 가 허용 경로만 내고 금지 경로 0.
- `verify_reported_tests.py --base f95eac4d`: `REPORTED_TESTS=green diff=17 missing=0`.
- 리뷰(code-reviewer) 남은 확인 사항: `STYLE_RULES_KO` 의 `banned-ai` 가운데 합쇼체 꼴 넷(`뜻입니다`·`로 봅니다`·`형태입니다`·`타고났습니다`)은 해요체 전환 뒤 걸릴 문장이 없다(규칙 값은 ADR 몫이라 바꾸지 않음). 약관 본문 `legal/KR.ko.json` 의 상품 이름(「그룹 상세」·「축별 점수」)과 결제창 주문 이름이 화면 새 이름과 다르다(약관은 범위 밖). 네 해설 페이지 링크의 자간·색 변경은 실화면으로 보지 못했다. `scripts/smoke.mjs` 는 개발 서버로 돌리지 못했다.

### 6.3 결정 기록: V4 와 V5 가 함께 서지 않던 것 (2026-11-13 하네스 수리 결정)

- 하네스 수리 세션 결정: V5 허용 경로의 `scripts/smoke.mjs` 는 그 파일이 쓰는 보조 모듈 `scripts/smoke-lib.mjs` 와 그 단위 시험 `scripts/smoke-lib.test.mjs` 를 함께 뜻한다. `smoke-lib.mjs` 머리 주석이 smoke.mjs 의 순수 함수 모음이라고 밝히고 `DEV_NOTICE` 는 연기 시험의 문장 기대값이다.
- 이 결정대로 `DEV_NOTICE` 를 새 글 앞부분으로 바꾸고 `devNotice` 를 해요체로 고쳐 V4 를 닫았다(batch 18). `DEV_NOTICE` 는 `ui.json` 에서 읽게 하지 않고 글자로 두었다. 시험이 앱 문구에서 픽스처를 읽으므로 두 값이 어긋나면 시험이 먼저 빨개진다. 같은 곳에서 읽게 하면 그 대조가 사라진다.
- 같은 시각 epic root(파스텔 토큰 PR #482)를 이 가지로 들였다. 해설·약관 페이지 홈 링크 클래스 충돌은 이 가지 판(자간 없음, `gold-soft`)을 두었다. 파스텔 판에서도 `gold-soft` 는 진한 강조 글자다. `match-hero.test.ts` 는 눈썹 글을 운영 상수로 읽고 자간은 epic root 판 0.08em 을 따랐다.

### 6.1 결정 기록: 앞 에픽 인수 시험의 낡은 기대값(시험 수정 요청)

- 인수 시험 전체(`corepack pnpm test test/acceptance integration_test/acceptance`)를 cut base(`origin/epic/epic-20261104`, `f95eac4d`)와 이 가지 HEAD 에서 따로 돌려 vitest JSON 리포트의 실패 testcase 이름으로 견줬다. HEAD 에서만 실패하는 것이 51개 파일 65건이다. base 에서만 실패하던 TC-epic-20261104-030 견본·032·033·035 는 HEAD 에서 통과한다. 두 판에서 함께 실패하는 이 에픽 TC(001~029·036·037·040~046 등)는 다른 task 몫이다.
- 65건의 실패 메시지와 시험 support·골든을 읽어 모두 (가) 이 task 가 의도해 바꾼 문장의 옛 기대값으로 판정했다. 진짜 회귀로 보이는 것은 없다. 근거 원문: task 2절 「다른 에픽 시험 맞추기의 비인수 부분」, `context/TASK-4.md` 2절 ADR-0029 「다른 에픽 시험 맞추기」(인수 경로는 QA 소유), brief 5.9 「그룹 화면 문장 — 지금 문장을 해요체·83건 판으로 고친 것」, task N절 「남는 것은 하네스의 시험 수정 경로(`needs_test_fix`)와 TC-034 가 본다」.
- 묶음별 원인: 그룹 정본 제목(`test/acceptance/fortune-calendar/support/group-canonical.ts` 「직장 동료와 궁합 보기」·「직장 그룹 궁합 초대」·「우리 직장 그룹」 → G9 「동료」), 동료 이름표 「나: 동료 N」 → E7 「나 (동료 N)」, 그룹 이번 주·올해 제목(E4~E6), 반응 오프라인 오류 「처리하지 못했어요」 → E8 「저장하지 못했어요」, 시작 표시 「궁합을 시작해요」 → G6, 무료로 「보신 것」 → A15, 해설·법 고지 페이지 머리 브랜드 `CROSSFATE` → H4 로캘 브랜드, ko `birthTimeNotice` 를 그대로 쓰는 렌더 골든(E1).
- 탐침: 정본 넷(`group-canonical.ts` 제목 셋, result-expectation-gap `support/copy.ts` `errorOffline`, epic-20261102 `support/copy.ts` 시작 표시 둘)을 새 값으로 임시로 바꾸고 그 정본을 쓰는 인수 시험 묶음을 돌렸다. 그룹·반응·시작 표시 시험이 첫 문구 대조 뒤의 동작 단언까지 통과했다. 남은 실패 5건은 탐침이 손대지 않은 같은 꼴의 글자 단언(`group-create-area.test.tsx` 의 자체 정본, e2-e3-54-23 `support/copy.ts` `errorOffline`, `page-paid-slot.test.ts` 의 「보신 것」 등)이었다. 탐침은 Edit 로 되돌렸고 작업트리는 깨끗하다. 렌더 골든(HTML·JSON) 다시 뽑기는 탐침하지 않았다.
- 게이트(CIC-0001)는 인수 경로를 돌지 않아 탐침과 무관하게 green 이다.
- 2026-11-13 epic root(`5cde7402`, 파스텔 토큰)를 들이고 batch 18 을 더한 뒤 다시 견줬다. base `5cde7402` 는 1143건 가운데 92건 실패이고 모두 이 에픽 다른 task 몫 TC 다. HEAD `d2def976` 은 149건 실패다. 이 에픽 TC 실패 84건은 base 실패 92건에서 이 task 가 닫은 TC-032·033·035 와 TC-030 견본 1건을 뺀 것과 이름이 같다. HEAD 에서만 실패하는 것은 앞 에픽 인수 시험 65건(fortune-calendar·result-expectation-gap·e2-e3-54-23·epic-20261102·seo-geo-aeo)으로 위 묶음과 건수가 같다.

### 6.4 결정 기록: epic root 재병합 뒤 결과 골든 9개(시험 수정 요청, 2026-11-13)

- 하네스가 PR 가지에 `origin/epic/epic-20261104`(유형 그림 svg 교체가 들어온 판)를 합치다 결과 골든 9개가 충돌했다. 시험 수정 task(PR #492)가 이 가지 위에서 다시 뽑은 판과 epic root 가 따로 바꾼 판이 같은 줄에서 갈렸다. 골든은 QA 소유라 손으로 합치지 않고 epic root 판(`=======` 아래쪽)을 그대로 받아 병합 커밋 `a3708a34` 로 끝냈다. 코드 파일은 충돌이 없었다.
- 받은 골든: `test/acceptance/fortune-calendar/__golden__/{ar,id,ja,th,vi,zh-hans,zh-hant}.result.html`·`result-r-x.closed.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`.
- 두 판의 차이를 `git diff --word-diff=porcelain HEAD^1 HEAD` 로 견줬다. 갈래는 둘뿐이다. (1) epic root 가 바꾼 유형 그림 주소(`stone-bee.webp?v=1f5307ed7f` → `stone-bee.svg?v=bd99a8e23e`) (2) 이 task 가 의도해 바꾼 화면 문장(E1 `birthTimeNotice`, B8 올해 셋째 줄, A15 「보신 것」, A16 `devNotice`, G3·G4 제목, D9 띠 줄, B1·B4·B7·B8 문장, 궁합 안내 「생년월일만」 등). epic root 판은 (2) 가 옛 글이라 이 가지 렌더와 어긋난다.
- 그래서 게이트(CIC-0001)는 green 이지만 그 골든을 쓰는 인수 시험 셋(`test/acceptance/fortune-calendar/golden-non-korean.test.tsx`·`golden-closed-phase.test.tsx`, `test/acceptance/seo-geo-aeo/golden-private.test.ts`)이 red 다. 실패 메시지의 받은 값은 svg 주소와 이 task 새 문장을 함께 담는다.
- 탐침: 비한국어 골든 7개의 `birthTimeNotice` 만 이 task 새 문장으로 임시로 바꾸자 `golden-non-korean.test.tsx` 가 green 이었다. 탐침은 Edit 로 되돌렸다. `result-r-x.closed.html`·`private-result.ko.html` 은 바뀐 문장이 많아 탐침하지 않았고 위 단어 차이로 판정했다.
- 맞는 골든은 epic root 판의 svg 주소에 이 task 새 문장을 얹은 판이다. QA 시험 수정 task 가 이 가지 위에서 다시 뽑으면 된다. 근거 원문은 6.1 과 같다(ADR-0029 「다른 에픽 시험 맞추기」, task N절).

### 6.5 결정 기록: TASK-2 머지 뒤 초대 페이지 골든(시험 수정 요청, 2026-11-13)

- TASK-2(PR #473)가 epic root 에 머지돼 초대 폼 배치(`ux.epic_20261104.06.*` Key, 개인정보 요약 줄, 닉네임 칸을 폼 끝으로)가 들어왔다. 하네스가 그 epic root 를 PR 가지에 합치다 `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 하나가 충돌했다. QA 소유라 epic root 판(`=======` 아래쪽)을 그대로 받아 병합 커밋 `4360a2fa` 로 끝냈다. 받은 판은 `git diff --stat MERGE_HEAD` 가 빈 출력이라 epic root 와 바이트가 같다. 코드 파일은 충돌이 없었다.
- 병합 뒤 게이트 래퍼는 `GATE_VERIFY_RESULT=green checks=5 sha=4360a2fa` 다.
- seo-geo-aeo 인수 시험 117건 가운데 TC-seo-geo-aeo-010 하나만 red 다. 실패한 스냅샷은 셋째(초대, `golden-private.test.ts` 의 `KINDS` 순서)다.
- 원인은 이 task 가 의도해 바꾼 초대 화면 문구다. epic root 골든은 옛 문장(「궁합을 봅니다」「결과 화면에 표시됩니다」, 성별·시간·장소 안내의 합니다체)이고 이 가지의 `apps/web/i18n/ko/ui.json` `invite`·`birthForm` 은 해요체 새 문장이다.
- 탐침: `golden-private.test.ts` 를 `-u` 로 다시 뽑자 바뀐 파일은 초대 골든 하나였고 다시 돌리면 green 이었다. 새 판에는 TASK-2 배치 Key(`ux.epic_20261104.06.invite_form`)가 그대로 있고 문장만 「궁합을 봐요」「결과에 이 이름으로 나와요」로 바뀌었다. 탐침은 epic root 판으로 다시 써 되돌렸다(`git status` 빈 출력).
- 맞는 골든은 TASK-2 배치에 이 task 새 문장을 얹은 판이다. QA 시험 수정 task 가 이 가지 위에서 다시 뽑으면 된다. 근거 원문은 6.1 과 같다.

### 6.6 결정 기록: TASK-10 접힘 안 모양 고침 뒤 유료 안내·비공개 골든(시험 수정 요청, 2026-11-13)

- 하네스가 PR 가지에 `origin/epic/epic-20261104`(`ee5d13ec`, TASK-1·TASK-10 머지 판)를 합치다 QA 골든 셋이 충돌했다: `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html`, `test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html`·`private-result.ko.html`. 충돌 구간마다 epic root 쪽만 남겨 병합 커밋 `9a2fc1de` 로 끝냈다. `git diff --stat MERGE_HEAD` 로 보면 비공개 골든 둘은 epic root 와 바이트가 같고 `paid-slot.unpurchased` 는 충돌 밖 머리 주석 한 줄(이 가지의 TASK-12 병합 기록)만 다르다. 코드 파일은 충돌이 없었다.
- 병합 뒤 게이트 래퍼는 `haeyo.test.ts` 「빈 문자열 칸과 약관 본문 출처는 담지 않는다」 하나로 red 였다. epic root 가 영수증 제공 방법(`RECEIPT_DELIVERY_METHOD_KO`)에 해요체 글을 넣어 「지금 비어 있다」 는 전제 단언이 낡았다. 그 전제 줄만 빼고(`9d9b39c2`) 빈 칸을 목록에서 빼는지 보는 본 단언은 그대로 뒀다. 다시 돌린 래퍼는 `GATE_VERIFY_RESULT=green checks=5 sha=9d9b39c2`.
- V2·V3: `task4-copy`·`task4-selection-golden` 7/7 통과.
- 인수 시험 red 셋: TC-result-expectation-gap-006(유료 상품 안내 글)·008(유료 안내 자리 골든)·TC-seo-geo-aeo-010(비공개 골든). cut base `ee5d13ec` 를 `.worktrees/wt-epic-20261104-TASK-4-base` 에 따로 받아 같은 시험(`test/acceptance/result-expectation-gap`·`integration_test/acceptance/result-expectation-gap`·`golden-private`)을 돌리면 63/63 통과로 셋 모두 green 이다. 이 가지에서만 red 다.
- 원인은 이 task 가 의도해 바꾼 화면 문장이다. 병합 전 이 가지 골든과 epic root 골든을 `git diff --word-diff=porcelain 9a2fc1de^1 9a2fc1de` 로 견주면 갈래가 둘이다. (1) epic root 의 TASK-10 이 바꾼 접힘 안 모양(띠 칸·제한 문장 왼쪽 줄·동의 칸 상자 제거, `font-normal`·`min-h-11` 등) (2) 이 task 의 문장(A15 「본 것」, A16 `devNotice` 해요체, D7 눈썹 「궁합」, E1 `birthTimeNotice`, B 계열 사전 문장, G3·G4 제목, 궁합 안내 「생년월일만」 등). epic root 골든은 (1) 은 새 판이고 (2) 는 옛 글이다.
- 맞는 골든은 epic root 판의 접힘 안 모양에 이 task 새 문장을 얹은 판이다. QA 시험 수정 task 가 이 가지 위에서 다시 뽑으면 된다. 엔지니어 가지에서 다시 뽑으면 범위 위반이라 탐침(`-u`)은 하지 않았고 base 대조와 단어 차이로 판정했다. 근거 원문은 6.1 과 같다.

- 결정 기록 (2026-11-13, 하네스): `test/acceptance/fortune-calendar/support/group-canonical.ts`, `test/acceptance/fortune-calendar/group-create-area.test.tsx`, `integration_test/acceptance/fortune-calendar`, `test/acceptance/fortune-calendar/__golden__`, `integration_test/acceptance/result-expectation-gap`, `test/acceptance/result-expectation-gap/__golden__`, `integration_test/acceptance/e2-e3-54-23/support/copy.ts`, `integration_test/acceptance/epic-20261102/support/copy.ts`, `test/acceptance/epic-20261102/__golden__`, `test/acceptance/seo-geo-aeo/__golden__` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-12(PR #492)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-12 -->

- 결정 기록 (2026-11-13, 하네스): `test/acceptance/fortune-calendar/__golden__/ar.result.html`, `test/acceptance/fortune-calendar/__golden__/id.result.html`, `test/acceptance/fortune-calendar/__golden__/ja.result.html`, `test/acceptance/fortune-calendar/__golden__/th.result.html`, `test/acceptance/fortune-calendar/__golden__/vi.result.html`, `test/acceptance/fortune-calendar/__golden__/zh-hans.result.html`, `test/acceptance/fortune-calendar/__golden__/zh-hant.result.html`, `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-13(PR #494)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-13 -->

- 결정 기록 (2026-11-13, 하네스): `test/acceptance/seo-geo-aeo/__golden__/private-invite.ko.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-15(PR #498)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-15 -->

- 결정 기록 (2026-11-13, 하네스): `test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html`, `integration_test/acceptance/result-expectation-gap`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html`, `test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html` 은 낡았거나 테스트 계획과 달라 이 task 구현 위에서 red 였다. 엔지니어 쓰기 범위 밖이라 이 PR 에서 바꾸지 않았고 QA 시험 수정 task TASK-16(PR #500)가 테스트 계획대로 고쳐 에픽 브랜치에 머지했다. 이 브랜치에 에픽 브랜치를 합쳤고 V 판정은 합친 코드에서 다시 돈 검증 결과를 따른다 <!-- test-fix: TASK-16 -->

### 6.7 S5 되돌림 1회차 (2026-11-14, `feat/epic-20261104-TASK-4-r2`)

- 다시 연 까닭: S5 기기 서명이 TC-epic-20261104-003·034·038 을 fail 로 남겼다. 워커는 Product 의 서명 본문을 읽지 못해 무엇이 틀렸는지 원문을 보지 못했다. TC 원문(`context/TASK-6.md` 9절, `context/TASK-3.md`)으로 이 task 몫을 가렸다. 003(결과·초대 첫 화면 측정)은 TASK-2·5, 038(공유 이미지 그림)은 TASK-3 몫이고 이 task 범위(문구 값·smoke·골든·검사 도구)에 닿는 것은 034 다.
- cut base: `origin/epic/epic-20261104` `8fce5d86`(PR #483 머지 뒤 PR #507 까지).
- TC-034 의 세 갈래를 이 base 에서 다시 쟀다.
  - 앞 에픽 인수 시험: `corepack pnpm test test/acceptance integration_test/acceptance` 전체 한 번은 1128 통과·15 실패였다. 실패 13개 파일(`task2-forms`·`global-launch/env`·`eu-uk-block`·`e2-e3-54-23/task5-result-view`·fortune-calendar 일곱·`reaction-api`·`seo-geo-aeo/sitemap`)은 실패 메시지가 비었고(시간 초과 꼴) 같은 파일만 `--maxWorkers=2` 로 다시 돌리면 13 파일 52건이 모두 통과했다. 병렬 부하에 따른 간헐 실패로 보고 코드 결함으로 세지 않았다.
  - 골든·비인수 시험: 게이트 래퍼 `GATE_VERIFY_RESULT=green checks=5 sha=8fce5d86`(`selection-base.json` 골든 시험 포함).
  - smoke: 문장 기대값을 지금 문구 사본(`apps/web/i18n/ko/ui.json` 등)과 하나씩 대조했다. 어긋난 기대값은 없었고 719줄 하나만 시행 시각에 따라 깨진다. 결제 화면 고지는 `HAEYO_EDITION_LIVE_AT`(2026-12-31 23:00 KST) 뒤 해요체 판으로 넘어가는데 smoke 는 옛 판 끝맺음 「환불할 수 없습니다」 를 글자 그대로 기다린다. 판이 넘어간 뒤 smoke 를 돌리면 `[8-4]` 가 실패한다. 두 판에 함께 남는 구절(`LEGAL_NOTICE_KEEP_KO.withdrawalNotice` 와 같은 「열어보기를 누른 뒤에는 … 단순 변심으로는 환불할 수 없」)까지만 보게 고쳤다.
- 이 워커가 못 한 확인: smoke 는 개발 서버를 띄운 뒤 `node scripts/smoke.mjs <주소>` 로 도는데 무인 권한이 그 명령을 막았다. 그래서 고친 smoke 를 실제 서버에 돌리지 못했다. 서명자가 S5 에서 다시 돌린다.
- 서명 fail 원문이 위 셋 밖(예: `context/TASK-5.md` 8절의 앞 에픽 AC CR 네 건이 아직 승인되지 않아 TC-034 가 원리상 설 수 없는 경우)이면 코드로 풀 일이 아니다. PR 본문 「먼저 볼 곳」에 적었다.

| 시험 | 결과 |
|---|---|
| `corepack pnpm test test/acceptance integration_test/acceptance`(전체 한 번) | 1128 통과 · 15 실패(13 파일, 단독 재실행 52/52 통과) |
| `corepack pnpm exec vitest run <실패 13 파일> --maxWorkers=2` | 13 파일 52건 통과 |
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | green(아래 마지막 래퍼 결과로 갈음) |

### 6.8 S5 되돌림 2회차 (2026-11-14, `feat/epic-20261104-TASK-4-r3`)

- 다시 연 까닭: S5 서명 SGN-epic-20261104-06 이 TC-034 를, SGN-epic-20261104-08 이 TC-047 을 fail 로 남겼다(시험 대상 커밋 `3dd88b7d`). 이번에는 서명 판정 원문(상태 디렉토리 `agent-sign/3dd88b7d…/verdict.json`)을 읽었다.
  - TC-034: 인수 시험 여섯 에픽 1143건 실패 0, 골든 7/7 통과. smoke 만 33/36 이고 실패가 「기능 카드 셋을 보여준다」·「성별을 밝히면 대운이 나온다」·「흐름이 끝까지 진행된다」 셋이다.
  - TC-047: 결과·결제·영수증의 「공유」 단추(`#b4475f` on `#f4e3e7`, 4.23:1)와 결제 match-deep 미리보기 「같을수록 좋은 것」(`#cb7e8f` on `#fff`, 3.03:1)의 대비 미달. 결과·결제 화면 컴포넌트 색이라 이 task 범위(문구 값·smoke·검사 도구, 2절 제외 목록에 결과·궁합·결제 페이지와 컴포넌트) 밖이다. 같은 회차에 함께 다시 열린 TASK-1(결제 화면)·TASK-6(대비 NFR-01) 몫으로 두고 고치지 않았다.
- cut base: `origin/epic/epic-20261104` `3dd88b7d`(서명한 커밋과 같다).
- 개발 서버(`next dev --port 3471`)를 띄워 smoke 를 직접 돌렸다. 고치기 전 32/36 으로 서명의 세 실패를 그대로 재현했고 「궁합: 안내 카드 버튼이 하나 보인다 — 1개」 가 한 번 더 떨어졌다(개수는 1인데 렌더 직후 `isVisible` 이 거짓).
- 실패마다 원인을 가렸다.
  - 기능 카드: 홈 그룹 카드는 `HomeDashboard` 가 `groupOpen`(`isPhaseReleased("group")`, 환경 값 `FORTUNE_CALENDAR_PHASES`)일 때만 그린다. 개발 서버에는 그 값이 없어 카드가 원래 둘이다. smoke 가 서버의 단계 표지를 모른 채 셋을 요구한 낡은 기대값이다. 늘 나오는 개인 운세·궁합 두 카드만 요구하고 그룹 카드 유무는 상세 칸에 적게 고쳤다.
  - 대운: 접힌 구획 목록(result-expectation-gap)의 「10년 단위 흐름」 구획은 십신 문장만 담고 나이 구간 숫자(`N~M세`)를 쓰지 않는다(`server/result-view/result-reading.ts` `luckSentences`). 나이 구간은 상세 리포트 목차에만 있다. 성별이 없으면 이 구획이 아예 없다(smoke `[7]` 이 이미 본다, UX-result-expectation-gap-02). 그래서 「제목이 `luckTitle` 인 구획이 있고 그 본문(제목 버튼 `aria-controls` 가 가리키는 요소)에 글이 있다」 로 바꿨다.
  - 안내 카드 버튼 보임: 세기 전에 버튼이 보일 때까지 5초 기다리게 했다.
  - 흐름 끝: 결제 화면에서 확인 칸을 체크하고 「결제하기」 를 누르면 개발 결제 모드의 `unlockReport` 가 `revalidatePath("/")` 뒤 빈 상태를 돌려주고 화면은 `/match/<id>/checkout` 에 머문다(서버 로그 `unlockReport({}, {})`, 화면에 「여는 중」 단추가 남음). 결제 구획이 궁합 화면 안에 있던 때는 다시 그리기만으로 열린 궁합이 보였는데 결제 화면이 따로 생긴 뒤로 궁합 화면으로 돌려보내는 곳이 없다. 결제 화면 페이지·컴포넌트는 TASK-1 몫이고 V5 가 이 task 의 diff 에서 `app/[locale]/match/**` 를 막는다. smoke 의 기대(산 궁합은 결제 화면이 궁합 화면으로 돌려보낸다)는 맞다고 보고 고치지 않았다.
- 고친 뒤 같은 서버에서 smoke 35/36. 남은 하나가 위 「흐름 끝」 이다.

| 시험 | 결과 |
|---|---|
| `corepack pnpm smoke http://localhost:3471`(고치기 전) | 32/36, 실패 넷(서명 셋 + 안내 카드 버튼 보임) |
| `corepack pnpm smoke http://localhost:3471`(고친 뒤) | 35/36, 실패는 결제 화면 열기 뒤 궁합 화면으로 돌아가지 않는 것 하나(TASK-1 몫) |
| `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/epic-20261104` | PR 본문 확인 기록에 적은 마지막 결과 |

## N. Notes

### N.1 도구 설계

- `findFormalEndings(text)`: HTML 태그(`<b>` 등)를 지운 뒤 `splitFortuneSentences`(`apps/web/server/result-view/fortune-summary.ts`)로 문장을 나눈다. 문장마다 끝 부호(`. ? ! … ~`)·닫는 부호(`" ' ” ’ ) ] 」 』`)·공백을 뗀 끝이 「습니다」·「습니까」·「십시오」 이거나 받침 ㅂ 음절(`(code-0xAC00)%28===17`) 뒤 「니다」·「니까」 이면 `{ sentence, matched }` 를 낸다(「아니다」는 받침이 없어 안 걸린다). 견본: 「환불할 수 없습니다.」·「확인하십시오.」·「이것이 결과입니다.」·「괜찮습니까?」 각 1건 · 「환불할 수 없어요.」·「합니다체 설명을 읽어요.」·「「습니다」 꼴」·「아니다」 0건 · 문장 중간 합쇼체(`좋습니다.</b> 둘 다…`)도 잡는다.
- `listKoreanScreenSentences()`: `{ source, key, text }` 를 낸다. `source` 는 저장소 루트 기준 경로이고 한 값은 쪼개지 않고 통째로 낸다(TASK-6 시험이 통째 글을 찾는다). 모으는 곳: ① `apps/web/i18n/ko/{ui,faq,systems,compares}.json`. ② `apps/web/i18n/{open-step,open-step-checkout,result-layout,result-reaction,result-timing,sale,epic-20261104-result,epic-20261104-forms,epic-20261104-checkout}.json` 의 `ko`(key 는 `ko.` 를 뺀 경로) · `blocked.json` 의 `lang: "ko"` 줄(key `lines[i].text`). `privacy-ga4`·`legal/` 은 모으지 않는다. ③ `HOME_MESSAGES_KO` · `start-intent/messages.ts` ko · `fortune-calendar/messages.ts` · `group-messages.ts`(함수 칸은 견본 인자로 불러 key 에 인자를 적는다). ④ 법 고지: 옛 판 `OPEN_STEP_CHECKOUT_MESSAGES_KO`(source `apps/web/components/open-step/checkout-messages.ts` · key `OPEN_STEP_CHECKOUT_MESSAGES_KO.<칸>`) · 새 판 `CHECKOUT_LEGAL_MESSAGES_HAEYO_KO` · `RECEIPT_WITHDRAWAL_KO` · `RECEIPT_DELIVERY_METHOD_KO`(빈 문자열은 건너뜀). ⑤ narrate: `pack("ko")` 전체를 재귀로 모은 글(source 는 `packages/narrate/src/locales/ko/<파일>.json`)과 `listKoreanResultSentences()` 가운데 틀을 채운 `rendered:` 문장(사전 값과 글이 같은 것은 그 함수가 이미 걸러 사전 쪽으로만 나온다). 빈 문자열은 모두 건너뛴다. 견본 인자가 없는 함수 칸을 만나면 던진다. `source`+`key` 가 같은 것은 한 번만 낸다. import 는 상대 경로로 한다(`@/` 별칭은 평 node 에서 hook 이 있어야 풀린다).
- `LEGAL_BODY_SOURCES`: `["apps/web/i18n/legal/", "apps/web/i18n/privacy-ga4.json", "privacyGa4."]`. 목록은 이 셋에서 아무것도 모으지 않는다. `haeyo-violations.test.ts` 가 `apps/web/i18n/` 아래 JSON 파일마다 「모으는 곳」·`LEGAL_BODY_SOURCES` 중 하나에 드는지(2026-11-13 메인 결정으로 `open-step-checkout.json` 은 「모으는 곳」에 들어가 명시 제외가 없다) 보아 새 문구 파일이 빠지는 것을 막는다.
- `HAEYO_ALLOWLIST`: 옛 판 네 칸(`deliveryMethod`·`withdrawalNotice`·`anyoneOpensNotice`·`consentLabel`)을 두 출처로 적은 8항목(2026-11-13 메인 결정). source `apps/web/components/open-step/checkout-messages.ts` · key `OPEN_STEP_CHECKOUT_MESSAGES_KO.<칸>` 넷과 source `apps/web/i18n/open-step-checkout.json` · key `openStepCheckout.<칸>` 넷이다. reason 은 「법 고지 옛 판, 동의 기록 읽기와 뜻 대조에만 쓰인다」. 그 밖에 넣지 않는다(`openStepContract.deliveryMethod` 는 판정 요약 4).
- `haeyo-check.ts`: stdout 에 위반 `source:key matched` 를 한 줄씩 낸다(허용 목록 제외). 위반이 있으면 종료 1 이다. 출처별 개수 요약은 stderr 로 낸다(V4 는 stdout 줄을 센다). 판정은 `haeyo.ts` 의 순수 함수(`listFormalViolations`)가 한다. 스크립트의 `main(argv, { listSentences })` 는 `{ exitCode, stdout, stderr }` 를 돌려주고 `haeyo-check.test.ts` 가 견본 목록으로 부른다. 직접 실행할 때만 `scripts/ops/alias-hook.mjs` 를 `register` 하고 `haeyo.ts` 는 `main` 안에서 동적으로 가져온다. `dump-selection.ts` 도 같은 꼴로 hook 을 걸었다(리스크 1 이 실제로 났다: hook 없이 `result-view/result-reading` 해석에서 멈췄다).
- `findInvestmentAdvice`: 문장에 `assets` 하나 이상과 `adviceTerms` 하나 이상이 함께 들면 true 다(부분 문자열 비교). TC-032 목록 24개를 그대로 쓰고 낱말 경계를 더하지 않는다. 현재 사전의 오탐은 0건임을 단위 시험이 확인한다(자산 낱말이 든 문장은 `match.json` 의 「주식 얘기를 꺼내는 사이예요」 하나이고 권유 표현은 없다).
- `listMoneySentences()`: source 둘. `result-money` 는 `pack("ko").domains.copy.B` 전체 글과 픽스처 입력별 재물 구획(`DOMAIN_SECTION_IDS.B`) 문장이다. `paid-report-money` 는 `luckReport.json` 의 `details.*.wealth`·`childWealth` 와 `matchReport.json` 의 돈 쓰는 기준 항목 문장이다. 열 이름은 구현자가 `buildLuckReport`·`matchScenes` 를 읽어 확정하고 둘 다 1개 이상인지는 시험이 고정한다.
- `diffSelectionSnapshots(before, after)`: 두 입력이 모두 `snapshots` 칸을 가진 객체(골든 파일 통째)면 `snapshots` 와 `referenceTime` 만 견준다(`baseCommit` 등 머리 칸은 무시). 아니면 입력 자체를 견준다(TC-033 시험은 `.snapshots` 를 넘긴다). 재귀로 걸으며 값이 다른 말단마다 `{ path, field, before, after }` 를 낸다. 경로가 `...texts[i]` 꼴(부모 키 `texts` · 말단 문자열)이면 `'text'` 이고 그 밖과 배열 길이·키 집합 차이는 `'other'` 다.

### N.2 83건 표

「배치」 열은 3절 batch 번호다. 「명세 이김」 은 승인된 화면 명세가 정한 글을 이름 그대로 두고 그 밖 변형만 고친다는 뜻이다. 새 문장은 값 초안이고 시험이 AGENTS.md 「사용자 노출 문구」·`korean-style` 규칙에 걸면 구현자가 다듬는다.

| 행 | 배치 | 새 문장 초안·결정 |
|---|---|---|
| A1 | 7 | `birth.lead` 「생년월일만 있으면 돼요. 가입은 필요 없어요.」 |
| A2 | 7 | `birth.hints` 「…결과가 나와요.」 / 「<b>태어난 시간</b>까지 넣으면 풀이가 더 자세해져요.」 / 「<b>성별</b>을 고르면 10년마다 바뀌는 운까지 볼 수 있어요.」 |
| A3 | 7 · 법 검토 | `birth.privacyNote` 끝맺음만 「써요」·「보관해요」. 사실과 순서는 유지(F1 과 함께) |
| A4 | 7 | 「결과에 이 이름으로 나와요」 |
| A5 | 7 | `genderNote` 「10년마다 바뀌는 운은 남녀가 반대 방향으로 세어요. 고르지 않으면 그 부분만 빼고 봐요.」 / `genderReportNote` 「인생 흐름 상세 리포트는 성별을 골라야 열려요. 지금 안 골라도 …나중에 고를 수 있어요.」 |
| A6 | 7 | `timeNote` 「시간을 모르면 풀이 일부가 빠져요.」 / `cityEmpty` 「찾는 도시가 없어요. 가까운 큰 도시를 골라 주세요.」 / `placeNote` 「…시차와 서머타임까지 따져서 계산해요. 목록에 없으면 …골라 주세요.」 |
| A7 | 7 | 오류 8칸은 뜻 그대로 끝맺음만. `badDate` 「생년월일을 숫자 여덟 자리로 넣어 주세요.」 · `noLeapMonth` 「그해 그 달에는 윤달이 없어요. 윤달 표시를 풀고 다시 넣어 주세요.」 · `badInvite` 「초대 링크가 맞지 않아요. 링크를 다시 확인해 주세요.」 · `underAge` 「…이용할 수 없어요. …정보는 받지 않아요.」 · 나머지는 「…예요」 꼴 |
| A8 | 4 | 「재미로 보는 운세예요. 점이 맞는지는 누구도 증명할 수 없어요.」 / 「풀이마다 어느 전통 해석에서 나왔는지 적어 뒀어요.」(오락 목적 안내 뜻 유지) |
| A9 | 7 | `notFound.body` 끝 「…지워져요.」 |
| A10 | 4 | `home.matchTitle` 「연인 궁합도 볼 수 있어요」 |
| A11 | 9 | `invite.title` 「{who:과}의 궁합을 봐요」 · `howTitle` 「이렇게 봐요」 · `howItems` 「<b>앞에 나서는 성향은 서로 달라야 편해요.</b> 둘 다 나서면 부딪히고 둘 다 물러서면 아무것도 못 정해요.」 / 「<b>돈 쓰는 기준과 생활 리듬은 같아야 편해요.</b> 어긋나면 매번 다퉈요.」 |
| A12 | 9 | `howNote` 끝 「…결과에 적어 뒀어요.」 |
| A13 | 9 | 「초대받았다면 여기에 내 생년월일을 넣어 주세요. 초대한 사람도 같은 궁합 결과를 볼 수 있어요.」 |
| A14 | 9 | 「이 링크를 받은 사람이 생년월일을 넣으면 둘의 궁합이 나와요.」(G8 포함) |
| A15 | 9 | `paywall.freeAlready` 「무료로 이미 본 것」 |
| A16 | 9 | `premium.unsettled` 「…돈을 받지 않았어요」 · `purchase.devNotice` 「아직 결제 수단을 연결하지 않았어요. 지금은 돈을 받지 않고 열어 드려요.」 |
| A17 | 8 | `yes` 「맞아요」 · `no` 「아니에요」 · `saved` 「저장했어요」(E8 과 함께) |
| A18 | 9 | `og.resultFooter` 「생년월일로 본 내 운세예요」 · `og.matchFooter` 「생년월일로 본 우리 둘의 궁합이에요」(체계 나열을 뺀다) |
| A19 | 9 · 법 검토 | `legalPage.businessPending` 끝맺음만 「마치지 않았어요」·「열어 드려요」·「적어요」 |
| A20 | 10 | 결제 안내 본문 끝맺음만 해요체: 「…문의하면 결제 금액 전액을 환불해 드려요. …환불할 수 없어요.」 · 「…동의해요」. 조건과 기한은 불변이고 `. ` 문장 구분을 유지한다(`splitWithdrawalNotice` 호환) |
| A21 | 4 | `home.metaDescription` 끝 「가입 없이 무료로 확인해 보세요.」 · `siteDescription` 은 C7 |
| A22 | 7 | `errors.notOwner` 「…여기서는 지울 수 없어요. …요청해 주세요.」 |
| B1 | 13 | B 부정 제목 「남들 쓸 때 안 쓰는 사람이에요.」 / C 부정 「사귀자는 말이 나오기까지 몇 달이 걸려요.」 / E 긍정 「동창회에 가면 나만 늦은 것 같은 서른을 보내요.」(copy 첫 문장과 겹치지 않게) |
| B2 | 13 | B 긍정 제목 「버는 달과 못 버는 달이 크게 갈리는 편이에요.」 |
| B3 | 13 | B 부정 points[2] 「남들 다 한다는 재테크는 늘 한발 늦게 들어가요.」 |
| B4 | 13 | E 부정 제목 「스물다섯 즈음엔 이미 월급을 받고 있는 편이에요.」 |
| B5 | 13 | D 긍정 제목 「새 일을 맡은 첫 달에 제일 잘하는 사람이에요.」 · copy 끝의 같은 구절은 빼서 겹침을 없앤다 |
| B6 | 13 | E 긍정 points[2] 「몇 년 해 온 일이 한 해에 몰아서 인정받는 일이 생겨요.」 |
| B7 | 13 | 정재 life 「출퇴근 시간이 일정한 날이 이어져요.」 · decade 「큰일 없이 비슷한 날이 이어져요. 이때 모은 돈이 나중에 목돈이 돼요.」 |
| B8 | 13 | 편관 life 「맡은 일이 남보다 많은 편이에요. 주말에도 일 생각을 해요.」 · decade 「할 일은 늘고 기댈 사람은 줄어요. 혼자 처리한 일 목록을 적어 두면 다음 이직 때 쓸모가 있어요.」 · year 끝 「…맡은 일 목록에서 달마다 하나씩 지워 가세요.」 |
| B9 | 13 | plain decade 「이직이나 이사 같은 큰 변화 없이 10년이 지나가요.」 |
| B10 | 14 | `summaryNoStrength` 끝 「…정해 두면 같은 일로 두 번 싸우지 않아요.」 · `summaryHigh` 끝 「…미리 얘기해 두면 돼요.」 |
| B11 | 14 | A1 긍정 제목 「모임에 빠지면 "오늘 누구 안 왔지?" 소리가 나오는 사람이에요.」 |
| B12 | 8 | `result.cautionsIntro` 「같은 사람인데 상황마다 반대로 움직이는 모습이에요.」 |
| C1 | 4 | `introTitle` 「생년월일로 보는 내 성격, 연애, 돈 이야기」 |
| C2 | 4 | `cards.personal.desc` 「성격부터 연애·일·돈까지 무료로 봐요」 · `leadBody` 의 「겹쳐 봐요」 → 「견줘 봐요」(D4) |
| C3 | 4 | 섹션 삭제는 TASK-3 파일(`page.tsx`)이라 값만: `whyTitle` 「같이 보면 뭐가 달라지나요」 · `why` 한 줄 「사주가 못 보는 건 별자리가 채우고 별자리가 못 보는 건 사주가 채워요.」(F2 포함) |
| C4 | 4 | `systemsTitle` 「무엇으로 보나요」 · `systemsIntro` 「네 가지 모두 생년월일로 계산해요.」(D1 포함) |
| C5 | 4 | `home.match` 한 문단 「링크를 보내면 상대는 생년월일만 넣으면 돼요. 둘이 어디서 잘 맞고 어디서 부딪히는지 1,000원에 볼 수 있어요. 한 사람만 결제해도 둘 다 봐요.」 |
| C6 | 8 | `howBody` 「사주·태국 점성술·서양 점성술·수비학을 따로 계산해서 견줘 봤어요.」(뒤 문장 삭제) |
| C7 | 4 | `siteDescription` 「생년월일로 성격, 연애, 일, 돈을 무료로 봐요. 사주·점성술·수비학을 함께 계산해요.」 |
| C8 | 5 | `typePage.note` 「같은 {name} 유형이라도 생년월일마다 연애·돈 풀이가 달라져요. 내 생년월일로 확인해 보세요.」 |
| D1~D4 | 4 · 7 | D1 은 C4 · D2 는 A1 · D3 는 A2 와 A6 · D4 는 C2 와 같다 |
| D5 | 10 · 11 | 「축별 점수」 → 「일하는 방식 점수」 · 「축별 풀이」 → 「일하는 방식 풀이」(`GROUP_DEEP_TITLES_KO` · 그룹 상세 설명 · `JOIN_VISIBILITY_NOTICE_KO` · `tipsIntro`) |
| D6 | 10 | `year-deep` 설명 「그해 운세를 달마다 풀어 쓴 자세한 풀이가 담겨요.」 |
| D7 | 9 | `invite.eyebrow`·`match.eyebrow` 「궁합」 |
| D8 | 5 | `systems.json` usage 넷에서 「열아홉 가지 판단 항목」·「열일곱 가지」 같은 개수를 빼고 「성격, 연애, 일, 돈, 시기 풀이에 모두 쓰여요」 꼴로 쓴다. 서양 점성술은 「…시기 풀이에서는 빠져요」 로 남긴다 |
| D9 | 8 | `fortune.thaiZodiac` 「태국식으로 본 띠」(불기 연도는 뺀다. 호출부의 `{year}` 인자는 남아도 무해하다) |
| E1 | 8 | `birthTimeNotice` 「태어난 시간을 넣지 않아서 시간이 있어야 나오는 풀이는 뺐어요.」(판정 요약 2) |
| E2 | 8 | 명세 이김: 고치지 않는다. brief UX-03 「머리」 줄이 「닉네임이 없으면 지금 제목 문장 그대로」 라 `result.title` 을 「생년월일로 본 나의 운세」 로 둔다(batch 8 에서 「내 운세」 로 바꿨다가 되돌림). 83건 대조에서 이 행은 남고 TASK-6 이 명세와 함께 판정한다 |
| E3 | 8 | `placeLabel` 「태어난 곳」 |
| E4 | 10 · 11 | 「이번 주 상세」 → 「이번 주 자세한 풀이」 · 「올해 상세」 → 「올해 자세한 풀이」 · 「내 기준 그룹 상세」 → 「동료별 자세한 풀이」 |
| E5 | 10 | `pastHeading`: 올해는 「지난해 풀이」 · 이번 주는 「지난 주 자세한 풀이」 |
| E6 | 10 | 「{year}년 운세」 · 「{year}년 자세한 풀이」 |
| E7 | 11 | `selfLabel` 「나 (동료 N)」 · `peersHeading` 「나와 동료들 궁합」 · `deepTitle` 「동료별 자세한 풀이」 |
| E8 | 8 | `processing` 「저장하는 중…」 · `errorServer` 「저장하지 못했어요. 다시 눌러 주세요.」 · `errorOffline` 「…저장하지 못했어요. 연결을 확인하고 다시 눌러 주세요.」 |
| E9 | 9 | `match.heroEyebrow` 「두 사람 성향」(smoke 4곳은 batch 12 에서 JSON 값으로) |
| E10 | 9 | `tryThis` 「이렇게 해 보세요」 |
| F1 | 7 · 법 검토 | 마지막 문장 「다른 사람의 생년월일을 넣을 때는 그 사람에게 먼저 허락을 받아 주세요.」(판정 요약 5) |
| F2 | 4 | C3 과 같다 |
| F3 | 9 | `invite.lead` 「생년월일만 넣으면 궁합이 나와요. 가입은 필요 없어요.」(가격은 결제 칸에서 한 번만) |
| F4 | 9 | `share.match.note` 「…생년월일을 다시 넣으면 새 궁합이라 다시 결제해야 해요.」(smoke 「다시 결제해야 해요」 유지) |
| F5 | 4 | faq 성별 답 「10년마다 바뀌는 운(대운)은 남녀가 세는 방향이 반대예요. 그래서 성별을 알아야 계산할 수 있어요. 고르지 않으면 그 부분만 빼고 봐요.」 |
| F6 | 11 | `JOIN_VISIBILITY_NOTICE_KO` 「들어오면 동료들도 나와의 점수와 올해 한 줄을 봐요. 자세한 풀이를 산 동료는 일하는 방식 풀이까지 봐요.」 |
| G1 | 4 · 5 · 7 | 시작 버튼 「무료로 내 운세 보기」 로 통일(`home.ctaBottom`·`cta`·`footer.birth`·`notFound.birth`·`systemPage.cta`·`comparePage.cta`·`typePage.cta`). 폼 제출 `birth.submit` 「내 운세 보기」 는 명세 그대로 |
| G2 | 4 · 13 | 명세 이김: 「성격 설명」 으로 통일. `home.what[0].title`·`domains.json` A 제목 두 곳의 「타고난 성격」 을 「성격 설명」 으로 |
| G3 | 8 | `fortune.lifeTitle` 「인생 흐름」 · `luckTitle` 「10년 단위 흐름」 · `home.what` 의 「인생의 흐름」 → 「인생 흐름」 · `result.thisYear` 「올해의 운세」. fortune-calendar 연 상세 제목은 83건 밖이라 안 바꾼다 |
| G4 | 8 | `cautionsTitle` 「조심할 때」 · `luckyTitle` 「행운의 색·방향·숫자」. `howSummary` 는 명세 글이라 그대로 |
| G5 | 7 · 9 | 명세 이김: 「인생 흐름 상세 리포트」 하나. `premium.luckTitle` 과 `genderReportNote`(A5)를 맞춘다. `products.json`·`sale.json` 은 그대로 |
| G6 | 7 | 명세 이김: 결과 버튼 「궁합 보러 가기」 · 초대 제출 「궁합 보기」 유지. `start-intent` 「궁합을 시작해요」 → 「궁합 보기를 시작해요」 |
| G7 | 10 · 11 | 명세 이김: 결제 화면 「결제하기」 유지. 구매 진입 버튼 「…구매하기 · 1,000원」 → 「1,000원 결제하기」 |
| G8 | 4 · 7 · 8 · 9 | 「생일」 → 「생년월일」(`matchCtaNote`·`share.shareText`·`share.match.shareText`·`inviteLink.body`·`loading` 두 줄·faq) |
| G9 | 4 · 11 | 대상 「동료」 하나: 홈 그룹 카드 설명 「동료와 초대 링크 하나로 함께 봐요」(카드 이름 「그룹 운세」 는 smoke 가 써서 유지) · `GROUP_AREA` 제목 「동료 궁합 보기」 · `JOIN` 제목 「동료 궁합 초대」 · `GROUP_PAGE` 제목 「우리 동료 그룹」 |
| H1 | TASK-2 | 생년월일 `STEP 1`(`birth/page.tsx`). TASK-6 이 TC-031 로 닫는다 |
| H2 | TASK-3 | 홈 `CROSSFATE`(`[locale]/page.tsx`) |
| H3 | TASK-5 | 결과 `CROSSFATE`(`result/[id]/page.tsx`) |
| H4a~d | 6 | `ui.meta.brand`(영어 「Crossfate」). `tracking` 클래스가 한글에서 어색하면 그 네 파일 안에서만 조정한다 |

### N.3 해요체 위반 전수 목록을 얻는 방법

1. batch 1 에서 도구를 만든 뒤 `corepack pnpm exec node apps/web/scripts/qa/haeyo-check.ts > /tmp/haeyo-before.txt 2> /tmp/haeyo-before.err` 로 목록을 뽑는다(커밋하지 않는다). 출처별 개수를 6절 batch 1 칸에 적는다. Grep 으로 어림한 줄 수(오탐 포함)는 `ui.json` 34 · `fortune-calendar/messages.ts` 13 · `axes.json` 19 · `profile.json` 1 · `blocked.json` 1 · 옛 판 법 고지 4(허용 목록)다.
2. 출처와 batch 의 짝은 3절 batch 4~14 의 포함 파일이다.
3. 각 batch 끝에 다시 돌려 그 batch 출처 줄이 0 인지 본다. `haeyo-violations.test.ts` 는 다음 출처를 뺀 나머지의 위반 0 을 단언한다: `apps/web/i18n/epic-20261104-` · `legal-editions.ts` · `lib/receipt.ts`(TASK-1·2·5 몫). 이 접두 목록은 시험 파일 맨 위 상수 하나이고 TASK-6 이 비운다.
4. 허용 목록은 법 고지 옛 판 네 칸뿐이다(N.1). 새로 넣을 글이 생기면 그 글을 고친다. 법 고지라서 못 고치면 PR 본문에 적고 S3 승인을 다시 받는다.

### N.4 깨진 글자 단언 시험을 고치는 규칙

- 기준은 「이 PR 이 바꾼 문장을 글자 그대로 단언하는가」다. 게이트 첫 실패 출력과 Grep 으로 batch 마다 찾고 시험 이름·흐름·단언 개수는 두고 기대값만 고친다.
- 고정 문구 단언은 (가) 운영 상수나 사전 값을 import 해 같은 칸과 견주거나 (나) 연도·날짜 같은 보간 값이 든 부분 문자열만 단언한다. 문구 정본은 TC-030·031 이 지키므로 시험에 새 문장을 다시 적지 않는다. 구조 단언(칸이 비지 않았다·키 집합 등)은 남기고 단언을 지워서 green 을 만들지 않는다.
- `korean-style.test.ts`·`narrate.test.ts` 같은 문체 시험이 새 문장에서 걸리면 문장을 고친다(금지어 `체계`·`다만`·`이 유형` 등과 연결어미 뒤 쉼표 금지). 인수 시험 경로는 읽기만 하고 글자 단언이 red 가 되면 PR 본문에 파일과 줄을 적는다.

### N.5 smoke.mjs 규칙

- 파일 위쪽에서 `import koUi from "../apps/web/i18n/ko/ui.json" with { type: "json" }` 와 `result-layout.json` 을 읽어 바뀐 문장 기대값(`home.matchTitle`·`errors.badDate`·`errors.underAge`·`purchase.devNotice`·`fortune.lifeTitle`·`fortune.luckTitle`·`birthTimeNotice`·`paywall.freeAlready`·`match.heroEyebrow` 등)을 거기서 가져다 쓴다. 비교는 `includes(값)` 이다.
- 결제 법 고지(646행 「…단순 변심으로는 환불할 수 없습니다」)는 TASK-1 이 정하는 판에 달려 있어 건드리지 않고 PR 본문에 적는다. 결과·결제 화면 구조가 다른 task 에서 바뀌어 흐름이 어긋나도 문장 기대값만 맞춘다. `scripts/smoke-lib.mjs` 는 V5 경로 밖이라 건드리지 않는다.
