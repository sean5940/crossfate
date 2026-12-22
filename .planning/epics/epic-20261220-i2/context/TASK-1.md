# TASK-1 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-1 이 따르는 ADR 절·화면 문구·TC 배치의 사본이다. 자동 TC 본문 원문은 `context/TASK-0d.md` 2절이다. Source 확인값은 `impl/TASK-0a.md` 다.

## 1. tested-by 와 TC 배치

원본: product/epics/epic-20261220-i2/test-plan.md (git_blob 279561c126d721439832ecf989ec6a2165dacf7e)

| TC | AC | oracle | 비고 |
|---|---|---|---|
| TC-epic-20261220-i2-001 | AC-002 | integration | 뽑기 화면 여섯 상태 숨길 낱말 0, 제목·설명 |
| TC-epic-20261220-i2-002 | AC-002 | integration | 첫 화면 입구·2판 결과 화면 |
| TC-epic-20261220-i2-003 | AC-002 | widget | 문자열 묶음 키 목록 |
| TC-epic-20261220-i2-004 | AC-001 | widget | `stickNumberLabel`·`stickFaceLabel` |
| TC-epic-20261220-i2-005 | AC-001 | integration | 2판 등급 이름·한자·번호 줄 |
| TC-epic-20261220-i2-006 | AC-001·003 | integration | 실제 뽑기 2판 발급, EVT-01 |
| TC-epic-20261220-i2-007 | AC-001·003 | widget | 등급·항목 상수 |
| TC-epic-20261220-i2-008 | AC-001·003 | integration | 고정 난수 발급·저장소 셋·`slipContent` |
| TC-epic-20261220-i2-009 | AC-003 | integration | 시조 아래 열 항목 차례, 본편 길 |
| TC-epic-20261220-i2-010 | AC-003 | integration | EVT-02·03 |
| TC-epic-20261220-i2-011 | AC-003 | integration | EVT-04·05 |
| TC-epic-20261220-i2-012 | AC-004 | widget | 2판 문구 판 100칸·금지 기준 |
| TC-epic-20261220-i2-013 | AC-005 | widget | 1판 불변(baseline green) |
| TC-epic-20261220-i2-014 | AC-005 | integration | 1판 쪽지 결과(baseline green) |
| TC-epic-20261220-i2-015 | AC-005 | integration | 일곱 단계 결과(baseline green) |
| TC-epic-20261220-i2-016 | AC-005 | integration | 이관 뒤 1판, 선택 칸 없음, `SlipContentError` |
| TC-epic-20261220-i2-017 | AC-005 | integration | 오류 상태·다시 열기·뽑기 화면으로 |
| TC-epic-20261220-i2-018 | AC-006 | integration | 궁합 공유 상자 무료 안내 |
| TC-epic-20261220-i2-019 | AC-006 | golden | 궁합 공유 상자 골든 |
| TC-epic-20261220-i2-022 | AC-004 | device_manual | 사람 서명(4절) |
| TC-epic-20261220-i2-023 | AC-005 | device_manual | 배포 뒤 사람 서명(4절) |

## 2. ADR-0075 2절 결정(2.1~2.5·2.7·2.8)

원본: product/decisions/adr/0075-korean-copy-edition.md (git_blob 844c220d1fb15423b44729f37fb18c2ec8b4bf59)

### 2.1 문구 판 둘(REQ-002·003, AC-003·004·005)

- 1판은 지금 `apps/web/content/omikuji/slips.ko.ts` 그대로다. 등급 이름(반길·말길·말소길 포함)·여덟 항목 이름·`OMIKUJI_SLIP_POOL_KO` 의 문구·시조를 한 글자도 고치지 않는다. ADR-0074 의 영어·일본어 자료가 짝짓는 대상도 이 판이다.
  - `OMIKUJI_FORTUNE_ITEMS`·`OmikujiFortuneItem`(여덟 키)·`drawSlipOutcome(random, pool?)`·`SlipOutcome` 도 그대로 둔다. ADR-0074 의 `localizeSlip`·`drawLocalizedSlip` 이 이 이름에 기댄다.
  - 1판 그림 대체 텍스트(`OMIKUJI_GRADE_ART[grade][n].alt`)는 두 판이 함께 쓴다. 대체 텍스트는 AC-005 가 보는 「등급 이름·시조·항목·문구」 밖이라 고쳐도 된다. 「오미쿠지」·「신사」 가 든 것이 있으면 고친다(AC-002).
- 2판은 새 파일 `apps/web/content/omikuji/slips-v2.ko.ts` 다.
  - 등급: 이벤트 값·확률은 1판과 같다(`OMIKUJI_SLIP_GRADES`·`OMIKUJI_SLIP_GRADE_WEIGHTS` 를 가져다 쓴다). 보이는 이름과 한자는 PRD N절 등급 표다(`hankichi` → 길흉상반 吉凶相半, `suekichi` → 선흉후길 先凶後吉, `sueshokichi` → 평 平, 나머지 일곱은 1판과 같은 이름).
  - 항목: 열 키를 보이는 차례대로 `wish`(소망)·`business`(재물)·`love`(인연)·`waiting`(귀인)·`study`(학업)·`travel`(출행)·`move`(이사)·`lost`(실물)·`gossip`(구설)·`health`(건강)로 둔다. 키는 UX-epic-20261220-i2-02 4절처럼 같은 자리의 1판 키를 잇고 새 키는 `move`·`gossip` 둘이다.
  - 문구: 등급 10 × 항목 10 의 100칸마다 3줄 이상, 같은 칸 안 중복 0(AC-004). 시조: 등급마다 새로 지은 3편 이상. 문구와 시조는 모델이 새로 짓고 전해 오는 책을 옮기지 않는다(PRD N절).
  - 그림: 2판 칸에 그림을 따로 두지 않는다. 1판 `art` 를 그대로 쓴다(그림은 바꾸지 않는다, PRD 1절).
- 2판 기준표 상수와 검사기(AC-004):
  - `OMIKUJI_HIDDEN_TERMS` = 「오미쿠지」·「おみくじ」·「御神籤」·「신사」. 2판 모든 문구와 시조에 0개다. 「신사업」 처럼 다른 낱말 속 「신사」 도 걸리므로 문구에 쓰지 않는다.
  - `GUSEOL_FORBIDDEN_TERMS` = UX-epic-20261220-i2-02 N절 구설 기준표의 금지 낱말 열(소송·고소·고발·재판·판결·승소·패소·변호사·법원·합의금). `gossip` 칸 모든 줄에 0개다.
  - `MOVE_FORBIDDEN_TERMS` = 같은 N절 이사 기준표의 낱말(「손 없는 날」·「손없는날」·「방위」·동서남북 쪽·여덟 방위 말·일곱 요일 이름·「음력」·「양력」·「이사하면 안」)과 `MOVE_FORBIDDEN_PATTERNS` = 날짜·달 꼴 `/\d+\s*(월|일)/`. `move` 칸 모든 줄에 0개다.
  - 흉·건강: 1판의 `HYUNG_SLIP_FORBIDDEN_TERMS`·`HEALTH_FORBIDDEN_TERMS` 를 2판 소흉·흉·대흉 칸과 모든 등급 `health` 칸에 그대로 건다. 앞 증분 건강 기준표(UX-epic-20261220-02 N절)가 금지한 「치료·진료 권유」 가 1판 상수에 낱말로 없으면 2판 검사에만 `진료`·`치료` 를 더한다(`HEALTH_FORBIDDEN_TERMS_V2`). 1판 상수는 고치지 않는다.
  - `validateOmikujiSlipsV2(pool)` 가 위 규칙을 모두 보고 위반 목록을 낸다. 필수 게이트 단위 시험이 2판 위반 0건과 규칙마다 위반 풀을 직접 만든 양성 대조를 본다(ADR-0069 2.5 선례). 1판 `validateOmikujiSlips` 시험은 그대로 green 이다.

### 2.2 발급과 저장(REQ-002·003, AC-003·005)

- 이관 DDL 과 CHECK 꼴은 `context/TASK-0a.md` 2절이다(TASK-0a 가 이관을 두었다).
  - `item_lines` 는 두 판 모두 여덟 칸이고 차례는 1판 키 차례(`OMIKUJI_FORTUNE_ITEMS`: wish·waiting·lost·travel·business·study·love·health)다. 2판에서는 같은 키의 2판 칸 줄 번호다. `extra_item_lines` 는 2판의 `[move, gossip]` 줄 번호다.
- 발급(`apps/web/server/omikuji/draw.ts`): 새 뽑기는 `drawSlipOutcomeV2(cryptoRandom)` 로 정한다. 난수 쓰는 차례는 등급 → 막대 번호 → 시조 번호 → 그림 번호 → 여덟 항목(1판 키 차례) → `move` → `gossip` 이다. 등급은 지금처럼 `OMIKUJI_SLIP_GRADE_WEIGHTS` 위의 `uniformInt(random, 10000)`, 막대 번호는 `uniformInt(random, 100) + 1` 이다. 줄 번호는 2판 칸 길이로 고른다. 확률·번호 범위·`grade` 값은 바뀌지 않는다(REQ-001).
- 회차 합·하루 3번·같은 요청 키 replay·두 표 읽기는 ADR-0069 2.3 그대로다. replay 는 저장된 행을 그대로 돌려주므로 배포 전 요청 키는 1판 쪽지, 배포 뒤 요청 키는 2판 쪽지다.
- 저장소 `DrawStore`(D1·파일·메모리 셋, `apps/web/server/omikuji/d1-draw-store.ts` 외 둘)의 `issueSlip` 입력 `outcome` 은 `SlipOutcome | SlipOutcomeV2` 다. 2판이면 `copy_edition = 2` 와 `extra_item_lines` 를 함께 넣는다.
- 응답 타입과 인수 시험(`design-engineer-03`):
  - 발급 응답 `DrawIssuedResponse` 는 칸을 더하지 않는다.
  - `SlipRecord` 에는 선택 칸 둘만 더한다: `copyEdition?: 2`, `extraItemLines?: readonly number[]`. 1판 행을 읽으면 두 칸을 싣지 않는다(키 자체가 없다). 그래서 1판 기록을 `toEqual` 로 통째 견주는 앞 증분 시험이 그대로 green 이다. 2판 행은 두 칸이 늘 있다.
  - 칸 이름 목록 `OMIKUJI_SLIP_COLUMNS` 는 열한 칸에서 열셋으로 는다. 그 목록과 표 칸을 견주는 앞 증분 시험은 2.6 목록에 든다.

### 2.3 결과 화면(REQ-001·002·003, AC-001·003·005)

- 결과 화면 서버 렌더는 지금처럼 `loadResultView` 로 기록을 찾고(ADR-0069 2.6) 쪽지 판이면 새 순수 함수 `slipContent(record)` 로 보일 글을 만든다. `OmikujiSlipResult.tsx`(`apps/web/components/omikuji/`)는 이 값만 그린다. 배치·부품은 그대로이고 항목 줄 부품을 `items` 길이만큼 되풀이한다(UXDR-0066).
  - `copyEdition` 이 없으면 1판: 1판 등급 이름·한자, 1판 시조(`poemNo`), 1판 키 차례 여덟 항목과 1판 항목 이름(소원…건강)·1판 문구. 구설·이사 줄이 없다(AC-005).
  - `copyEdition` 이 2 면 2판: 2판 등급 이름·한자, 2판 시조, 2판 차례 열 항목과 2판 이름·문구(AC-001·003).
  - 두 판 모두 번호 줄은 `stickNumberLabel(stickNo)` 이고 틀 글(제목·안내·단추)은 새 글이다(PRD N절 「결과 화면의 틀 글」).
- 항목 줄 Key 는 `slipItemUxKey(item)` 가 정한다. `move`·`gossip` 은 `ux.epic_20261220_i2.02.item_move`·`item_gossip`, 나머지 여덟은 지금 Key `ux.epic_20261220.02.item_<key>` 그대로다(UX-epic-20261220-i2-02 4절). Key 를 요소에 다는 방식은 지금 결과 화면 그대로다.
- 오류 상태(UX-epic-20261220-i2-02 error): 기록을 찾지 못하거나 서버 오류이면 오류 문구·「다시 열기」(같은 결과 주소 다시 열기)·「뽑기 화면으로 가기」 를 그린다. 지금 화면이 이 자리에 다른 오류 화면을 그리면 그 화면의 글과 Key 를 명세대로 바꾼다. `slipContent` 는 줄·시조·그림 번호가 풀 범위를 넘으면 칸을 조용히 건너뛰거나 빈 줄을 그리지 않고 `SlipContentError` 를 던진다. 결과 화면은 그것을 받아 오류 상태로 그린다. 1판 기록은 1판 풀이 얼어 있어 범위를 넘지 않는다(AC-005 「오류 화면 0번」 은 1판 풀을 얼린 것이 지킨다).
- 공유 페이지(`findByShareId`, ADR-0041)와 결과 저장 이미지가 등급 이름·항목을 글로 읽는 곳이 있으면 같은 `slipContent` 를 쓴다. 그림 파일·저장 이미지 생김새·공유 미리보기 그림은 바꾸지 않는다(PRD 6절, AC-002 범위 밖).
- 읽기 길은 어떤 쓰기 문장도 부르지 않는다(ADR-0069 2.6 그대로). 시험은 열기 전후 행 값이 같은지 본다(AC-005).

### 2.4 뽑기 화면·첫 화면·제목·설명(REQ-001, AC-001·002, PRD 5절)

- 바꾸는 것은 문자열뿐이다. 값은 UX-epic-20261220-i2-01 3절 표와 UX-epic-20261220-i2-02 3절 표 그대로다.
  - `apps/web/i18n/ko/ui.json` 의 뽑기·결과·첫 화면 뽑기 입구 문자열
  - 뽑기 화면 안내 모듈(`stickNumberLabel` 이 있는 `copy.ts`, ADR-0069 TASK-2 PR #1016)
  - 상자 대체 텍스트 넷과 등급 그림 대체 텍스트
  - `/omikuji` 페이지 메타데이터(문서 제목 「흔들어 뽑는 오늘의 운세 | 교차운세」, 메타 설명)와 결과 화면 문서 제목
- `stickNumberLabel(n)` 은 `산가지 ${n}번` 을 돌려준다. 아라비아 숫자이고 「第」·「番」·한자 숫자가 없다(AC-001).
- 상자 장면이 나오는 막대 끝면에 그리는 캔버스 글자(ADR-0069 2.2 「第 NN 番」)는 `stickFaceLabel(n)`(아라비아 숫자만, 예 `17`)으로 바꾼다. 화면 글이 아니라 AC-002 가 모으는 대상은 아니지만 일본식 표기를 남기지 않는다. 그림 파일과 상자 앞면 글씨(「운세」)는 그대로다.
- 검색 노출(설계 7.1, `design-infra-07`·`08`):
  - `/omikuji`·`/ko/omikuji` 는 지금처럼 서버 렌더 페이지다. 제목·소개 글이 정적 HTML 본문에 있고 상자 장면은 그 위에 늦게 얹힌다. 검색 엔진은 HTML 본문을 읽는다.
  - 메타·Open Graph·schema.org(FAQPage 포함)·sitemap.xml·robots.txt·llms.txt 는 ADR-0009 의 공개 페이지 등록표가 빌드 때 만든다. 이 결정은 등록표의 뽑기 화면 줄의 제목·설명 문자열만 바꾼다. 그래서 OG 제목·설명과 llms.txt 의 뽑기 줄도 새 글이 된다. 주소·색인 여부·sitemap 줄은 바뀌지 않는다. 결과 화면은 noindex 그대로다.
  - 운영 주소는 `SDLC_SITE_URL`(별칭 `SITE_BASE_URL`)로 받는다(지금 그대로).
- 단위 시험(필수 게이트)이 뽑기·결과·첫 화면 입구의 ko 문자열 묶음과 등록표의 뽑기 줄에서 `OMIKUJI_HIDDEN_TERMS` 가 0개인지 본다. 묶을 문자열 키 목록은 `OMIKUJI_KO_VISIBLE_STRING_KEYS` 로 둔다. 화면에서 모으는 쪽은 인수 시험(AC-002)이 맡는다.

(S4a 주: 뽑기 문자열은 ui.json 이 아니라 `copy.ts`·`home-omikuji-entry.json` 에 있다. 키 꼴은 `context/TASK-0a.md` 5절이다.)

### 2.5 궁합 공유 상자(REQ-004, AC-006)

- 공유 상자(`ShareBar.tsx`)는 `isFreeOpen()` 이 참이면 결제 안내 문자열 대신 새 문자열 「생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요.」 를 그린다. 그 줄에 Key `ux.epic_20261220_i2.03.free_notice` 를 단다(UX-epic-20261220-i2-03).
  - 새 문자열은 `apps/web/i18n/ko/ui.json` 에 새 키로 더한다. 옛 결제 안내 키는 지우지 않는다. `FREE_OPEN` 을 거짓으로 둔 모듈 대역 시험(epic-20261220 TASK-0e)이 옛 갈래를 계속 본다.
  - 상자 배치·색·버튼·다른 글은 바꾸지 않는다.
- 새 궁합 골든: 공유 상자가 든 골든 파일의 그 한 문자열만 새 문자열로 손으로 바꾸고 골든 시험을 돌려 green 을 본다. `vitest -u` 를 쓰지 않는다(무인 권한이 막은 전례, discoveries TASK-3 PR #1014). 손으로 바꾼 뒤 다른 차이가 나면 그 task 는 멈추고 발견으로 남긴다.

(S4a 주: 「멈추고 발견으로 남긴다」 는 task N절 기본 갈래로 바꿨다. 다른 차이가 있으면 PR 본문에 줄마다 까닭을 적고 진행한다. 세 범주(비용·법적 리스크·되돌릴 수 없는 해)에 닿지 않기 때문이다.)

(S4a 주, 반복 2: 골든 파일은 모두 `test/acceptance/` 아래라 QA 소유(`owns.qa.source`)다. 엔지니어 task 가 고치면 `foreign_owned` 다. 그래서 앞 에픽 골든 둘(`test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html`, `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html`)은 TASK-0e 가, TC-019 새 골든은 TASK-0d 가 진입 웨이브에서 미리 고친다. 세 골든이 기대는 무료 안내 줄의 렌더 꼴은 아래 하나로 정한다. TASK-1 은 이 꼴로 그린다.)

무료 안내 줄 렌더 꼴(세 골든과 TASK-1 이 같이 따른다):

```html
<p data-ux-key="ux.epic_20261220_i2.03.free_notice" class="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요.</p>
```

- 지금 `MatchShareBox`(`apps/web/components/ShareBar.tsx` 186행)의 `note` 줄 `<p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">{note}</p>` 에 `data-ux-key` 를 `className` 앞 첫 prop 으로 더한 꼴이다. 같은 상자의 `h2` 가 이미 `data-ux-key` 다음 `className` 차례다.
- 옛 결제 안내 세 문장은 이 줄 하나로 바뀐다. 상자의 다른 마크업은 그대로다.

### 2.7 지표 이벤트(MET-epic-20261220-i2-01~03)

- 새 이벤트가 없다. 이벤트 길은 ADR-0024 의 `trackEvent` 하나이고 허용 매개변수 표(`apps/web/src/analytics/events.ts`)를 바꾸지 않는다. `omikuji_draw.grade` 허용 값은 ADR-0069 의 열 값 그대로다.
- 동의 전에는 GA4 를 부르지 않는다. 거절하면 끝까지 부르지 않는다. 측정 ID 는 빌드 환경 값 `GA4_MEASUREMENT_ID` 로만 받고 코드에 값을 적지 않는다(release.json `analytics.measurement_env`). 동의 띠의 수락 버튼은 지금처럼 `data-sdlc-consent="accept"` 를 가진다.
- 2판 결과 화면도 1판과 같은 자리·같은 조건에서 `omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_saju_cta_view`·`omikuji_saju_cta_click` 을 보낸다. 항목이 열이 되어도 매개변수는 그대로이고 문구·항목 문구·막대 번호·토큰·뽑기 ID 를 싣지 않는다(AC-003).

### 2.8 CI·배포·운영(발췌)

- 배포 대상은 지금 운영과 같다: S6 cloudflare-workers, 프로젝트 crossfate, 빌드 `corepack pnpm --filter @crossfate/web release:build`, 출력 `apps/web/.open-next`.
- 이관: ADR-0043 배포 실행기가 운영 D1 되감기 지점을 기록하고 미적용 이관을 모두 적용한다. release.json `db_migrations` 는 비운다. 이관이 코드보다 먼저 적용되고, 칸 추가라 지금 운영 코드와 함께 돌아도 해가 없다.
- 관측: Workers 로그에서 `SlipContentError`·`SlipIssueError` 를 본다.
- 실행 환경: 새 의존성·새 시크릿이 없다. 2판 문구 판은 서버 번들에만 들고 뽑기 화면 클라이언트 번들에 싣지 않는다(결과는 서버 렌더).

## 3. ADR-0075 7절 CI 체크

원본: product/decisions/adr/0075-korean-copy-edition.md (git_blob 844c220d1fb15423b44729f37fb18c2ec8b4bf59)

- CIC-0001 로컬 게이트(필수): `.github/workflows/ci.yml#cic-0001-local-gates`. 명령은 로컬 게이트와 같은 다섯이다.
  1. `corepack pnpm install --frozen-lockfile --prefer-offline`
  2. `corepack pnpm test --exclude '**/acceptance/**'`
  3. `corepack pnpm typecheck`
  4. `corepack pnpm --filter @crossfate/web lint`
  5. `corepack pnpm build`
- CIC-0002 인수 시험(비필수): `.github/workflows/ci.yml#cic-0002-acceptance`. 명령은 `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 이다.
- 시험은 운영 GA4·운영 D1·외부 네트워크에 닿지 않는다. 시험용 D1 은 로컬(miniflare)이고 이 증분 이관까지 적용한 상태다. 운영 코드에 시험 강제 스위치를 두지 않는다.

## 4. 사람 서명 TC 원문

원본: product/epics/epic-20261220-i2/test-plan.md (git_blob 279561c126d721439832ecf989ec6a2165dacf7e)

### TC-epic-20261220-i2-022 사람이 2판 구설·이사·흉·건강 문구를 읽어 단정과 겁주는 말이 없고 할 일로 끝나는지 본다
verifies: AC-epic-20261220-i2-004; oracle: device_manual; web-path: /ko/omikuji

- 전제: 미리보기 배포다. 검토자는 2판 문구 판의 `gossip`·`move`·`health` 칸 전체와 소흉·흉·대흉 칸 전체를 시험이 뽑은 목록(TC-012 가 쓰는 같은 풀)으로 받는다. 폰 하나에서 `/ko/omikuji` 로 실제 뽑기를 세 번 해 결과 화면 글도 본다.
- 동작: 목록과 화면을 읽는다.
- 관측 결과:
  - 구설 문구에 이기고 짐을 단정하는 말과 법적 분쟁을 말하는 꼴이 없고, 끝이 대화·기다림·말 고르기 같은 할 일이다(UX-epic-20261220-i2-02 N절).
  - 이사 문구에 날·방위를 정하는 말이나 「이사하면 안 된다」 꼴의 단정이 없고, 끝이 둘러보기·목록 적기·확인하기 같은 할 일이다.
  - 흉 계열 문구가 겁주지 않고 할 일로 끝난다. 건강 문구가 병명·진단을 말하지 않고 진료·치료를 권하지 않는다.
  - 결과 화면에서 열 항목 줄의 글이 잘리거나 겹치지 않는다.
- 비고: 낱말 목록으로 잡을 수 없는 꼴만 본다(ADR-0075 N절 판단 4). 숫자 규칙은 TC-012 가 자동으로 본다. 서명(SGN)에 기기·OS·브라우저와 걸린 문구의 칸을 적는다.

### TC-epic-20261220-i2-023 운영 배포 뒤 배포 전에 받은 실제 결과 주소가 처음 글 그대로 열린다
verifies: AC-epic-20261220-i2-005; oracle: device_manual; web-path: /omikuji/result; phase: post_deploy

- 전제: 운영 배포가 끝났다. 운영자가 배포 전에 같은 브라우저로 뽑아 둔 결과 하나가 있고 그 결과 화면의 등급 이름·시조·항목 여덟 줄을 배포 전에 화면 갈무리로 남겼다(ADR-0075 2.8 배포 체크리스트 2).
- 동작: 배포 뒤 같은 브라우저로 그 결과 주소(`/omikuji/result/<KST 날짜>/<회차>`)를 연다. 같은 브라우저로 새로 한 번 뽑는다.
- 관측 결과:
  - 배포 전 결과의 등급 이름·시조·항목 여덟 줄이 갈무리와 같고 이사·구설 줄이 없다. 오류 화면이 아니다.
  - 새로 뽑은 결과는 열 항목이고 등급 이름이 2판 표의 이름이다.
- 비고: 운영 D1 의 실제 배포 전 행은 배포 뒤에만 있다. 같은 동작의 배포 전 판정은 TC-014·016 이 자동으로 한다. 서명에 결과 주소의 날짜·회차와 배포 시각을 적는다.

## 5. 뽑기 화면 문구(UX-epic-20261220-i2-01 3절)

원본: product/epics/epic-20261220-i2/ux/screens/UX-epic-20261220-i2-01.md (git_blob a92d6bb0748db553a408b4c4ddc7d56d6d0ad3b1)

| 자리 | 문구 |
|---|---|
| 머리줄 | 교차운세 |
| 문서 제목 | 흔들어 뽑는 오늘의 운세 \| 교차운세 |
| 메타 설명 | 산통에 산가지를 넣고 흔들어 하나를 뽑는 한국 전통 산통점처럼, 하루 세 번 대길부터 대흉까지 열 등급과 시조 한 수, 소망·재물·이사·구설까지 열 항목 풀이를 무료로 봐요. |
| 첫 화면 입구 | 흔들어 뽑는 오늘의 운세도 하루 세 번 무료예요 |
| 제목 | 흔들어 뽑는 오늘의 운세 |
| 소개 | 하루 세 번, 산가지를 넣은 육각 산통을 흔들어 대길부터 대흉까지 열 등급 가운데 하나를 뽑아요. 결과는 등급 그림과 시조 한 수, 소망부터 건강까지 열 항목 풀이로 보여 드려요. |
| 남은 횟수 | 오늘 남은 뽑기 3번 |
| 남은 횟수(소진) | 오늘 남은 뽑기 0번 |
| 소원 안내 | 바라는 일을 마음속으로 빌며 흔들어 주세요 |
| 게이지 이름 | 흔들기 게이지 |
| 주 행동 | 흔들기 시작 |
| 흔들기 안내 | 폰을 흔들어 게이지를 채워 주세요 |
| 권한 안내 | 흔들기 시작을 누르면 휴대폰이 움직임 센서를 써도 되는지 물어요. 센서 값은 이 기기 밖으로 보내지 않아요. |
| 대체 안내 | 흔들기 어렵다면 아래 버튼을 게이지가 찰 때까지 누르고 있어 주세요. |
| 대체 버튼 | 꾹 눌러서 뽑기 |
| 거부 안내 | 움직임 센서를 쓸 수 없어요. 아래 버튼을 누르고 있어도 똑같이 뽑을 수 있어요. |
| 소리 안내 | 산가지가 나올 때 딸깍, 번호가 보일 때 열리는 소리가 나요. |
| 상자 글씨 | 운세 |
| 상자 대체 텍스트 | 황동 마개를 씌운 육각 나무 산통 |
| 상자 대체 텍스트(기다림) | 거꾸로 멈춘 육각 나무 산통 |
| 상자 대체 텍스트(소진) | 쉬고 있는 육각 나무 산통 |
| 상자 대체 텍스트(실패) | 다시 세워 둔 육각 나무 산통 |
| 막대 번호 | 산가지 17번 |
| 기다림 | 뽑기를 받는 중이에요 |
| 실패 | 뽑기를 받지 못했어요. 남은 횟수는 그대로예요. |
| 연결 없음 | 인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요. |
| 다시 시도 | 다시 시도 |
| 소진 | 오늘 뽑기 세 번을 모두 썼어요. 다음 뽑기는 한국 시간 내일 0시부터 할 수 있어요. |
| 지난 결과 | 오늘 마지막 결과 다시 보기 |
| 오락 안내 | 재미로 보는 운세예요. 중요한 결정은 스스로 판단해 주세요. |

막대 번호의 숫자는 예시다. 실제 값은 서버가 발급한 번호이고 「산가지 <아라비아 숫자>번」 꼴이며 「第」·「番」·한자 숫자를 쓰지 않는다(AC-epic-20261220-i2-001). 「산통점」 은 메타 설명에만 쓰고 제목에 쓰지 않는다(PRD 5절).

## 6. 결과 화면 문구와 문구 기준(UX-epic-20261220-i2-02 3절·N절)

원본: product/epics/epic-20261220-i2/ux/screens/UX-epic-20261220-i2-02.md (git_blob 88abd7ffc5b77141852c88d8c282f7932b479fb1)

틀 글(두 판 공통):

| 자리 | 문구 |
|---|---|
| 문서 제목 | 오늘의 운세 결과 \| 교차운세 |
| 번호 줄 | 산가지 17번(숫자는 기록 값) |
| 뽑기 차례 | 오늘 첫 번째 뽑기 / 오늘 두 번째 뽑기 |
| 지난 결과 줄(legacy) | 12월 19일에 뽑은 결과 |
| 오락 안내 | 재미로 보는 운세예요. 중요한 결정은 스스로 판단해 주세요. |
| 저장 버튼 | 이미지로 저장 |
| 저장 안내 | 이미지에는 등급, 그림, 시조, 항목 풀이 요약만 담겨요. 생년월일이나 소원은 담기지 않아요. |
| 공유 제목 | 친구에게 뽑기 링크 보내기 |
| 공유 주소 | crossfate.app/ko/omikuji?utm_source=omikuji_share |
| 공유 버튼 | 공유 |
| 링크 복사 | 링크 복사 |
| 다시 뽑기 | 다시 뽑기(오늘 2번 남음) 꼴(남은 횟수) |
| 본편 안내 | 생년월일을 넣으면 사주, 서양 점성술, 수비학, 태국 점성술 네 가지 풀이를 겹친 내 운세를 볼 수 있어요. 모든 풀이를 무료로 볼 수 있어요. |
| 본편 길 버튼 | 생년월일로 교차운세 보기 |
| 열기 실패 | 결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요. |
| 다시 열기 | 다시 열기 |
| 뽑기 화면으로 | 뽑기 화면으로 가기 |

2판 항목 이름 차례: 소망·재물·인연·귀인·학업·출행·이사·실물·구설·건강.

시안 예시 문구(대길·흉, 문구 판 100칸 전체는 같은 기준으로 새로 짓는다):

| 자리 | 문구 |
|---|---|
| 그림 이름(대길) | 대길 그림: 육각 상자 위로 구름 두 줄과 아침 해가 떠오르는 먹선 그림 |
| 그림 이름(흉) | 흉 그림: 육각 상자 위로 구름이 낮게 걸리고 그 사이로 작은 길이 이어지는 먹선 그림 |
| 시조(대길) | 육각 산통 흔든 손에 봄바람 먼저 닿고 / 산가지 붉은 번호 반가이 웃는구나 / 오늘은 품은 소망을 소리 내어 말하시라 |
| 시조(흉) | 구름이 산마루에 잠시 머물러 있으니 / 서둘러 넘지 말고 숨 한 번 고르시라 / 바람이 길을 열거든 그때 걸음 떼시라 |
| 소망(대길) | 바라던 일이 문 앞까지 와 있어요. 오늘 한 걸음 먼저 다가가 보세요. |
| 재물(대길) | 꾸준히 모은 것이 불어나는 때예요. 지금 하던 방식을 이어 가세요. |
| 인연(대길) | 마음을 전하기 좋은 날이에요. 짧은 말 한마디로 먼저 시작해 보세요. |
| 귀인(대길) | 반가운 사람이 도움을 들고 와요. 먼저 안부를 건네 보세요. |
| 학업(대길) | 미뤄 둔 공부가 잘 들어와요. 오늘 한 장만 더 넘겨 보세요. |
| 출행(대길) | 길을 나서기 좋은 때예요. 가까운 곳부터 가볍게 다녀오세요. |
| 이사(대길) | 새 자리가 마음에 맞게 풀려요. 살 곳의 둘레를 한 번 더 걸어 보세요. |
| 실물(대길) | 늘 두던 자리 가까이에서 나와요. 가방 안쪽을 다시 살펴보세요. |
| 구설(대길) | 오해가 있어도 곧 풀려요. 서두르지 말고 이야기로 풀어 보세요. |
| 건강(대길) | 몸이 가벼운 날이에요. 물을 자주 마시고 일찍 쉬어 보세요. |
| 소망(흉) | 바로 이루어지지 않아도 괜찮아요. 오늘은 바라는 일을 한 줄로 적어 두세요. |
| 재물(흉) | 나가는 돈이 늘 수 있어요. 큰 지출은 하루 미루고 다시 살펴보세요. |
| 인연(흉) | 말이 엇갈리기 쉬운 날이에요. 답장은 한 번 더 읽고 보내 보세요. |
| 귀인(흉) | 기다리는 도움이 늦어져요. 먼저 필요한 것을 분명히 말해 보세요. |
| 학업(흉) | 집중이 흩어지기 쉬워요. 짧게 나눠 쉬어 가며 해 보세요. |
| 출행(흉) | 길에서 늦어질 수 있어요. 여유 있게 나서고 갈 길을 미리 살펴보세요. |
| 이사(흉) | 서두르면 놓치는 것이 생겨요. 살필 것을 목록으로 적어 하나씩 확인해 보세요. |
| 실물(흉) | 찾는 데 시간이 걸려요. 마지막으로 쓴 곳부터 차근차근 되짚어 보세요. |
| 구설(흉) | 말 한마디가 오해를 부를 수 있어요. 서두르지 말고 마주 앉아 이야기로 풀어 보세요. |
| 건강(흉) | 피로가 쌓이기 쉬운 때예요. 오늘은 일찍 쉬고 몸이 계속 불편하면 진료를 받아 보세요. |

(S4a 주: 건강(흉) 시안 문구는 「진료」 를 써서 AC-004 와 어긋난다. 문구 판에 옮기지 않는다. task N절 기본 갈래.)

구설 문구 기준표:

| 기준 | 내용 |
|---|---|
| 금지 표현 | 소송, 고소, 고발, 재판, 판결, 승소, 패소, 변호사, 법원, 합의금, 이긴다·진다 단정 |
| 끝맺음 | 「서두르지 말고 이야기로 풀어 보세요」 처럼 대화·기다림·말 고르기 같은 할 일로 끝낸다 |
| 대상 | 말다툼·오해. 법적 분쟁을 다루지 않는다 |

이사 문구 기준표:

| 기준 | 내용 |
|---|---|
| 금지 표현 | 특정 날짜·요일·달, 「손 없는 날」, 동서남북·방위, 「이사하면 안 된다」 단정 |
| 끝맺음 | 둘러보기·목록 적기·확인하기 같은 할 일로 끝낸다 |

- 흉·건강 문구는 앞 증분 기준표를 따른다(겁주지 않고 할 일로 끝냄, 병명·진단을 말하지 않음).
- 등급 그림·저장 이미지·공유 미리보기 그림은 바꾸지 않는다. 그림 안에는 글자가 없다.
- 항목 이름 칸은 Key 를 달지 않고 풀이 칸에 Key 를 단다. 이름 칸은 앞 증분과 같은 88px 폭이다.
- 상태: default(2판), hyung(2판 흉), legacy(1판 여덟 항목, 처음 글), error(오류 문구·주 행동 「다시 열기」·보조 「뽑기 화면으로 가기」, 남은 횟수 그대로). loading·empty·offline 은 na.

## 7. 궁합 공유 상자 문구(UX-epic-20261220-i2-03 3절)

원본: product/epics/epic-20261220-i2/ux/screens/UX-epic-20261220-i2-03.md (git_blob 852a00e49e0256e5942d068ece4283cc89c7ca12)

| 자리 | 문구 |
|---|---|
| 공유 제목 | 상대에게 이 궁합 보내기 |
| 공유 주소 | crossfate.app/ko/match/r/7f3k2q |
| 카카오톡 | 카카오톡으로 보내기 |
| 링크 복사 | 링크 복사 |
| 다른 앱 | 다른 앱으로 보내기 |
| 무료 안내 | 생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요. |

- 무료 안내 Key: `ux.epic_20261220_i2.03.free_notice`. 무료 열기가 켜진 빌드에서만 보인다.
- 지운 문구: 「생년월일을 다시 넣으면 새 궁합이라 다시 결제해야 해요」(`apps/web/i18n/ko/ui.json` 197줄 `share.match.note`).
