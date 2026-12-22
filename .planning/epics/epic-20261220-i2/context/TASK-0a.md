# TASK-0a 정본 사본

워커는 Product 저장소를 읽지 못한다. 이 파일은 TASK-0a 가 따르는 ADR 절의 사본과 S4a 가 미리 본 Source 사실이다.

## 1. ADR-0075 6절 공개 API 시그니처

원본: product/decisions/adr/0075-korean-copy-edition.md (git_blob 844c220d1fb15423b44729f37fb18c2ec8b4bf59)

경로는 epic-20261220 구현 기록(discoveries)의 실제 경로를 따랐다. 다르면 TASK-0a 가 실제 이름을 따르고 S4a 에 알린다(N절 확인 7).

```text
apps/web/content/omikuji/slips.ko.ts                              // 1판. 고치지 않는다(대체 텍스트만 2.1)
  OMIKUJI_SLIP_GRADES, OmikujiSlipGrade, OMIKUJI_SLIP_GRADE_LABELS, OMIKUJI_SLIP_GRADE_WEIGHTS,
  OMIKUJI_FORTUNE_ITEMS, OmikujiFortuneItem, OMIKUJI_FORTUNE_ITEM_LABELS, OmikujiPoem, OmikujiArt,
  OmikujiSlipPool, OMIKUJI_SLIP_POOL_KO, HYUNG_SLIP_FORBIDDEN_TERMS, HEALTH_FORBIDDEN_TERMS,
  validateOmikujiSlips                                            // 모두 ADR-0069 6절 그대로

apps/web/content/omikuji/slips-v2.ko.ts                           // 새 파일. 2판
  export type OmikujiCopyEdition = 1 | 2
  export const OMIKUJI_COPY_EDITION_CURRENT: 2
  export const OMIKUJI_FORTUNE_ITEMS_V2 = ['wish','business','love','waiting','study','travel','move','lost','gossip','health'] as const
  export type OmikujiFortuneItemV2 = (typeof OMIKUJI_FORTUNE_ITEMS_V2)[number]   // OmikujiFortuneItem | 'move' | 'gossip'
  export const OMIKUJI_EXTRA_ITEMS_V2 = ['move', 'gossip'] as const              // extra_item_lines 차례
  export const OMIKUJI_FORTUNE_ITEM_LABELS_V2: Record<OmikujiFortuneItemV2, string>   // 소망·재물·인연·귀인·학업·출행·이사·실물·구설·건강
  export const OMIKUJI_SLIP_GRADE_LABELS_V2: Record<OmikujiSlipGrade, { ko: string; hanja: string }>   // PRD N절 등급 표
  export interface OmikujiSlipPoolV2 {
    lines: Record<OmikujiSlipGrade, Record<OmikujiFortuneItemV2, readonly string[]>>   // 100칸, 칸마다 3줄 이상
    poems: Record<OmikujiSlipGrade, readonly OmikujiPoem[]>                            // 등급마다 3편 이상
  }
  export const OMIKUJI_SLIP_POOL_KO_V2: OmikujiSlipPoolV2
  export const OMIKUJI_HIDDEN_TERMS: readonly ['오미쿠지', 'おみくじ', '御神籤', '신사']
  export const GUSEOL_FORBIDDEN_TERMS: readonly string[]
  export const MOVE_FORBIDDEN_TERMS: readonly string[]
  export const MOVE_FORBIDDEN_PATTERNS: readonly RegExp[]
  export const HEALTH_FORBIDDEN_TERMS_V2: readonly string[]       // HEALTH_FORBIDDEN_TERMS ∪ 진료·치료
  export function validateOmikujiSlipsV2(pool: OmikujiSlipPoolV2): string[]   // 위반 목록, 0이면 통과

apps/web/server/omikuji/draw.ts                                   // ADR-0069 모듈에 더함
  export interface SlipOutcomeV2 extends SlipOutcome {
    copyEdition: 2
    extraItemLines: readonly number[]                             // 2개, OMIKUJI_EXTRA_ITEMS_V2 차례, 1부터
  }                                                               // itemLines 는 8개, OMIKUJI_FORTUNE_ITEMS 차례, 2판 칸의 줄 번호
  export function drawSlipOutcomeV2(random: RandomSource, pool?: OmikujiSlipPoolV2): SlipOutcomeV2
  drawSlipOutcome(random, pool?): SlipOutcome                     // 그대로(1판, ADR-0074 가 쓴다)
  DrawIssuedResponse                                              // 그대로, 칸 추가 없음

apps/web/server/omikuji/d1-draw-store.ts (와 파일·메모리 저장소)   // DrawStore 고침
  issueSlip(input: { drawToken: string; requestKey: string; kstDay: string; issuedAt: string;
    outcome: SlipOutcome | SlipOutcomeV2 }): Promise<SlipRecord | { status: 'exhausted' }>
  export interface SlipRecord extends SlipOutcome { drawId: string; requestKey: string; drawToken: string; kstDay: string;
    drawIndex: 1 | 2 | 3; issuedAt: string; copyEdition?: 2; extraItemLines?: readonly number[] }   // 1판 행은 두 선택 칸 키가 없다
  export const OMIKUJI_SLIP_COLUMNS: readonly string[]            // 열한 칸 + copy_edition, extra_item_lines

apps/web/server/omikuji/slip-content.ts                           // 새 파일. 순수
  export interface SlipItemView { item: OmikujiFortuneItemV2; label: string; line: string; uxKey: string }
  export interface SlipContentView {
    edition: OmikujiCopyEdition
    gradeName: string
    gradeHanja: string
    stickLine: string                                             // stickNumberLabel(stickNo)
    poem: readonly [string, string, string]                       // 초장·중장·종장
    art: OmikujiArt
    items: readonly SlipItemView[]                                // 1판 8개(OMIKUJI_FORTUNE_ITEMS 차례), 2판 10개(OMIKUJI_FORTUNE_ITEMS_V2 차례)
  }
  export class SlipContentError extends Error {}                  // 번호가 풀 범위 밖
  export function slipContent(record: SlipRecord): SlipContentView
  export function slipItemUxKey(item: OmikujiFortuneItemV2): string
    // move → 'ux.epic_20261220_i2.02.item_move', gossip → 'ux.epic_20261220_i2.02.item_gossip', 그 밖 → 'ux.epic_20261220.02.item_<item>'

apps/web/components/omikuji/copy.ts                              // ADR-0069 TASK-2 모듈
  export function stickNumberLabel(stickNo: number): string       // '산가지 17번'
  export function stickFaceLabel(stickNo: number): string         // '17'. 상자 장면 막대 끝면 캔버스 글자
  export const OMIKUJI_KO_VISIBLE_STRING_KEYS: readonly string[]  // ui.json 의 뽑기·결과·첫 화면 입구 문자열 키

apps/web/components/omikuji/OmikujiSlipResult.tsx                // slipContent 값만 그린다
  export function OmikujiSlipResult(props: { view: SlipContentView; /* 지금 나머지 props 그대로 */ }): JSX.Element

apps/web/components/match/ShareBar.tsx                            // 경로는 TASK-0a 확인
  isFreeOpen() 참이면 ui.json 새 키의 무료 안내 한 줄, Key ux.epic_20261220_i2.03.free_notice

apps/web/server/paid-sale/free-open.ts                            // ADR-0069 그대로
  export const FREE_OPEN = true
  export function isFreeOpen(): boolean

apps/web/i18n/ko/ui.json                                          // 문자열만. 새 키: 궁합 공유 무료 안내 하나
apps/web/migrations/<다음 번호>_omikuji_slips_copy_edition.sql      // 2.2 의 두 문장

UX Key 를 다는 요소(keys.md 그대로): 앞 증분 Key 전부 그대로, 새 Key 여섯
  ux.epic_20261220_i2.02.item_move, .02.item_gossip, .02.open_fail, .02.open_retry, .02.back_to_draw, .03.free_notice

docs/legal-drafts/terms-refund-free-open-draft.md                  // 2.6 초안. 코드 아님, 배포 빌드 밖
test/acceptance/epic-20261220-i2/support/(시험 지원 모듈)
  export const LEGAL_DRAFT_PATH = 'docs/legal-drafts/terms-refund-free-open-draft.md'   // 저장소 루트 기준
```

(S4a 주: 초안 파일은 TASK-2 가, `LEGAL_DRAFT_PATH` 시험 지원 상수는 QA task TASK-0d 가 쓴다. `test/acceptance/` 는 QA 소유라 이 task 가 쓰지 않는다.)

## 2. ADR-0075 2.2 발급과 저장(이관 부분)

원본: product/decisions/adr/0075-korean-copy-edition.md (git_blob 844c220d1fb15423b44729f37fb18c2ec8b4bf59)

- 이관 하나를 더한다: `apps/web/migrations/<다음 번호>_omikuji_slips_copy_edition.sql`. 번호는 머지 때 정한다(지금 운영의 마지막은 0013 이후 번호, TASK-0a 확인 3).

  ```sql
  alter table omikuji_slips add column copy_edition integer not null default 1
    check (copy_edition in (1, 2));
  alter table omikuji_slips add column extra_item_lines text
    check ((copy_edition = 1 and extra_item_lines is null)
        or (copy_edition = 2 and json_valid(extra_item_lines) and json_array_length(extra_item_lines) = 2));
  ```

  - 이미 있는 행은 `copy_edition = 1`, `extra_item_lines = null` 이 된다. 행 값을 고쳐 쓰는 문장이 없다. SQLite 는 `ADD COLUMN` 의 CHECK 를 있는 행에 시험하고 모두 통과한다.
  - `item_lines` 는 두 판 모두 여덟 칸이고 차례는 1판 키 차례(`OMIKUJI_FORTUNE_ITEMS`: wish·waiting·lost·travel·business·study·love·health)다. 2판에서는 같은 키의 2판 칸 줄 번호다. `extra_item_lines` 는 2판의 `[move, gossip]` 줄 번호다.
  - 두 번째 CHECK 가 다른 칸(`copy_edition`)을 가리키는 꼴이 로컬 D1(miniflare)에서 받아들여지지 않으면 둘째 CHECK 를 `extra_item_lines is null or (json_valid(...) and json_array_length(...) = 2)` 로 줄이고 판과 칸의 짝은 저장소 단위 시험이 본다. TASK-0a 가 로컬 D1 에 이관을 적용해 어느 꼴인지 정한다.
- 응답 타입과 인수 시험(`design-engineer-03`):
  - 발급 응답 `DrawIssuedResponse` 는 칸을 더하지 않는다.
  - `SlipRecord` 에는 선택 칸 둘만 더한다: `copyEdition?: 2`, `extraItemLines?: readonly number[]`. 1판 행을 읽으면 두 칸을 싣지 않는다(키 자체가 없다). 그래서 1판 기록을 `toEqual` 로 통째 견주는 앞 증분 시험이 그대로 green 이다. 2판 행은 두 칸이 늘 있다.
  - 칸 이름 목록 `OMIKUJI_SLIP_COLUMNS` 는 열한 칸에서 열셋으로 는다. 그 목록과 표 칸을 견주는 앞 증분 시험은 2.6 목록에 든다.

## 3. ADR-0075 N절 TASK-0a 확인 항목

원본: product/decisions/adr/0075-korean-copy-edition.md (git_blob 844c220d1fb15423b44729f37fb18c2ec8b4bf59)

- TASK-0a 확인 항목(스텁 task 가 Source 에서 확인해 이 ADR 6절과 다르면 S4a 에 알린다):
  1. 무료 열기: main 에서 `isFreeOpen()` 이 참이고 운영 빌드가 그 값을 쓰는지 본다. 거짓이거나 판정이 빌드 환경 값에 달려 운영에서 꺼져 있으면 AC-006 의 전제가 깨진다. 그때는 공유 상자 task 를 시작하지 않고 S4a 가 사람에게 알린다(PRD N절).
  2. ko 보이는 글에서 「오미쿠지」·「おみくじ」·「御神籤」·「신사」 가 나오는 자리(ui.json 키·`copy.ts`·페이지 메타데이터·공개 페이지 등록표·구조화 데이터·대체 텍스트)를 모두 훑어 `OMIKUJI_KO_VISIBLE_STRING_KEYS` 를 정한다.
  3. 이관 다음 번호와, 2.2 의 다른 칸 참조 CHECK 가 로컬 D1 에서 적용되는지.
  4. 1판 `HEALTH_FORBIDDEN_TERMS` 에 「진료」·「치료」 가 있는지(없으면 `HEALTH_FORBIDDEN_TERMS_V2` 가 더한다).
  5. 궁합 공유 상자 컴포넌트 경로와 ui.json 197줄의 키 이름, 그 문구가 든 골든 파일 목록.
  6. 결과 저장 이미지·공유 페이지가 등급 이름·항목 글을 읽는 자리.
  7. 6절 경로(`server/omikuji/`·`components/omikuji/`·`content/omikuji/`)가 실제 파일 이름과 다르면 실제 이름을 따른다.
  8. 저장소 루트 `docs/` 가 배포 빌드·`apps/web/public`·공개 페이지 등록표에 들지 않는지. 들면 초안 자리를 배포 빌드에 들지 않는 다른 Source 경로로 옮기고 `LEGAL_DRAFT_PATH` 를 같이 바꾼다.

## 4. S4a 가 미리 본 Source(2026-12-22 에픽 루트)

확인 기록의 출발점이다. 워커가 실제로 다시 확인해 `impl/TASK-0a.md` 에 적는다.

| 항목 | 본 값 |
|---|---|
| 1 무료 열기 | `apps/web/server/paid-sale/free-open.ts:9` `FREE_OPEN: boolean = true` |
| 3 이관 번호 | `apps/web/migrations/` 에 0001~0013. 다음은 `0014_omikuji_slips_copy_edition.sql` |
| 4 건강 금지 | `apps/web/content/omikuji/slips.ko.ts:614` `HEALTH_FORBIDDEN_TERMS = ["병","치료","진료","처방","복용","약을 드","병원"]`. 두 낱말이 이미 있다 |
| 5 공유 상자 | `apps/web/components/ShareBar.tsx` 의 `MatchShareBox`(128행), 186행이 `note` 를 그린다. 문구 키 `share.match.note`(`apps/web/i18n/ko/ui.json` 197행). 같은 문구가 든 곳: `test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html`, `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html`, `scripts/smoke.mjs` 673~676행 |
| 7 경로 | `server/omikuji/` 에 `draw.ts`(52행 `drawSlipOutcome`)·`draw-store.ts`(66행 `OMIKUJI_SLIP_COLUMNS`, 81행 `SlipRecord`)·`d1-draw-store.ts`·`file-draw-store.ts`·`memory-draw-store.ts`·`handle-draw.ts`·`result-view.ts`(91행 `loadResultView`). `OMIKUJI_SLIP_COLUMNS`·`SlipRecord` 는 `d1-draw-store.ts` 가 아니라 `draw-store.ts` 에 있다. 공유 상자는 `components/match/` 가 아니다 |
| 2 숨길 낱말 자리(일부) | `components/omikuji/copy.ts`(70행 `lead`, 73행 `boxAlt`), `components/omikuji/box-3d/scene.ts`(100~113행 「第」·「番」 캔버스 글자), `components/omikuji/OmikujiServiceNameLine.tsx`, `content/omikuji/slips.ko.ts`·`verses.ko.ts`, `server/omikuji/paths.ts`·`grades.ts`, `lib/copy/haeyo.ts`, `calm.ts`, `test-support/omikuji.ts`, `migrations/0013`. 단위 시험 `components/omikuji/__tests__/bucket-slot-visibility.test.tsx:90` 이 대체 텍스트 「…오미쿠지 상자」 를 기대한다 |
| 뽑기 문자열 출처 | `apps/web/i18n/ko/ui.json` 에는 뽑기 문자열이 없다. `copy.ts` 와 `apps/web/i18n/ko/home-omikuji-entry.json`(첫 화면 입구 `link`·`lead`), `FreeOpenReport.tsx:38` 에 있다 |
| 8 초안 자리 | 저장소 루트 `docs/` 에 이미 `architecture.md`·`conventions.md`·`illustration-brief.md`·`legal-launch-checklist.md` 가 있다. `docs/legal-drafts/` 는 아직 없다. 배포 빌드는 `apps/web` 만 묶는다(ADR-0075 2.6). 워커가 `apps/web/public` 과 공개 페이지 등록표에서 `docs` 를 찾아 확인한다 |
| 깨질 단위 시험 | `apps/web/test-support/__tests__/adr-0069-exports.test.ts`, `apps/web/server/omikuji/__tests__/{slip-store,slip-draw,omikuji,handle-draw}.test.ts` 가 `OMIKUJI_SLIP_COLUMNS`·`drawSlipOutcome` 을 쓴다 |

## 5. 키 꼴 기본 갈래(`OMIKUJI_KO_VISIBLE_STRING_KEYS`)

근거: ADR-0075 N절 확인 2(키 목록은 TASK-0a 가 정한다), 4절 「뽑기 문자열 출처」.

- ADR 6절 주석은 「ui.json 의 키」 라 했지만 뽑기 글은 ui.json 밖에 있다. 그래서 키는 출처 접두를 단 점 경로로 둔다.
  - `ui:<점 경로>`: `apps/web/i18n/ko/ui.json`
  - `home-omikuji-entry:<점 경로>`: `apps/web/i18n/ko/home-omikuji-entry.json`
  - `copy:<내보낸 이름 점 경로>`: `apps/web/components/omikuji/copy.ts` 의 문자열 값. 함수 값이면 대표 인자로 부른 결과다.
- 시험 지원 `apps/web/test-support/omikuji-ko-strings.ts` 의 `resolveOmikujiKoString(key)` 가 키를 값으로 바꾼다. 값이 없으면 `undefined` 다.
- 스텁 단계의 목록은 빈 배열이다(TC-003 이 「비지 않았다」 에서 red). 목록을 채우는 일은 TASK-1 이다. 해석 도우미는 이 task 에서 완성해 둔다.
- 이 꼴을 `impl/TASK-0a.md` 「판정 요약」 에 적는다.
