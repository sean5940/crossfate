<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-15
last-reviewed: 2026-11-15
status: draft
epic-key: type-intro-pages-32
task-id: TASK-1
input-docs:
  - .planning/epics/type-intro-pages-32/brief.md
  - .planning/epics/type-intro-pages-32/tasks/TASK-1.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 유형 계산을 날짜 범위에 돌려 네 체계 값과 생년월일 예시를 뽑은 생성 파일과 32 유형 문구를 만들고, 한국어 유형 페이지를 네 체계 절·예시·FAQ·버튼 셋·메타·이벤트로 다시 그린다

## 판정 요약

- 만드는 것: (1) 65,745 입력(1950~2009 × 성별 셋)에 `computeAxes` 를 돌려 유형별 네 체계 값 비율·끌림 값·예시를 뽑는 스크립트와 생성 JSON. (2) 32 유형 문구(풀이 넷·FAQ 둘)와 검사기. (3) 한국어 유형 페이지의 네 체계 절·예시 절·펼친 FAQ·버튼 셋·제목과 설명 메타·`type_page_view`·`type_cta_click`. 영어판은 그대로다.
- 지금 판정할 것(설계 원문과 다르게 가거나 설계가 말하지 않은 결정):
  - D1 고정 문구 넷(`systemsHeading`·`systemsLead`·`exampleHeading`·`exampleLead`)의 `이 유형` 이 `conventionsCopyCheck()` 의 AI 투 목록(`docs/conventions.md` 7절)에 걸린다. ADR-0032 2.2 는 UI 고정 문구도 그 검사에 돌리라 하고 UX 명세는 글자 그대로 두라 해서 부딪힌다. 고정 문구는 바꾸지 않는다. `type page copy ui` 가 `typeKey` 가 null 인 단위에서 사유 `AI 투 표현: 이 유형` 하나만 건너뛰고 건너뛴 사유가 그 하나뿐임을 시험이 못 박는다. 32 유형 문구·제목·설명은 예외 없이 검사한다. 시안 FAQ 질문 2(「물병자리면 모두 이 유형인가요?」)도 걸리므로 시안을 옮기지 않는다. Product 가 고정 문구나 검사기를 고치면 예외를 뺀다.
  - D2 `typePageTitle` 은 ADR 6절 주석대로 뒷붙이 앞 꼴이다. 한국어 레이아웃에 `title.template` 이 없어(TASK-0a 확인 (마)) `generateMetadata` 와 `publicPageTitle(type, ko)` 가 같은 식 `${typePageTitle(k)}${ui.meta.titleSuffix}`(` - 교차운세`)로 붙인다. 그래야 화면 제목과 `llms.txt` 링크 글이 같다. TC-004 의 `resolvedTitle` 은 template 이 없으면 `title` 그대로라 단언이 같다.
  - D3 다섯 절 뒤 안내 카드에서 옛 버튼(`무료로 내 운세 보기`)만 한국어에서 지우고 안내 문장 `ui.typePage.note` 는 남긴다(설계가 카드 문장을 말하지 않았다). 영어판은 카드와 버튼이 그대로다.
  - D4 `TypeCtaLink` 는 6절 시그니처에 `children`(버튼 글)을 더한다. 클라이언트 컴포넌트가 `type-pages.ko.ts` 를 import 하면 32 유형 문구가 브라우저 번들에 실린다. 글은 서버 쪽이 `TYPE_PAGE_UI_COPY_KO.ctaLabel` 로 넘긴다.
  - D5 `validateTypePageCopy` 에 규칙 하나를 더한다. 값 이름을 가린 풀이가 같은 체계의 다른 유형과 같으면 위반이다(같은 틀 복사를 게이트에서 잡는다, AC-001). 값 이름 뒤 조사를 받침과 견주는 시험 `type page copy josa` 도 더한다(`AGENTS.md` 「문구 버그」 규칙).
  - D6 `typePageCopyViolations(copy, check)` 는 `check` 를 생략하면 던진다. 기본값 `conventionsCopyCheck()` 는 `node:fs` 를 써서 Workers 번들에 드는 이 모듈이 import 할 수 없다.
  - D7 6절 목록 밖 파일 하나를 고친다. `server/seo/page-json-ld.ts` 에 FAQPage 블록 도우미 `faqJsonLdBlock` 을 더한다(홈 밖 페이지가 쓸 자리가 없다).
  - D8 (batch 11~14 구현 중 UX 요지 대조) `cta_systems` 테두리 버튼은 UX 요지 4.1 「테두리 버튼(높이 44)」 과 DESIGN.md 의 테두리 버튼(line 1px)과 달리 A5 대로 muted 1px 테두리(card 위 5.87:1)에 알약 반경·14px 600 이다. line 테두리는 바탕과 1.20:1 이라 같은 행동의 낮춘 버튼이 버튼으로 안 읽힐 수 있다. 배치 순서와 Key 는 UX 요지와 같다.
  - D9 (리뷰 차단 지적) `chooseLeading` 은 끌림 1.25 이상 값이 없으면 끌림이 가장 큰 값 하나를 대신 고르는데(약한 값 12칸, 11유형: 사주 11·서양 1) 문구가 그 약한 값을 "눈에 띄게 많이"처럼 통계보다 세게 말했다. `validateTypePageCopy` 에 규칙을 더한다. 끌림 1.25 미만인 끌린 값이 있으면 그 체계 풀이와 그 값을 말하는 FAQ 답에 `STRONG_CLAIM_WORDS`(눈에 띄게·가장 눈에 띄·두드러지·훨씬·가장 자주·가장 많이·가장 앞서·압도적·대부분·월등·단연)가 없어야 한다. 근거는 통계 칸(`systems[체계]` 의 `lift`)이고 이 규칙은 그 값이 있을 때만 약하다고 본다. 약한 값은 "조금 더 자주"로 낮추고 1.5 아래 값도 "눈에 띄게" 대신 "더 자주"로 쓴다. 나쁜 점은 낱말 목록이라 낱말을 바꿔 쓰면 못 잡는다는 것이다. 새 낱말이 보이면 목록에 더한다.
- 남은 위험: (1) 생성 스크립트를 `node` 로 직접 돌리는 길이 모듈 해석에서 막힐 수 있다(폴백은 3절 「생성 순서」 5번). (2) 문구 32쪽은 검사기가 형식·금지어·값 이름·상이성만 잡고 글맛은 사람이 읽어야 한다. (3) seo-geo-aeo 한국어 유형 본문 골든 32개가 의도대로 바뀌어 실패한다(QA 소유라 고치지 않고 개수만 PR 본문에 적는다). D1 이 있어 PR 은 draft 로 보낸다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 1. 가정·전제

- A1 컨테이너: 새 화면이 아니라 기존 라우트 `/[locale]/type/[slug]` 에 절을 더한다. 모달·바텀시트·탭·접힘은 배제한다. 서버 렌더 HTML 의 FAQ 와 FAQPage JSON-LD 가 순서까지 같아야 하고(AC-003) 체계 낱말을 첫 응답 HTML 에서 읽어야 한다(AC-001·004).
- A2 값 읽기: 사주 `computeSajuBirth(input).raw.day.stem`(한글 천간 → `gap`…`gye`), 서양 `computeWestern(input).raw.sun.sign.index`(0~11 → `SYSTEM_VALUE_IDS.western`), 수비학 `String(computeNumerologyBirth(input).raw.lifePath.n)`, 태국 `computeThai(input).raw.day.key`(`wedNight` 는 `wed` 로 접는다). 표 밖 값이면 던진다. 근거는 `impl/TASK-0a.md` 확인 기록 (가).
- A3 예시 줄: `formatTypeExampleLine` 은 `YYYY년 M월 D일생` 뒤에 성별이 있으면 ` 여성`·` 남성`(`TYPE_PAGE_UI_COPY_KO`)을 붙이고 월·일에 0 을 채우지 않는다. `parseTypeExampleLine` 은 공백을 접고 `^(\d{4})년 (\d{1,2})월 (\d{1,2})일생(?: (여성|남성))?$` 로 읽어 날짜를 두 자리로 채운다. 꼴이 아니거나 없는 날짜(2월 30일)면 던진다. `exampleBirthInput` 은 `{ date }` 또는 `{ date, gender }` 만 낸다.
- A4 페이지 순서(한국어만): 머리·그림·`h1`·소개·장면·`shownAs` → `TypeCtaLink(top)` → `TypeSystemsSection` → `TypeSystemsCta` → `TypeExamplesSection`(예시가 있을 때만) → 기존 다섯 절 → 안내 카드(D3) → `TypeFaqSection` → `TypeCtaLink(bottom)` → 기존 다른 유형 링크 → `TypeIndexLink`(TASK-0a 줄 그대로) → 레이아웃 푸터의 재미용 고지. `h1` 에 한국어에서만 `data-ux-key=pageTitle` 을 단다. 네 체계 절과 `cta_systems` 사이에는 Key 없는 안내 `p` 밖의 요소를 두지 않는다.
- A5 `TypeCtaLink`: `HomeCardLink.tsx` 를 본보기로 `a` 요소를 쓴다. 일반 클릭(`button 0`·보조 키 없음)은 `preventDefault` 뒤 `trackEventThen("type_cta_click", { type_key, cta_position }, () => location.assign(href))`. ctrl·meta·shift·alt 클릭은 `trackEvent` 만 부르고 기본 동작을 막지 않는다. 가운데 단추는 `auxclick` 으로 오므로 `onAuxClick` 에서 `trackEvent` 만 부른다. `href` 는 서버가 `birthInputPath("ko")` 로 넘긴다. 주 버튼은 `components/ui.ts` 의 `buttonPrimary`(높이 56)를 쓰고 테두리 버튼은 `min-h-11`(44)·`border-[var(--color-muted)]`(`brief.md` 4.5 「조용한 버튼」)다. `card` 계열 문자열을 그대로 적지 않는다(`lib/__tests__/uiTokens.test.ts`).
- A6 시각 값은 `brief.md` 4.1·4.4·4.5 를 따른다. 소절은 상자·아이콘·체계별 색 없이 위아래 `line` 실선 사이 한 줄 묶음이다. 체계 이름은 `h3` 17px 700 제목 서체, 값 이름은 16px 700 `gold-soft`, 풀이는 16px 이다. 예시 줄은 16px 700 위아래 line, FAQ 질문 `h3` 은 16px 700 이다. 새 문단은 `break-keep` 이다. 화면 batch 의 impl-worker 에는 `design_md` 로 `brief.md` 의 「4.5 프로젝트 DESIGN.md」 절(워크트리에 별도 `DESIGN.md` 는 없다)을 넘긴다.
- A7 FAQ: `faqItemsFor(page, "ko")` 가 `page.kind === "type"` 이고 `page.paths.get("ko")` 가 있으면 `typeFaqItems(typeKeyForSlug(page.slug))` 를 낸다. 페이지는 이 반환값 하나를 `TypeFaqSection` 과 `faqJsonLdBlock` 에 넘긴다. FAQPage 블록은 `isIndexingReleased()` 일 때만 나가는 홈 규칙을 따른다.
- A8 인수 시험(`integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts`·`test/acceptance/type-intro-pages-32/task1-events.test.tsx`)은 읽기만 한다. 이 시험은 `TypeCtaLink` 를 직접 부르지 않고 페이지를 렌더한다. 재미용 고지는 `support/render.ts` 의 `renderKoPageInLayout` 이 레이아웃 안에서 렌더해 본다.

## 2. 영향 파일

새 파일의 상위 디렉터리와 고치는 파일은 Glob·Read 로 실재를 확인했다. qmd(codebase)는 이 워크트리를 색인하지 않아 0건이라 출처는 모두 `read` 다. 경로의 `apps/web/` 는 줄여 적는다.

| 파일 | 변경 종류 | 사유 | 출처 |
|---|---|---|---|
| `apps/web/server/type-pages/system-values.ts` | 수정 | `systemValuesOf` | read |
| `apps/web/server/type-pages/type-profiles.ts` | 수정 | 스캔·끌림·집계·직렬화·`typeProfile`·예시 줄 함수 | read |
| `apps/web/server/type-pages/type-page-content.ts` | 수정 | 스텁 일곱 함수 | read |
| `apps/web/content/type-pages/type-pages.ko.ts` | 수정 | `TYPE_PAGE_COPY_KO` 32 유형(`TYPE_PAGE_UI_COPY_KO` 는 그대로) | read |
| `apps/web/content/type-pages/type-system-profiles.generated.json` | 수정(생성물) | 스크립트가 쓴다. 손으로 고치지 않는다 | read |
| `apps/web/scripts/content/build-type-profiles.ts` | 수정 | 생성·`--check`·`weak_system` | read |
| `apps/web/components/type-pages/TypeCtaLink.tsx` | 수정 (화면) | 클릭 이벤트 뒤 이동 | read |
| `apps/web/components/type-pages/TypeSystemsSection.tsx` | 수정 (화면) | 네 체계 절 | read |
| `apps/web/components/type-pages/TypeSystemsCta.tsx` | 수정 (화면) | 안내 한 줄 + 테두리 버튼 | read |
| `apps/web/components/type-pages/TypeExamplesSection.tsx` | 수정 (화면) | 예시 절(비면 `null`) | read |
| `apps/web/components/type-pages/TypeFaqSection.tsx` | 수정 (화면) | 펼친 FAQ 절 | read |
| `apps/web/app/[locale]/type/[slug]/page.tsx` | 수정 (화면) | 한국어 재배치·옛 버튼 삭제·메타·FAQ·이벤트 | read |
| `apps/web/server/seo/faq-items.ts` | 수정 | `faqItemsFor` 의 `type` 갈래 | read |
| `apps/web/server/seo/page-json-ld.ts` | 수정 | `faqJsonLdBlock` 추가(D7) | read |
| `apps/web/server/seo/page-seo.ts` | 수정 | `publicPageTitle(type, ko)`(D2) | read |
| `apps/web/lib/copy/haeyo.ts` | 수정 | 해요체 출처에 두 상수 추가 | read |
| `apps/web/server/type-pages/__tests__/system-values.test.ts` | 신규 | 값 읽기 시험(디렉터리 신규) | read |
| `apps/web/server/type-pages/__tests__/type-profiles.test.ts` | 신규 | 끌림·집계·직렬화 시험 | read |
| `apps/web/server/type-pages/__tests__/type-pages.test.ts` | 신규 | ADR 6절 시험 이름 넷 | read |
| `apps/web/server/type-pages/__tests__/type-page-content.test.ts` | 신규 | 함수·검사기·조사 시험 | read |
| `apps/web/scripts/content/__tests__/build-type-profiles.test.ts` | 신규 | 스크립트 본문 시험(디렉터리 신규) | read |
| `apps/web/components/type-pages/__tests__/type-cta-link.test.tsx` | 신규 | 클릭 동작 시험 | read |
| `apps/web/components/type-pages/__tests__/type-page-ko.test.tsx` | 신규 | 한국어·영어 페이지 순서·개수·제목 시험 | read |
| `apps/web/server/seo/__tests__/faq-items.test.ts` | 수정 | 53-59행 「FAQ 를 보이는 홈만 모은다」 가 한국어에서 32개가 더 나와 깨진다 | read |
| `apps/web/server/seo/__tests__/page-seo.test.ts` | 수정 | 한국어 유형 제목 시험 | read |
| `apps/web/lib/copy/__tests__/haeyo.test.ts` | 수정 | 새 출처 시험 | read |

읽기만 하는 파일: `components/ui.ts`·`components/home/HomeCardLink.tsx`(본보기)·`components/analytics/TrackOnMount.tsx`·`lib/analytics/client.ts`·`server/guides/guide-routing.ts`(`birthInputPath`)·`server/guides/guide-copy.ts`(`conventionsCopyCheck`)·`scripts/calibrate-timing.ts`·`scripts/ops/alias-hook.mjs`(스크립트 본보기)·`packages/narrate/src/josa.ts`(`withJosa`)·`packages/narrate/src/locales/ko/types.json`(유형 이름·소개·장면).

**손대지 말 것**

- 유형 slug·경로·`permanentRedirect`, 영어 유형 페이지, 기존 다섯 절 문장, 재미용 고지, 대표·대체 주소.
- `events.ts`·`ux-key.ts`·`TYPE_PAGE_UI_COPY_KO`(TASK-0a), 허브 라우트·`TypeIndexList`·`TypeIndexLink`·등록표·홈·`llms-txt.ts`(TASK-2), 결과·결제 화면과 그 이벤트, `packages/` 코드.
- `test/acceptance/`·`integration_test/acceptance/` 아래 모두(QA 소유). seo-geo-aeo 한국어 골든도 고치지 않는다.

## 3. Commit 로드맵

1 책임 1 commit 이고 파일 5개·200줄을 지킨다(생성 JSON 은 줄 수에서 뺀다). 생성 JSON 이 문구보다 먼저이고 문구는 8유형씩 넷이다. 화면은 첫 batch(11)부터 화면에 보인다. 중간 검증은 `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/type-intro-pages-32 --only <시험 파일>` 이고 전체 게이트(`--only` 없이)는 batch 3·8·11·14 끝에 돈다. 시험 열의 `S` 는 `apps/web/server/type-pages/__tests__/` 다.

| Batch | 제목 | 포함 파일 | 검증 |
|---|---|---|---|
| 1 | 체계 값 읽기 | `system-values.ts` `S/system-values.test.ts` | `--only` 그 시험 |
| 2 | 끌림 규칙·집계·직렬화·예시 줄 | `type-profiles.ts` `S/type-profiles.test.ts` `S/type-pages.test.ts`(`type example line round trip`) | `--only` 두 파일 |
| 3 | 생성 스크립트와 생성 JSON | `build-type-profiles.ts` `type-system-profiles.generated.json` `scripts/content/__tests__/build-type-profiles.test.ts` `S/type-pages.test.ts`(`type profile examples resolve`) | 시험 + 「생성 순서」 + 전체 게이트 |
| 4 | 페이지용 값 함수와 문구 검사기 | `type-page-content.ts` `S/type-page-content.test.ts` `S/type-pages.test.ts`(`type page copy <typeKey>`·`type page copy ui`) | `--only` 두 파일 |
| 5 | 문구 1: `TYPE_KEYS` 0~7번 | `type-pages.ko.ts` | `--only` 두 파일, 이 8개 키 시험 green |
| 6 | 문구 2: 8~15번 | 같은 파일 | 같음 |
| 7 | 문구 3: 16~23번 | 같은 파일 | 같음 |
| 8 | 문구 4: 24~31번과 전체 시험 | 같은 파일 `S/type-pages.test.ts`(`type page copy is valid`·`type page copy target count`) | 전체 게이트 + `corepack pnpm test apps/web/server/type-pages` |
| 9 | 해요체 출처 | `lib/copy/haeyo.ts` `lib/copy/__tests__/haeyo.test.ts` | `--only` 그 시험 |
| 10 | FAQ 어댑터 | `server/seo/faq-items.ts` `server/seo/__tests__/faq-items.test.ts` `server/seo/page-json-ld.ts` | `--only` 그 시험 |
| 11 | 화면 1: 맨 위 버튼과 네 체계 절 | `TypeCtaLink.tsx` `TypeSystemsSection.tsx` `type/[slug]/page.tsx` `type-cta-link.test.tsx` `type-page-ko.test.tsx` | `--only` 두 시험 + 전체 게이트 |
| 12 | 화면 2: 절 뒤 버튼과 예시 절 | `TypeSystemsCta.tsx` `TypeExamplesSection.tsx` `page.tsx` `type-page-ko.test.tsx` | `--only` 그 시험 |
| 13 | 화면 3: FAQ·맨 아래 버튼·옛 버튼 삭제 | `TypeFaqSection.tsx` `page.tsx` `type-page-ko.test.tsx` | `--only` 그 시험 |
| 14 | 화면 4: 제목·설명 메타와 보기 이벤트 | `page.tsx` `server/seo/page-seo.ts` `server/seo/__tests__/page-seo.test.ts` `type-page-ko.test.tsx` | 전체 게이트 + 인수 시험 + 화면 촬영 |

결함 종류 다섯은 이렇게 받는다. 경계값은 `chooseLeading` 의 lift 1.25(batch 2)와 `maxLift` 1.1(batch 3). 단위 변환은 `wedNight` → `wed`(1)와 예시 줄 월·일 0 채움(2). 판정 순서는 같은 lift 의 표 순서·예시 날짜 순서·한 날짜 한 예시(2). null 빈값은 예시 없음·`base` 0·잘못된 예시 줄(2)과 `check` 생략(4)과 예시 절 `null`(12). 화면 동작은 클릭 분기(11)와 한국어만 그리는 조건부 렌더(11~13)와 제목 일치(14).

**batch 별 구현 규칙**

- 1: A2 대로. 독립 기준 시험을 쓴다. 수요일 2000-01-05 에 `time: "22:00"` 을 넣어도·비워도 `wed`. 2000-01-02(일요일)부터 7일이 `sun`…`sat`. 연속 10일 일간이 표 순서로 돈다(첫 값은 엔진을 따른다). 1992-02-11 `aquarius`·1992-04-10 `aries`·1992-08-10 `leo`·1992-12-25 `capricorn`. 1992-02-11 생명수 `"7"`(자릿수 합 25. 엔진 `digitsSum` 이 전 자릿수 합이라 맞고 틀리면 손계산으로 날짜를 바꾼다). 1950·1951 모든 날짜(730일)에서 값이 표 안이고 사주 10·서양 12·태국 7 이 모두 나온다.
- 2: 스캔 `scanBirthInputs()` 는 1950-01-01~2009-12-31 날짜 오름차순 × `[null, female, male]` 을 낸다(UTC 달력 계산이라 TZ 와 무관, 총 65,745). `buildTypeProfiles(compute = (i) => computeAxes(i).typeKey)` 가 입력마다 유형과 `systemValuesOf` 를 세어 `share`(유형 안 비율)·`lift`(`share / base`, base 0 이면 0)를 반올림 전 값으로 구하고 각각 소수 넷째 자리로 적는다. `systems[S]` 는 그 체계 값 전부를 표 순서로 담고(0 도 포함) `leading[S] = chooseLeading(...)` 이다. `chooseLeading` 은 lift ≥ 1.25(반올림 값 기준, 1.25 포함)를 lift 내림차순·같으면 표 순서로 최대 2개 고르고 없으면 lift 최대 하나다. 예시는 날짜를 1985-01-01~2004-12-31 오름차순 뒤 나머지 오름차순으로 돌며 `[null, female, male]` 에서 처음 그 유형이 나오는 입력 하나(한 날짜 하나)를 최대 2개 고른다. `maxLiftBySystem[S]` 는 그 체계 lift 의 최댓값이다. `types` 에는 `TYPE_KEYS` 32개가 모두 든다(없으면 `inputs: 0`). `serializeTypeProfiles` 는 객체 키를 코드 단위로 재귀 정렬하고 배열 순서를 지키며 들여쓰기 2·끝 개행이다(약 150KB). 시험은 가짜 `compute`(날짜로 32 키를 고르게 낸다)로 전체 훑기를 한 번 돌려 입력 수·정렬·손으로 센 작은 유형의 `share`·`lift`·예시 순서·직렬화 결정론을 본다(파일 머리에 `vi.setConfig({ testTimeout: 60_000 })`). `chooseLeading` 은 1.25 정확히 포함·1.2499 제외·셋이 넘을 때 둘만·동률의 표 순서·하나도 없을 때 최대 하나를 본다. `type example line round trip` 은 한 자리·두 자리 월·일과 세 성별의 합성 예시(batch 3 뒤에는 생성 파일의 모든 예시)가 `parse(format(x))` 로 돌아오는지 보고 `1992-02-11`·2월 30일·성별 오타는 던지는지 본다.
- 3: 스크립트는 `runBuildTypeProfiles(argv, deps)` 를 export 한다(`{ exitCode, stdout, stderr }` 를 돌려 주고 `deps` 로 `build`·`readText`·`writeText` 를 바꾼다). 직접 실행일 때만 `main` 을 돈다(`ops-cli.ts` 의 `realpathSync` 비교). 인자는 `parseArgs`(strict)로 없음·`--check` 만 받는다. 쓰기 모드는 파일을 쓰고 `wrote <바이트>` 를 낸다. `--check` 는 다시 계산해 바이트가 다르면 종료 1 이고 같으면 `OK`·종료 0 이다. 두 모드 모두 표준 출력에 `<typeKey> | 사주 정화·… | 서양 점성술 … | 수비학 … | 태국 점성술 … | 입력 <n> | 예시 <m>` 32줄을 낸다(문구 batch 가 `leading` 을 JSON 대신 이 줄로 읽는다). `weak_system <id> <maxLift>` 는 표준 오류에 낸다(1.1 미만). 정적 import 는 `node:` 내장과 `import type` 뿐이고 `type-profiles.ts` 는 `register(alias-hook)` 뒤 동적 import 한다(`calibrate-timing.ts:12-14`·`seo-english-smoke.ts:5-8` 와 같은 꼴). 파일 경로는 `import.meta.url` 기준이고 시험이 `TYPE_PROFILES_PATH` 끝과 같은지 본다. 시험은 가짜 `deps` 로 `--check` 의 0·1, 최대 lift 정확히 1.1 은 경고 없음·1.0999 는 `weak_system`, 모르는 인자는 1, 쓰기 모드가 직렬화 결과를 그대로 쓰는지를 본다.
- 4: 함수 일곱을 6절 시그니처대로 채운다. `typeProfile` 은 파일에 없으면 던진다. `typeSystemRows` 는 `SYSTEM_ORDER` 순서 넷이고 `valueLabels` 는 `leading` 의 라벨이다. 문구가 없으면 `body` 는 `""` 다. `typePageTitle` = `<제목>: 사주 <사주 leading 첫 라벨>·<서양 leading 첫 라벨> 유형 풀이`. `typePageDescription` = `사주·서양 점성술·수비학·태국 점성술로 본 <제목>. <네 체계 leading 첫 라벨을 ", " 로 이음>에서 자주 나오는 유형의 풀이와 생년월일 예시를 볼 수 있어요.` 이고 예시가 없는 유형은 「와 생년월일 예시」 를 뺀다. `validateTypePageCopy` 는 `<typeKey>: <이유>` 를 내고 규칙은 ADR 2.2 다섯 개(32 키 전부와 그 밖 키 없음·비지 않음·풀이마다 그 체계 `leading` 짧은 이름 전부 포함·`faq[0]` 질문에 제목과 사주 첫 값·`faq[1]` 질문에 서양·수비학(`생명수 n` 꼴)·태국 값 이름 하나·네 체계 절 본문 32개가 서로 다름)와 D5 다. `typePageCopyViolations` 는 유형마다 열 개 단위(풀이 4·FAQ 질문·답 4·제목·설명, `id` 는 `<typeKey>#<field>`)와 UI 단위(`typeKey: null`)에 `check` 를 돌려 `{ typeKey, field, rule, detail }` 을 모으고 D1 예외를 적용한다. 시험은 합성 문구로 규칙마다 위반이 나는지(`반드시`·`체계` 대조 문장으로 검사기가 늘 0 을 내는 거짓 통과를 막는다)와 `check` 생략이 던지는지를 본다. `type-pages.test.ts` 에 `it.each(Object.keys(TYPE_PAGE_COPY_KO))` 로 `type page copy <typeKey>`(`conventionsCopyCheck()` 위반 0)·`type page copy rules <typeKey>`(그 키의 검증 줄 0)·`type page copy josa` 를 두고 `type page copy ui`(위반 0, 예외 없이 돌린 사유 집합이 `{ "AI 투 표현: 이 유형" }` 과 같음)를 둔다. 키가 0개일 때 `it.each` 가 던지면 건너뛰는 자리 시험 하나로 바꾼다. 거짓 통과는 batch 8 의 `target count`(32)가 막는다.
- 5~8: 문구. 키 순서는 `packages/axes/src/keys.ts` 의 `TYPE_KEYS` 다. 유형마다 `types.json` 의 이름·소개·장면과 batch 3 요약 줄의 `leading` 을 보고 쓴다. 문구 규칙은 아래다. batch 마다 그 8개 키의 위 세 시험이 green 이어야 한다. batch 8 은 `type page copy is valid`(`validateTypePageCopy()` 가 빈 배열)와 `target count`(유형 32·유형당 단위 10)를 더한다.
- 9: `listKoreanScreenSentences` 에 `TYPE_PAGE_COPY_KO`·`TYPE_PAGE_UI_COPY_KO` 를 `collect` 로 더한다. 이 파일은 평 node 스크립트도 읽으므로 import 는 상대 경로다. 시험은 두 출처 문장이 목록에 있고(풀이·FAQ 32×6 이상) `listFormalViolations` 가 새 출처에서 0 인지 본다.
- 10: `faqItemsFor` 의 `type` 갈래(A7)를 넣는다. 시험은 한국어 32 유형이 모두 `typeFaqItems` 와 같은 3개를 내고 영어는 null 인지, `listFaqPages("ko")` 가 홈 + 유형 32·`("en")` 이 홈뿐인지 본다(기존 53-59행 기대를 고친다). `faqJsonLdBlock(page, locale, items)` 는 `homeJsonLdBlocks` 와 같은 가드 뒤 `faqPageJsonLd` 결과를 낸다.
- 11~14: A4~A7 대로 `page.tsx` 를 단계별로 바꾼다. 11 은 `typeKey = found.key`·한국어 판정·`h1` Key·`TypeCtaLink(top)`·`TypeSystemsSection`(이때 옛 버튼은 남는다). 12 는 `TypeSystemsCta`·`TypeExamplesSection`. 13 은 `TypeFaqSection`·`TypeCtaLink(bottom)` 을 넣고 한국어 카드의 버튼을 뺀다. 14 는 `generateMetadata` 한국어 `title`·`description`(WebPage 블록 `description` 도 같은 변수)과 `page-seo.ts` 의 같은 제목과 `<TrackOnMount key={typeKey} event="type_page_view" params={{ type_key: typeKey }} />`(한국어만)다. `type-page-ko.test.tsx` 는 `type-index-link.test.tsx` 꼴(`renderToStaticMarkup` 뒤 jsdom·`I18nProvider`·영어는 `vi.stubEnv("ENABLED_LOCALES", "ko,en")`)로 batch 마다 늘려 본다. 한국어 Key 개수(`systems_section` 1·`system_item` 4·세 버튼 각 1·`faq_section` 1·`example_item` 1 이상)와 문서 순서(top < systems_section < cta_systems < example_section < faq_section < cta_bottom < hub_link), `cta_systems` 앞에 Key 요소 없음, 버튼 글 `내 유형 확인하기`·`href` `/birth`, 옛 버튼 0개를 본다. 영어는 새 Key 0개와 옛 버튼 1개를 본다. 32 유형 전부에서 `generateMetadata` 제목이 `publicPageTitle(page, "ko")` 와 같고 서로 다른지 본다. `type-cta-link.test.tsx`(jsdom·`@testing-library/react`·`installGtagProbe`)는 일반 클릭이 이벤트 뒤 `location.assign` 1번이고 매개변수가 `{ type_key, cta_position }` 둘뿐인지, 보조 키와 `auxclick` 이 `trackEvent` 만 부르고 `defaultPrevented` 가 거짓인지, GA4 를 막아도 던지지 않는지 본다.

**생성 순서(batch 3)**

1. 스크립트와 시험을 쓰고 `--only` 로 시험 통과를 본다(JSON 은 아직 빈 틀이다).
2. `node apps/web/scripts/content/build-type-profiles.ts` 로 JSON 을 쓴다(첫 실행 5초 안쪽 예상, TASK-0a 가 vitest 위에서 3.7초를 쟀다). 표준 오류에 `weak_system` 이 나오면 문구를 쓰지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(V3).
3. 같은 명령에 `--check` 를 붙여 종료 0·`OK` 를 본다. 쓰기를 한 번 더 돌린 뒤 `--check` 가 다시 0 인지 본다(같은 바이트).
4. `type profile examples resolve` 를 쓰고 돌린다. 파일이 32 유형·`totalInputs` 65,745·`scan` 이 `TYPE_PROFILE_SCAN` 과 같음·`maxLiftBySystem` 넷 1.1 이상을 만족하는지 본다. 유형마다 `inputs > 0`, `leading` 이 체계마다 1~2개이고 stats 안에 있으며 `chooseLeading` 결과와 같은지 본다. 예시가 1~2개이고 모두 `exampleBirthInput` → `computeAxes` 가 그 유형이며 줄이 왕복하는지(`computeAxes` 64번 이하) 본다.
5. 2번이 모듈 해석 오류(`ERR_MODULE_NOT_FOUND`·`ERR_IMPORT_ATTRIBUTE_MISSING`·`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`·지원하지 않는 문법)로 죽으면 폴백이다. 임시 시험 `apps/web/scripts/content/__tests__/write-generated.once.test.ts` 가 `runBuildTypeProfiles([], 실제 파일 deps)` 와 `(["--check"], ...)` 의 종료 0 을 단언하게 만들어 `corepack pnpm test <그 경로>` 로 쓴다. 이 파일은 커밋에 넣지 않는다. 이때 V3 의 `node ... --check` 대신 그 시험의 `--check` 종료 0 을 확인하고 6절 batch 3 칸에 폴백을 썼다고 적는다. 계산 오류(종료 1)는 폴백 대상이 아니다.

**문구 규칙(batch 5~8)**

1. 해요체이고 풀이라는 것을 문장 안에 둔다(「~로 풀어요」·「~편으로 봐요」). 단정 낱말(`반드시`·`틀림없이`·`확실히`)과 결과를 약속하는 문장·건강·의료·투자 조언을 쓰지 않는다.
2. 검사기가 막는 낱말을 쓰지 않는다. 금지어는 `체계`·`갈림`·`일치`·`축 가운데`다. AI 투는 `뜻입니다`·`로 봅니다`·`형태예요`·`형태입니다`·`타고났습니다`·`유일한`·`드문 유형`·`이 유형`·`최대의 적`·`관건`·`커리어`·`번아웃`·`능력치`·`협상력`·`다만` 이다. 「대신·다만」 으로 달래는 말과 기운·재물·흐름을 주어로 쓴 은유도 쓰지 않는다.
3. 체계 풀이 하나는 두세 문장이다. 첫 문장은 그 체계가 무엇을 읽는지 한 줄 밝히되 그 유형의 장면과 이어지게 유형마다 다르게 쓴다. 다음 문장은 `leading` 값을 그 유형의 이름·소개·장면과 이어 푼다. `leading` 이 둘이면 한 풀이에서 함께 푼다. 풀이마다 그 체계 `leading` 값의 짧은 이름(`정화`·`물병자리`·`7`·`화요일`)이 글자 그대로 모두 든다. 시안 문장 틀을 32번 복사하지 않는다.
4. FAQ `faq[0]` 질문은 유형 이름과 사주 `leading` 첫 값을 담고 `faq[1]` 질문은 서양·수비학(`생명수 7`)·태국 가운데 한 체계의 값 이름을 담는다. 답은 둘 다 두세 문장이고 같은 말을 32번 쓰지 않도록 유형 장면을 곁들인다. 끝 화살표·가운데점 메타 문자열을 쓰지 않는다.
5. 값 이름 뒤 조사는 받침에 맞춘다. 숫자 뒤는 읽는 소리 기준이다(1·3·6·7·8·11·33 받침 있음, 2·4·5·9·22 받침 없음). `type page copy josa` 가 짧은 이름과 라벨 뒤에 바로 오는 조사를 `withJosa` 와 이 표로 견준다.

## 4. 검증 매핑

| Task 검증 (Vn) | Batch | 게이트 | 시나리오 | 사람이 눈으로 확인할 것 |
|---|---|---|---|---|
| V1 | 14 | integration | `corepack pnpm test integration_test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[1234]"` 에서 TC-001(네 체계 절·496쌍 상이·단정 문장 0)·002(예시 → `computeAxes` 가 같은 유형)·003(FAQ 셋 이상·FAQPage 와 순서까지 같음)·004(제목·설명 32개가 서로 다름)가 통과하고 건너뜀 0 | `corepack pnpm test integration_test/acceptance/type-intro-pages-32 test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[1234789]"` 에서 TC-type-intro-pages-32-001·002·003·004·007·008·009 가 모두 통과하고 건너뜀이 0 이다(integration: 001~004, widget: 007~009). |
| V1 | 11, 13, 14 | widget | `corepack pnpm test test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[789]"` 에서 007(동의한 한국어 페이지에서만 `type_page_view` 1건)·008(세 버튼 `type_cta_click` 뒤 `/birth` 이동·GA4 를 막아도 이동)·009(결과·결제 이벤트 회귀)가 통과한다. 비인수 `type-cta-link.test.tsx`·`type-page-ko.test.tsx` 도 같은 batch 에서 통과 | `corepack pnpm test integration_test/acceptance/type-intro-pages-32 test/acceptance/type-intro-pages-32 -t "TC-type-intro-pages-32-00[1234789]"` 에서 TC-type-intro-pages-32-001·002·003·004·007·008·009 가 모두 통과하고 건너뜀이 0 이다(integration: 001~004, widget: 007~009). |
| V2 | 2, 3, 4, 8 | unit | `corepack pnpm test apps/web/server/type-pages` 에서 `type example line round trip`(2)·`type profile examples resolve`(3)·`type page copy <typeKey>` 32개와 `type page copy ui`(4)·`type page copy is valid`·`type page copy target count`(8)가 통과하고 그 밖의 `system-values`·`type-profiles`·`type-page-content` 시험도 통과 | `corepack pnpm test apps/web/server/type-pages` 에서 ADR-0032 6절의 단위 시험 이름 넷(`type profile examples resolve`, `type page copy is valid`, `type page copy <typeKey>` 32개와 `type page copy ui`·`type page copy target count`, `type example line round trip`)이 모두 통과한다. |
| V3 | 3 | static | `node apps/web/scripts/content/build-type-profiles.ts --check` 가 종료 0·`OK`·표준 오류에 `weak_system` 없음. 줄이 나오면 `BLOCK_REASON=spec_gap` 으로 멈춘다. 모듈 해석에서 막히면 「생성 순서」 5번의 임시 시험으로 같은 `--check` 종료 0 을 확인한다. 스크립트 본문은 `build-type-profiles.test.ts`·`type-profiles.test.ts` 가 가짜 입력으로 돈다 | `node apps/web/scripts/content/build-type-profiles.ts --check` 가 종료 0 이고 표준 오류에 `weak_system` 줄이 없다. `weak_system` 줄이 나오면 문장을 쓰지 않고 `BLOCK_REASON=spec_gap` 으로 멈춘다(ADR-0032 2.1 「끌림이 약한 체계」). node 가 워크스페이스 TS import 를 풀지 못하면 같은 `--check` 동작을 하는 꼴을 `impl/TASK-1.md` 에 적고 그 명령의 종료 0 을 대신 확인한다. |
| V4 | 14 | integration | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 를 돌려 TC-seo-geo-aeo-012·014 와 영어 유형 본문 골든이 통과하는지 보고 한국어 `ko/type-*` 골든 실패 개수와 허브 주소 수 단언 실패 개수를 센다. 끝으로 `git diff --stat origin/epic/type-intro-pages-32 -- test integration_test` 출력이 비었는지 본다 | `corepack pnpm test integration_test/acceptance/seo-geo-aeo test/acceptance/seo-geo-aeo` 에서 FAQ 일치(TC-seo-geo-aeo-012)·WebPage 설명(TC-seo-geo-aeo-014)·영어 유형 본문 골든 시험의 실패가 0 이다. 한국어 유형 본문 골든(TC-seo-geo-aeo-015 의 `ko/type-*`) 실패는 이 task 가 의도한 본문 변경이라 PR 본문에 개수만 적는다(N절 「렌더 스냅숏」). 허브 주소 수 단언의 실패는 TASK-2 몫이라 센다(TASK-2 가 먼저 머지됐으면 그 실패도 0 이다). `git diff --stat epic/type-intro-pages-32 -- test integration_test` 출력이 비어 있다. |
| V5 | 3, 8, 11, 14 | static | `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/epic/type-intro-pages-32` 가 `GATE_VERIFY_RESULT=green`. 14 에서 `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/type-pages --stack nextjs` 위반 0. 이어 `python3 ~/.ai-config/scripts/ultra/web_shot.py --out <디렉토리> /type/<한국어 유형 slug>` 로 375·1280 폭 가로 넘침 0·콘솔 오류 0 을 재서 PR 본문에 적는다 | CIC-0001 다섯 명령이 green 이고(`bash ~/.ai-config/scripts/ultra/gate_verify.sh`), `python3 ~/.ai-config/scripts/sdlc/ui_lint.py apps/web/components/type-pages --stack nextjs` 위반이 0 이다. 한국어 유형 페이지 하나를 375·1280 폭으로 띄워(`python3 ~/.ai-config/scripts/ultra/web_shot.py`) 가로 넘침 0, 콘솔 오류 0 을 PR 본문에 적는다. |

## 5. 리스크·트레이드오프

- 리스크: 생성 스크립트를 `node` 로 직접 돌리는 길. 대응: 같은 꼴의 선례(`calibrate-timing.ts` 가 `@crossfate/axes`·`engines` 를 hook 뒤에 돌리고 `seo-english-smoke.ts` 계열이 JSON 을 속성 없이 읽는다)를 따른다. 막히면 임시 시험 폴백과 그 기록을 남긴다(3절 5번).
- 리스크: D1 예외가 다른 낱말까지 번진다. 대응: 예외는 `typeKey` null 단위의 사유 하나로 코드에 박고 `type page copy ui` 가 예외 없이 돌린 사유 집합이 그 하나와 같음을 지킨다.
- 리스크: 문구 32쪽의 글맛. 대응: 8유형씩 끊고 같은 요약 줄과 규칙 5개로 쓴다. 값 이름만 바꾼 틀은 D5 와 TC-001 의 496쌍 비교가 잡고 어색한 문장은 PR 리뷰가 본다.
- 리스크: ADR-0033(`computePillars`)이 이 에픽이 도는 사이 main 에 들어와 유형 계산이 바뀐다. 대응: rebase 하는 쪽이 `build-type-profiles.ts` 를 다시 돌려 JSON 을 바꾸고 `validateTypePageCopy` 가 낸 유형 풀이를 다시 쓴다(ADR-0032 2.1). `leading` 만 바뀐 경우는 `--check` 가 잡는다.
- 리스크: 회귀 시험. 바뀌는 비인수 시험은 `faq-items.test.ts` 53-59행 하나뿐이고 batch 10 에서 고친다. `uiTokens.test.ts`·`type-index-link.test.tsx`·`public-pages.test.ts`(46·92)·`events-epic-20261104.test.ts` 는 그대로 통과해야 한다. 인수 쪽 `json-ld-pages.test.ts:218` 의 대조 페이지는 이미 영어로 견주고(217행 주석) `json-ld-quality.test.ts` 는 `faqItemsFor` 결과로 기대 블록 수를 정하므로 고칠 것이 없다. 영어 본문 골든은 영어판 HTML 이 그대로라 통과하고 한국어 유형 골든 32개만 의도된 실패다.
- 리스크: 클라이언트 번들. 대응: D4 로 `TypeCtaLink` 는 `ux-key.ts`(순수)와 `lib/analytics/client` 만 import 한다. 서버 쪽 `type-profiles.ts` 는 `computeAxes` 를 import 해 `llms.txt` 경로까지 axes·engines 가 닿지만 OpenNext 단일 번들에 결과 화면이 이미 담고 있다고 본다(batch 14 `next build` 로 확인).
- 공용 심볼 fan-in: graphify skip 사유는 `.planning/graphify-out/graph.json` 이 워크트리에 없기 때문이다(Glob 확인). Grep 으로 셌다. `faqItemsFor` 의 비시험 caller 는 홈 페이지와 `listFaqPages` 이고 홈 반환은 그대로다. `publicPageTitle` 의 비시험 caller 는 `llms-txt.ts` 하나이고 영어·다른 종류 값은 그대로다. `listKoreanScreenSentences` 의 caller 는 `scripts/qa/haeyo-check.ts` 와 시험 셋이고 출처만 더한다. `page-json-ld.ts` 는 함수만 더한다. 모두 5 이하라 batch 분할은 더 필요 없다.

## 6. 자가검증 기록

<!--
batch 를 끝낸 워커가 여기에 옮겨 적는다. 채팅으로만 보고하면 그 자리에서 증발해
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
| 1 | V2 일부 충족(system-values 시험 통과) · unit apps/web/server/type-pages/__tests__/system-values.test.ts (gate_verify `--only` green) | skip: `systemValuesOf` 는 TASK-0a 스텁과 같은 시그니처라 export signature 변경 없음. 그래프(`.planning/graphify-out/graph.json`)도 워크트리에 없음 | 수요일 밤 접기를 `wedNight` 그대로 내도록 바꾸면 `수요일 낮 날짜에 밤 시각을 넣어도…` 시험이 `thai 값이 표에 없다: wedNight` 로 red, 되돌리면 green | - 테스트: apps/web/server/type-pages/__tests__/system-values.test.ts ← V2 — 케이스 8개 / 경계값 0·단위 변환 5·판정 순서 3·null 빈값 0·화면 동작 0<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V·결함 종류 대응<br>주석 문체: 직역·의인화·자리 0건 |
| 2 | V2 일부 충족(`type example line round trip` 통과, `type-profiles` 시험 통과) · unit apps/web/server/type-pages/__tests__/type-profiles.test.ts + type-pages.test.ts (gate_verify `--only` 두 파일 green) | skip: 함수는 TASK-0a 스텁과 같은 시그니처(매개변수 기본값만 채움)라 export signature 변경 없음. `.planning/graphify-out/graph.json` 이 워크트리에 없음 | `chooseLeading` 의 `>=` 를 `>` 로 바꾸니 첫 시험은 그대로 green(최댓값 대체 경로가 같은 값을 냄)이라 시험을 `1.25 와 큰 값` 쌍으로 고친 뒤 다시 돌려 `expected ['b'] to deeply equal ['b','a']` 로 red, 되돌리면 green | - 테스트: apps/web/server/type-pages/__tests__/type-profiles.test.ts·type-pages.test.ts ← V2 — 케이스 24개 / 경계값 4·단위 변환 5·판정 순서 5·null 빈값 6·그 밖 4(입력 합계와 32키, 체계별 최대 끌림, 대표 값 일관, 직렬화 결정론)<br>- 테스트 이름: 제목 24개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 24개 = 케이스 24개, 모두 V 대응. 그 밖 4개는 결함 종류 밖이고 V2 의 통계 집계 요구 근거라 둠. 경계 시험 하나는 역변이에서 안 잡혀 둘로 나눔<br>주석 문체: 직역·의인화·자리 0건 |
| 3 | V3 미충족 · static `node apps/web/scripts/content/build-type-profiles.ts --check` 미실행 — 이 워커 환경이 `node` 실행을 거부함(생성 JSON 은 아직 빈 틀). V2 `type profile examples resolve` 는 시험을 써 뒀으나 빈 JSON 에 대해 red(32 유형 단언에서 멈춤) · unit type-pages.test.ts. 스크립트 본문은 unit build-type-profiles.test.ts 8건 green | skip: 신규 export 는 `GENERATED_FILE`·`WEAK_LIFT_MAX`·`runBuildTypeProfiles` 뿐이고 아직 caller 없음. `.planning/graphify-out/graph.json` 도 워크트리에 없음 | 안 돌림 — 스크립트의 `weak_system` 경계(1.1 / 1.0999)는 시험이 양쪽을 물지만 변이는 확인하지 못함 | - 테스트: apps/web/scripts/content/__tests__/build-type-profiles.test.ts ← V3 — 케이스 8개 / 경계값 1·단위 변환 0·판정 순서 0·null 빈값 1·그 밖 6(쓰기·`--check` 같음/다름·인자 오류·줄 형식·경로 일치)<br>- 테스트: apps/web/server/type-pages/__tests__/type-pages.test.ts(`type profile examples resolve`) ← V2 — 케이스 4개 / 그 밖 4(생성 파일 구조 단언, 파일이 비어 있어 미통과)<br>- 테스트 이름: 제목 12개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 12개 = 케이스 12개. 그 밖 10개는 V3·V2 의 파일 구조 요구 근거라 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 4 | V2 일부 충족 · unit type-page-content.test.ts 25건 green. `type page copy <typeKey>`·`rules`·`josa`·`ui` 시험은 문구가 0개라 `<typeKey>` 쪽은 도는 건이 없고 `ui`·조사 점검 함수 시험만 돈다(`type page copy ui` 는 실제 고정 문구에서 `이 유형` 사유 하나만 걸림을 green 으로 확인). 전체 게이트는 `type profile examples resolve` 한 건(빈 JSON)으로 red | skip: 호출하는 비시험 코드가 없고(Grep) 함수는 TASK-0a 스텁과 같은 시그니처(`copy`·`profiles` 기본값만 채움)다. `.planning/graphify-out/graph.json` 이 워크트리에 없음 | `validateTypePageCopy` 의 `!body.includes(short)` 를 항상 거짓으로 바꾸면 `풀이에 그 체계 끌린 값의 짧은 이름이 없으면…` 시험이 `expected [] to deeply equal [...]` 로 red, 되돌리면 green | - 테스트: apps/web/server/type-pages/__tests__/type-page-content.test.ts·type-pages.test.ts ← V2 — 케이스 29개 / 경계값 1·단위 변환 0·판정 순서 3·null 빈값 6·그 밖 19(검사 규칙별 위반 판정·문구 조립·조사 점검)<br>- 테스트 이름: 제목 29개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 29개 = 케이스 29개. 그 밖 19개는 V2 의 문구 검사 규칙 요구 근거라 둠. 대체한 협력자는 생성 JSON 과 문구 상수 둘(`모킹:` 상한 안)<br>주석 문체: 직역·의인화·자리 0건 |
| 3(메인 이어 받음) | V3 대신 꼴 충족(작업트리) · `node` 가 메인 세션에서도 거부돼 `build-type-profiles.test.ts` 에 실제 65,745 입력을 `runBuildTypeProfiles([])` 로 돌려 쓴 글을 `toMatchFileSnapshot(GENERATED_FILE)` 로 대조하는 시험 `type profiles generated file` 을 더했다. `corepack pnpm test apps/web/scripts/content/__tests__/build-type-profiles.test.ts -u` 로 파일을 썼고(9건 green, 1 updated) stderr 가 빈 배열이라 `weak_system` 이 없다. `-u` 없이 batch 1~4 시험 다섯 파일을 래퍼 `--only` 로 돌려 `GATE_PARTIAL_RESULT=green`. **생성 JSON(7,889줄)은 커밋하지 못했다**: 커밋 규모 가드(프로덕션 200줄)에 걸리고 생성물 예외 접두 `SKIP_SIZE_GUARD=1` 은 무인 권한에서 거부된다. 파일은 worktree 작업트리에 커밋 안 된 변경으로 남아 있다 | skip: 시험만 더함 | 안 돌림 — 대조 시험은 바이트 비교라 파일 한 글자를 바꾸면 red 가 되는 꼴이다 | - 테스트: apps/web/scripts/content/__tests__/build-type-profiles.test.ts(`type profiles generated file`) ← V3 — 케이스 1개 / 그 밖 1(실제 계산과 생성 파일 바이트 대조, weak_system 없음) |
| 5 | V2 일부 충족(`type page copy <typeKey>`·`rules <typeKey>`·`josa` 가 `TYPE_KEYS` 0~7번 8개 키에서 green, 나머지 24개 키는 batch 6~8) · unit apps/web/server/type-pages/__tests__/type-pages.test.ts + type-page-content.test.ts (gate_verify `--only` 두 파일 `GATE_PARTIAL_RESULT=green`) | skip: 문구 상수만 채우고 export 시그니처는 그대로다. `.planning/graphify-out/graph.json` 이 워크트리에 없음 | 사수자리 풀이 끝에 금지어 `체계` 를 일부러 넣으니 `type page copy 발산-순환-속전-확장-만기` 가 `금지어: 체계` 로 red, 되돌리니 green | - 테스트: apps/web/server/type-pages/__tests__/type-pages.test.ts·type-page-content.test.ts ← V2 — 새 시험 0개(batch 4 의 `it.each` 가 문구 키를 따라 8개씩 늘어남) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·그 밖 0<br>- 테스트 이름: 걸린 것 없음(시험을 새로 쓰지 않음)<br>- 케이스 판단: 새 시나리오 없음. 키 8개 × (문구·규칙) 시험이 문구 입력으로 처음 실제로 돈다<br>주석 문체: 문구 주석 0건(상수 위 한 줄 주석은 기존 그대로) |
| 6 | V2 일부 충족(같은 세 시험이 8~15번 8개 키에서 green, 누적 16개 키) · unit 같은 두 파일 (`GATE_PARTIAL_RESULT=green`) | skip: 문구 상수만 채우고 export 시그니처는 그대로다. `.planning/graphify-out/graph.json` 이 워크트리에 없음 | 병화 풀이를 `일간 병화은` 으로 틀리게 바꾸니 `type page copy josa` 가 `발산-축적-만전-확장-만기: 병화은`·`일간 병화은` 으로 red, 되돌리니 green | - 테스트: 같은 두 파일 ← V2 — 새 시험 0개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·그 밖 0<br>- 테스트 이름: 걸린 것 없음<br>- 케이스 판단: 새 시나리오 없음. 조사 시험은 16개 키 전체를 한 번에 돌린다<br>주석 문체: 문구 주석 0건 |
| 7 | V2 일부 충족(같은 세 시험이 `TYPE_KEYS` 16~23번 8개 키에서 green, 누적 24개 키) · unit apps/web/server/type-pages/__tests__/type-pages.test.ts + type-page-content.test.ts (`GATE_PARTIAL_RESULT=green`) | skip: 문구 상수만 채우고 export 시그니처는 그대로다. `.planning/graphify-out/graph.json` 이 워크트리에 없음 | 안개 속 여우 사주 풀이에 금지어 `체계` 를 일부러 넣으니 `type page copy 축적-순환-속전-확장-만기` 가 `금지어` 로 red, 되돌리니 green | - 테스트: 같은 두 파일 ← V2 — 새 시험 0개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·그 밖 0<br>- 테스트 이름: 걸린 것 없음<br>- 케이스 판단: 새 시나리오 없음. 키 8개 × (문구·규칙) 시험이 문구 입력으로 돌고 조사 시험은 24개 키를 한 번에 돌린다<br>주석 문체: 문구 주석 0건 |
| 8 | V2 충족 · unit apps/web/server/type-pages/__tests__/type-pages.test.ts(`type page copy is valid`·`type page copy target count`·`type page copy <typeKey>` 32개·`type page copy ui`)와 type-page-content.test.ts. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=024a5be2 tree=1cfb5191920dd476aa1e9e5a4942783c2bfef00f`(설치·테스트·타입 검사·린트·빌드) | skip: 문구 상수와 시험만 더했다. `.planning/graphify-out/graph.json` 이 워크트리에 없음 | 산그늘 곰 태국 풀이에 AI 투 `이 유형` 을 일부러 넣으니 `type page copy 축적-축적-만전-확장-만기` 가 red(`type page copy is valid` 는 AI 투를 안 보므로 그대로 green), 되돌리니 green | - 테스트: apps/web/server/type-pages/__tests__/type-pages.test.ts ← V2 — 케이스 2개 / 그 밖 2(`is valid` 는 검증기 빈 목록, `target count` 는 유형 32·키 집합·단위 id 겹침 없음·유형당 단위 10)<br>- 테스트 이름: 제목 2개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 2개 = 케이스 2개, 모두 V2 의 ADR 6절 시험 이름 요구 근거. `target count` 는 `check` 자리에 단위 id 만 모으는 함수를 넘겨 단위 수를 센다(모킹 없음)<br>주석 문체: 직역·의인화·자리 0건 |
| 9 | V2 일부 충족(해요체 출처 시험) · unit apps/web/lib/copy/__tests__/haeyo.test.ts (gate_verify `--only` `GATE_PARTIAL_RESULT=green`, 9건) | skip: `listKoreanScreenSentences` 시그니처·반환 형식이 그대로고 출처만 더한다(Grep caller 비시험 `scripts/qa/haeyo-check.ts` 하나). `.planning/graphify-out/graph.json` 이 워크트리에 없음 | 유형 문구 출처 한 줄을 지우니 `유형 페이지 문구는 유형 32개의 풀이 넷과 FAQ 질문·답 넷이 모두 목록에 든다` 가 `expected [] to have a length of 256 but got +0` 으로 red, 되돌리니 green | - 테스트: apps/web/lib/copy/__tests__/haeyo.test.ts ← V2 — 케이스 3개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1(합쇼체 시험의 빈 목록 거짓 통과 막는 길이 단언)·그 밖 2(출처 두 개가 목록에 드는지)<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개. 합쇼체 시험의 양성 대조는 같은 파일의 기존 `합쇼체 끝맺음 찾기` 시험이 맡는다<br>주석 문체: 직역·의인화·자리 0건 |
| 10 | V1 일부 충족(FAQ 어댑터 단위 시험, 인수 TC-003 은 batch 14) · unit apps/web/server/seo/__tests__/faq-items.test.ts 14건 green. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=d60963b1 tree=95ecf7e6b2edcb0f553268729f274c25a5ed7782` | skip: `faqItemsFor` 시그니처는 그대로고 반환만 한국어 유형 갈래가 늘었다(Grep 비시험 caller 홈 페이지와 `listFaqPages`). `faqJsonLdBlock` 은 신규 함수라 caller 가 아직 없다. graphify MCP 는 worktree 훅이 막았고 `.planning/graphify-out/graph.json` 도 이 워크트리에 없음 | 유형 갈래의 `locale !== "ko"` 가드를 지우니 `영어 판은 같은 유형 페이지여도 null 이다`·`한국어는 홈과 유형 32개를 모으고 영어는 홈만 모은다` 두 건이 red(`GATE_PARTIAL_RESULT=red`), 되돌리니 green | - 테스트: apps/web/server/seo/__tests__/faq-items.test.ts ← V1 — 케이스 6개(새 시험 5, 고친 기존 1) / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 3(영어 판·한국어 경로 없음·표지 꺼짐)·그 밖 3(32개 유형 문답 일치, 목록 개수, FAQPage 질문 순서)<br>- 테스트 이름: 제목 6개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 6개 = 케이스 6개. 기존 `FAQ 를 보이는 홈만 모은다`(53-59행)는 한국어에서 홈+유형 32개가 되어 깨지는 기대라 새 기대로 고쳤다. `faqJsonLdBlock` 시험 둘은 켜짐과 꺼짐의 양성·부정 짝이다<br>주석 문체: 직역·의인화·자리 0건 |
| 11 | V1 일부 충족(맨 위 버튼 클릭 분기·네 체계 절·한국어만 그리기) · widget apps/web/components/type-pages/__tests__/type-cta-link.test.tsx + type-page-ko.test.tsx (`--only` 두 파일 `GATE_PARTIAL_RESULT=green`). V5 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=bbb71054 tree=d48b8957bd73256a16c1a314552c250f07eca96e`(작업트리, 커밋 0eeecf5e 의 내용). 인수 TC-007·008 은 batch 13·14 몫 | `TypeCtaLink` props 에 `children` 을 더했다(D4). graphify MCP 는 `graph.json` 이 워크트리에 없다고 거부(`graphify-out/graph.json not found`). Grep 으로 셌다: 비시험 caller 는 `page.tsx`·`TypeSystemsCta.tsx` 둘(둘 다 이 task 가 씀) | 보조 키 분기 조건을 `||` 에서 `&&` 로 바꾸니 `%s 를 누른 채 클릭하면…` 4건이 `defaultPrevented` 단언으로 red, 되돌리니 green. `isKo` 를 `locale !== "ko"` 로 뒤집으니 type-page-ko 4건 모두 red, 되돌리니 green | - 테스트: apps/web/components/type-pages/__tests__/type-cta-link.test.tsx ← V1 — 케이스 4개 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 0·화면 동작 4(일반 클릭 이동, 보조 키 4종 it.each 1, 가운데 단추, GA4 가 던져도 이동)<br>- 테스트: apps/web/components/type-pages/__tests__/type-page-ko.test.tsx ← V1 — 케이스 4개 / 화면 동작 4(맨 위 버튼 글·주소, 네 체계 소절 순서, Key 순서, 영어판 새 Key 0)<br>- 테스트 이름: 제목 8개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 8개 = 케이스 8개, 모두 V1·화면 동작 대응. 클릭 이벤트 단언은 test-conventions 「쓰지 않는 것」(분석 이벤트) 대상이지만 impl 3절 batch 11~14 규칙과 V1(TC-008)이 요구해 이동 단언과 한 시나리오로 둠<br>주석 문체: 직역·의인화·자리 0건 |
| 12 | V1 일부 충족(절 뒤 버튼·예시 절·빈 예시 null) · widget type-page-ko.test.tsx (`--only` `GATE_PARTIAL_RESULT=green`) | skip: 새 export 없음. `TypeSystemsCta`·`TypeExamplesSection` 은 TASK-0a 스텁과 같은 시그니처를 채웠다(caller 는 `page.tsx` 하나) | `TypeExamplesSection` 의 빈 목록 가드를 `length === -1` 로 바꾸니 `예시가 없으면 빈 절이나 안내 문구 없이…` 가 red, 되돌리니 green | - 테스트: type-page-ko.test.tsx ← V1 — 새 케이스 3개(버튼 it.each 에 cta_systems 1, 절과 버튼 사이 Key 없음 1, 예시 줄 꼴 1) + 빈 예시 1, 기존 순서 시험 확장 / 경계값 0·단위 변환 0·판정 순서 0·null 빈값 1·화면 동작 3<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개. 빈 예시의 양성 짝은 같은 파일 예시 줄 시험이다<br>주석 문체: 직역·의인화·자리 0건 |
| 13 | V1 일부 충족(FAQ 절·맨 아래 버튼·옛 버튼 삭제·FAQPage 블록) · widget type-page-ko.test.tsx (`--only` green). 인수 `task1-type-page.test.ts` 를 같이 돌려 TC-001·002·003 green, TC-004 만 red(메타는 batch 14 몫) | skip: 새 export 없음. `TypeFaqSection` 은 스텁 시그니처를 채웠다. `faqItemsFor`·`faqJsonLdBlock` 은 호출만 더함 | 안내 카드 버튼 조건 `!isKo` 를 `(true || !isKo)` 로 바꾸니 `안내 카드의 옛 버튼 없이…` 가 red, 되돌리니 green | - 테스트: type-page-ko.test.tsx ← V1 — 새 케이스 4개(버튼 it.each 에 cta_bottom 1, FAQ 질문 셋과 고정 질문 1, 생년월일 링크가 버튼 셋뿐 1, 영어판 옛 버튼 1) / null 빈값 0·화면 동작 4<br>- 테스트 이름: 제목 4개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 4개 = 케이스 4개. 한국어 옛 버튼 0 과 영어 옛 버튼 1 은 같은 조건부 렌더의 반대 방향 짝이다<br>주석 문체: 직역·의인화·자리 0건 |
| 14 | V1 충족 · integration `integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts`(TC-001·002·003·004) + widget `test/acceptance/type-intro-pages-32/task1-events.test.tsx`(TC-007·008)·`task1-prior-events.test.tsx`(TC-009) 래퍼 `--only` 세 파일 `GATE_PARTIAL_RESULT=green checks=1 sha=40fb1801 files=3`, 세 파일에 skip·todo 없음(7 TC). V4 일부 · integration seo-geo-aeo 22파일: TC-012·014 green(json-ld-pages), 한국어 골든 TC-015 red 1건(첫 한국어 유형 페이지에서 멈춰 영어 유형 골든까지 닿지 않음), 허브 몫 red 4건(TC-001·049 주소 수 57/58·114/115, TC-005 `/type` 대표 주소, TC-055 `/type: not_found`. 이 가지에 TASK-2 가 없다). `git diff --stat origin/epic/type-intro-pages-32...HEAD -- test integration_test` 빈 출력(두 점 diff 는 epic root 가 앞선 task2-hub 1파일). V5 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=40fb1801 tree=9e161d7903fdcb1bba40e1da4ab7468c33d329a0`(커밋 b33e36b0 의 내용. 앞 두 회차는 `offer-area-pages`·`en-paywall-pages` 가 `Unexpected end of JSON input` 등으로 한 번씩 red, 단독 재실행 green). ui_lint·web_shot 은 메인 몫이라 미실행 | `publicPageTitle` 반환값(한국어 유형)만 바뀌고 시그니처는 그대로다. graphify 는 `graph.json` 없음으로 불가. Grep 비시험 caller 1(`server/seo/llms-txt.ts`) | `publicPageTitle` 의 `locale === "ko"` 를 `!==` 로 뒤집으니 page-seo 2건과 type-page-ko 메타 제목 1건이 red, 되돌리니 green | - 테스트: apps/web/server/seo/__tests__/page-seo.test.ts ← V1 — 케이스 2개 / 화면 동작 0·그 밖 2(한국어 제목 꼴, 영어 제목 그대로)<br>- 테스트: type-page-ko.test.tsx ← V1 — 케이스 1개(32 유형 메타 제목이 publicPageTitle 과 같고 서로 다름)<br>- 테스트 이름: 제목 3개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 3개 = 케이스 3개. 한국어·영어 제목은 같은 언어 분기의 반대 방향 짝. `type_page_view` 는 test-conventions 「쓰지 않는 것」(분석 이벤트)이라 단위 시험을 쓰지 않고 인수 TC-007 이 본다<br>주석 문체: 직역·의인화·자리 0건 |
| 리뷰 수정 | V2 충족 · unit type-pages.test.ts(`type page copy is valid`·`type page copy rules <typeKey>` 32개)와 type-page-content.test.ts 새 규칙 5건 (`--only` 세 파일 `GATE_PARTIAL_RESULT=green`). V1 충족 · integration `integration_test/acceptance/type-intro-pages-32/task1-type-page.test.ts`(TC-001 496쌍 상이·단정 문장 0) 래퍼 `--only` `GATE_PARTIAL_RESULT=green`. V5 충족 · static 전체 게이트 `GATE_VERIFY_RESULT=green checks=5 sha=5b1208f4 tree=d5ec3436c5e0ab6386b5158ce7204322e1d18697`(작업트리, 커밋 전) | skip: `validateTypePageCopy` 시그니처는 그대로고 신규 export 는 `STRONG_CLAIM_WORDS` 하나다. Grep 비시험 caller 0(`type-pages.test.ts`·`type-page-content.test.ts`·`type-index-link.test.tsx` 시험만 부른다). graphify MCP 는 worktree 훅이 막았고 `graphify explain` 은 `graph.json` 이 이 워크트리에 없다고 거부했다 | 새 규칙의 `lift < LEADING_LIFT_MIN` 을 `lift < 0` 으로 바꾸니 `끌림이 1.25 에 못 미치는 값의 풀이에…`·`끌림이 약한 값을 말하는 FAQ 답에…` 두 건이 red, `<=` 로 바꾸니 `끌림이 정확히 1.25 이면…` 한 건이 red, 되돌리니 green. 실제 문구에서는 규칙을 켠 채 고치기 전 `type page copy is valid` 가 11건 위반으로 red 였다(12번째 `가장 앞서 나오고` 는 낱말을 목록에 더해 잡음) | - 테스트: apps/web/server/type-pages/__tests__/type-page-content.test.ts ← V2 — 케이스 5개 / 경계값 2(1.2499 는 짚고 1.25 는 안 짚음)·단위 변환 0·판정 순서 0·null 빈값 0·그 밖 3(약한 값을 말하는 FAQ 답을 짚음, 다른 값을 말하는 답은 안 짚음, 센 말이 없으면 안 짚음)<br>- 테스트 이름: 제목 5개 대조, 걸린 것 없음<br>- 케이스 판단: 시나리오 5개 = 케이스 5개, 모두 V2·결함 종류 대응. 그 밖 3개는 규칙이 어느 FAQ 답을 보는지의 요구 근거이고 앞의 둘은 양성·부정 짝이다. 대체한 협력자는 생성 JSON 과 문구 상수 둘(`모킹:` 상한 안, 기존 파일과 같음)<br>주석 문체: 직역·의인화·자리 0건 |

## N. Notes

- 인수 시험(V1·V4)은 batch 14 에서 한 번씩 돈다. 빨개지면 시험을 고치지 않고 원인이 이 task 의 코드인지 시험 쪽인지 가른다. 시험 쪽(예: 시험 상수와 TASK-0a 기록의 표기 어긋남)이면 `needs_test_fix` 로 멈춘다.
- `design_md`: 화면 batch(11~14)의 impl-worker 에는 `.planning/epics/type-intro-pages-32/brief.md` 의 「4.5 프로젝트 DESIGN.md」 절을 넘긴다. 이 brief 에서 4.5 자체가 DESIGN.md 사본이고 그 아래 별도 하위 절은 없다. 화면 값(높이 56·44, 서체 크기, 실선)은 같은 brief 의 4.1·4.4 에 있다.
- 렌더 스냅숏: Product `pipeline.yaml` 의 `owns.qa.snapshots` 에 한국어 유형 골든 glob 이 있는지는 워커가 못 읽는다. 있으면(ADR-0054) 이 PR 에서 `-u` 로 `ko/type-*` 32개만 다시 뽑는다. 없으면 고치지 않고 실패 개수를 PR 본문에 적는다. 이 문서는 후자를 기본으로 보고 V4 의 `git diff --stat` 빈 출력과 맞춘다.
- D1 이 설계 원문과 다르게 가는 결정이라 무인 PR 은 draft 로 보낸다(`skills/impl-plan/SKILL.md` 판정 요약 규칙).
