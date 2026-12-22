<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-22
last-reviewed: 2026-12-22
status: draft
epic-key: epic-20261220-i2
task-id: TASK-0a
input-docs:
  - .planning/epics/epic-20261220-i2/brief.md
  - .planning/epics/epic-20261220-i2/tasks/TASK-0a.md
  - .planning/epics/epic-20261220-i2/context/TASK-0a.md
related:
  - /Users/green5940/Product/crossfate/decisions/adr/0075-korean-copy-edition.md
supersedes: null
superseded-by: null
---

# Impl: TASK-0a 2판 문구 판·발급·결과 보기 스텁과 이관 0014

## 판정 요약

- 만드는 것: ADR-0075 6절 이름을 스텁으로 두고 이관 0014 를 더한다. 발급·결과·공유 상자의 동작은 그대로다.
- 지금 판정할 것: 아래 미결 사안 둘이다. 이관을 miniflare 에 적용해 보지 못했고 CHECK 를 ADR 글과 다르게 썼다.
- 남은 위험: 둘째 CHECK 는 다른 칸(`copy_edition`)을 가리킨다. Node 내장 SQLite 는 받았지만 로컬 D1 에서는 아직 못 봤다.
- 고른 CHECK 꼴: ADR-0075 2.2 의 꼴에 `extra_item_lines is not null` 하나를 더했다. 줄인 꼴은 쓰지 않았다.
  - ADR 글 그대로면 번호가 null 인 2판 행이 들어간다. 식이 null 이 되고 SQLite CHECK 는 null 을 통과시킨다. 시험으로 재현했다.
  - 「2판 행은 두 칸이 늘 있다」 는 ADR 의 뜻과 TC-epic-20261220-i2-016 의 기대를 지키는 쪽을 골랐다.
- 확인 1: `isFreeOpen()` 은 늘 참이고 환경 값에 기대지 않는다. 공유 상자 task 를 시작해도 된다.
- 확인 8: 저장소 루트 `docs/` 는 배포에 들지 않는다. 약관 초안 자리를 옮기지 않아도 된다.
- 키 꼴: `OMIKUJI_KO_VISIBLE_STRING_KEYS` 의 키는 `ui:`·`home-omikuji-entry:`·`copy:` 접두에 점 경로를 잇는다. 뽑기 글이 ui.json 밖에 있어서다. 목록은 TASK-1 이 채운다.
- 저장 방식: 2판 값을 `issueSlip` 에 넘겨도 세 저장소 모두 1판 행을 남긴다. 2판 저장은 TASK-1 이 켠다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|
| 이관 0014 를 로컬 D1(miniflare)에 적용한 결과 | 사람 또는 TASK-1 | `corepack pnpm --filter @crossfate/web d1:local` 을 돌린다. 거부되면 0014 의 둘째 CHECK 를 `extra_item_lines is null or (json_valid(extra_item_lines) and json_array_length(extra_item_lines) = 2)` 로 줄인다. 무인 권한이 이 명령을 막아 돌리지 못했다 |
| ADR-0075 2.2 의 이관 SQL 과 실제 0014 의 차이 | S4a | ADR 의 둘째 CHECK 에 `extra_item_lines is not null` 을 더한다고 적는다 |

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 충족 · static 게이트 래퍼 `GATE_VERIFY_RESULT=green`(관련 단위 시험·타입·린트·설치). 래퍼가 task 모드라 전체 단위 시험과 빌드는 PR 의 CI 가 돈다<br>V2 충족 · unit `adr-0075-exports.test.ts`<br>V3 충족 · static 1판 파일 diff 없음<br>V4 일부 · unit `omikujiSlipsCopyEditionMigration.test.ts` 가 Node SQLite 에 0014 를 적용해 green. `d1:local` 은 무인 권한에 막혀 못 돌렸다<br>V5 충족 · 이 문서 N절<br>V6 충족 · static 인수 시험·`.github/` 경로 0개 | 미사용. worktree 에 그래프 파일이 없어 `git grep` 으로 `SLIP_COLUMNS` 참조를 모두 봤다 | 구현 전 새 시험 3파일은 모듈 없음으로, `adr-0069-exports` 는 칸 수로 red 였다. 메모리 저장소가 2판 키를 흘리는 결함은 `slip-store` 시험이 red 로 잡았다. CHECK 를 고치기 전 「2판에 더한 항목 없음 은 거절한다」 가 red 였다 | 테스트: 새 3파일 `apps/web/test-support/__tests__/adr-0075-exports.test.ts`(이름·시그니처·상수값), `apps/web/test-support/__tests__/omikuji-ko-strings.test.ts`(키 해석과 없는 키), `apps/web/lib/__tests__/omikujiSlipsCopyEditionMigration.test.ts`(옛 행 기본값, CHECK 가 받는 짝과 거절하는 짝)<br>고친 2파일 `apps/web/test-support/__tests__/adr-0069-exports.test.ts`(칸 열셋), `apps/web/server/omikuji/__tests__/slip-store.test.ts`(읽은 행에 문구 판 키가 없음)<br>테스트 이름: 한국어 서술형<br>케이스 판단: 스텁의 빈 값은 단언하지 않고 뒤 task 에서도 참인 값과 꼴만 본다<br>주석 문체: 한국어 평서문 |

## N. Notes

ADR-0075 N절 확인 항목의 답이다. 줄 번호는 이 task 를 마친 뒤 기준이다. 따로 적지 않은 경로는 `apps/web/` 아래다.

### 확인 1. 무료 열기

- `server/paid-sale/free-open.ts` 의 `FREE_OPEN: boolean = true` 상수를 `isFreeOpen()` 이 그대로 돌려준다.
- 빌드 환경 값을 읽지 않으므로 운영 빌드도 같은 값을 쓴다.

### 확인 2. 숨길 낱말 넷이 나오는 자리

`git grep` 으로 `apps/web`·`packages`·`scripts` 를 훑었다. 화면에 보이는 자리는 둘이다.

| 구분 | 자리 | 낱말 |
|---|---|---|
| 보이는 글 | `components/omikuji/copy.ts:79` `OMIKUJI_DRAW_COPY_KO.lead` | 오미쿠지 |
| 보이는 글(대체 텍스트) | `components/omikuji/copy.ts:82` `OMIKUJI_DRAW_COPY_KO.boxAlt` | 오미쿠지 |
| 주석 | `components/omikuji/OmikujiServiceNameLine.tsx:5`, `components/omikuji/box-3d/scene.ts:2`, `components/omikuji/calm.ts:2` | 오미쿠지 |
| 주석 | `content/omikuji/slips.ko.ts:2`, `content/omikuji/verses.ko.ts:2`, `lib/copy/haeyo.ts:206`, `migrations/0013_omikuji_slips.sql:1` | 오미쿠지 |
| 주석 | `server/omikuji/grades.ts:2`, `server/omikuji/paths.ts:2`, `test-support/omikuji.ts:2,199` | 오미쿠지 |
| 시험(글을 단언) | `components/omikuji/__tests__/bucket-slot-visibility.test.tsx:90`, `server/omikuji/__tests__/omikuji.test.ts:308,311` | 오미쿠지 |
| 시험(이름·주석) | `server/seo/__tests__/page-seo.test.ts:46`, `test-support/__tests__/omikuji-site-chrome.test.tsx:3,4` | 오미쿠지 |
| 시험 자료 | `test-support/__fixtures__/judgment-regression-base.json`, `test-support/__fixtures__/pillar-golden.json` | 신사(사주 간지라 뜻이 다르다) |

- 「おみくじ」 와 한자 표기는 고치기 전 코드에 없었다. 지금은 `content/omikuji/slips-v2.ko.ts` 의 `OMIKUJI_HIDDEN_TERMS` 와 그 시험에만 있다.
- 페이지 메타데이터·공개 페이지 등록표·구조화 데이터에는 네 낱말이 없다.
- 낱말 넷은 아니지만 한자 번호 글이 화면에 나오는 자리가 있다. `components/omikuji/copy.ts:47`·`:160` 과 상자 장면 `components/omikuji/box-3d/scene.ts` 100~113행의 캔버스 글자다. 앞의 것을 단언하는 시험은 `components/omikuji/__tests__/draw-panel-box-flow.test.tsx:169,310` 과 `server/omikuji/__tests__/omikuji.test.ts:286` 이다.
- TASK-1 이 목록에 담을 뽑기 글의 출처는 `components/omikuji/copy.ts` 와 `i18n/ko/home-omikuji-entry.json` 이다. `components/open-step/` 의 무료 열기 글처럼 컴포넌트에 바로 적힌 글은 이 키 꼴로 못 가리킨다.

### 확인 3. 이관 번호와 CHECK 꼴

- `origin/main` 의 마지막 이관은 0013 이다. 새 파일은 `migrations/0014_omikuji_slips_copy_edition.sql` 이다.
- 칸 차이 고정 시험 `sqliteD1UpTo.test.ts`·`consent-record.test.ts` 는 0005 기준이라 고치지 않았다.
- 다른 칸을 가리키는 CHECK 를 Node SQLite 가 받았다. ADR 글에 null 조건을 더한 이유는 「판정 요약」 에 있다. miniflare 적용은 「판정 요약」 의 미결 사안이다.

### 확인 4. 건강 금지 낱말

- `content/omikuji/slips.ko.ts:614` `HEALTH_FORBIDDEN_TERMS` 는 「병」·「치료」·「진료」·「처방」·「복용」·「약을 드」·「병원」 이다.
- 「진료」 와 「치료」 가 이미 있다. 그래서 `HEALTH_FORBIDDEN_TERMS_V2` 는 1판과 같은 집합이 된다. 스텁은 빈 배열이다.

### 확인 5. 궁합 공유 상자

- 컴포넌트: `components/ShareBar.tsx:128` `MatchShareBox`. `note` 는 186행이 그린다.
- 부르는 곳: `app/[locale]/match/[id]/page.tsx:320`(잠긴 화면, `note` 없음)과 `:366`(열린 화면, `ui.share.match.note`).
- 문구 키: `share.match.note`(`i18n/ko/ui.json:197`).
- 그 문구가 든 골든: `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html`, `test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html`(저장소 루트 기준).
- 연기 시험: `scripts/smoke.mjs` 675~677행(저장소 루트 기준).
- 그 밖: `test-support/copy-review-83.json`, 단위 시험 `components/__tests__/match-share-box.test.tsx`.

### 확인 6. 등급 이름·항목 글을 읽는 자리

| 화면 | 자리 | 읽는 값 |
|---|---|---|
| 쪽지 값 만들기 | `server/omikuji/result-view.ts:148` `slipContent` | 1판 등급 라벨(153행), 항목 라벨과 글(163행) |
| 결과 화면 | `components/omikuji/OmikujiSlipResult.tsx:64,67` | 등급 이름·한자 |
| 공유 페이지 본문 | `components/omikuji/OmikujiSlipShared.tsx:40,43,57` | 등급 이름·한자, 첫 항목 라벨과 글 |
| 공유 페이지 제목·설명 | `app/[locale]/omikuji/s/[shareId]/page.tsx:49,50` | 등급 이름. 쪽지와 옛 원통 판이 함께 쓴다 |
| 결과 저장 이미지 | `components/omikuji/share-image.ts:70~84` `buildSlipShareImageSpec` | 등급 이름·한자, 시조, 첫 항목 라벨과 글 |
| 저장 이미지(옛 원통 판) | `components/omikuji/share-image.ts:51~64` `buildShareImageSpec` | 옛 등급 이름과 시 |

- 저장 이미지와 공유 페이지는 `view.items[0]` 하나만 쓴다. 2판의 첫 항목도 `wish` 라 같은 자리가 소망 줄이 된다.

### 확인 7. ADR 6절과 다른 실제 경로

| ADR 6절 | 실제 |
|---|---|
| `server/omikuji/d1-draw-store.ts` 의 `OMIKUJI_SLIP_COLUMNS`·`SlipRecord` | `server/omikuji/draw-store.ts` |
| `components/match/ShareBar.tsx` | `components/ShareBar.tsx` |
| ui.json 의 뽑기·결과·첫 화면 입구 문자열 | `components/omikuji/copy.ts`, `i18n/ko/home-omikuji-entry.json` |

- `slipContent` 라는 이름이 이미 `server/omikuji/result-view.ts:148` 에 있다. 새 `server/omikuji/slip-content.ts` 의 것과 꼴이 달라 그대로 두었다. 화면을 새 것으로 옮기는 일은 TASK-1 이 한다.

### 확인 8. 저장소 루트 docs

- `public`·`next.config.ts`·`open-next.config.ts`·`wrangler.jsonc` 에서 `docs` 를 찾았다. `public/geo/base/HU.json` 의 헝가리 지명 `Madocsa`·`Andocs` 둘만 나온다.
- 공개 페이지 등록표 `server/seo/public-pages.ts` 를 포함한 `server/seo/` 와 `app/` 에는 `docs` 가 0줄이다.
- 루트 `docs/` 를 읽는 코드는 `server/guides/guide-copy.ts:98` 하나다. `docs/conventions.md` 만 읽고 그 값을 가져오는 곳은 시험뿐이다.
- `docs/legal-drafts/` 는 아직 없다. TASK-2 가 만든다.
