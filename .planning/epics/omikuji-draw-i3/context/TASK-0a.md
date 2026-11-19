# TASK-0a 설계 사본

워커가 읽는 ADR-0042 사본이다. 워커는 Product 저장소를 읽지 못한다. 인용(`> `)과 코드 블록의 「원문」 은 원본 그대로이고 S4a 주는 따로 적는다. 2.3·2.4 는 `context/TASK-2.md`, 2.5 는 `context/TASK-3.md`, 2.6·2.7 은 `context/TASK-1.md` 에 있다. 2.10(배포)은 운영자 몫이라 싣지 않았다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0042-result-share-launch.md | a00e34861a8aef4a8dac528b0e6609f9b49654d8 |
| decisions/uxdr/0034-result-without-burn.md | 68c272fe3adb96130745de7ca7381c83bd26b044 |
| epics/omikuji-draw-i3/test-plan.md | fd2d9269768faf3fe9708cea5b5729356633d7d7 |

## 1. 결정 문장(ADR-0042 2절 머리, 원문)

> **결정**: 결과 화면은 ADR-0035 의 `/omikuji/result/<KST 날짜>/<회차>`(토큰 쿠키로만 열리는 `noindex`)에서 ADR-0041 의 공유 주소·링크 상자·캔버스 이미지(1080×1350)로 끝내고, 기록이 없으면(토큰 없음·다른 브라우저·130일 뒤) 뽑기 화면으로 보내지 않고 같은 라우트의 `not-found.tsx` 로 404 찾을 수 없음을 그린다. 불태우기 묶음·불태우기 저장소와 API·SSV 갈래·재 상태·광고 모드 읽기를 뽑기 계보 코드에서 걷어 뽑기·결과·공유 화면이 광고 코드를 import 하지 않게 한다. 공유 ID 는 `on conflict do nothing` 뒤 그 뽑기 행을 다시 읽어 없으면 새 ID 로 다시 넣는 방식으로 붙여 운영 D1 오류 글에 기대지 않는다. 클립보드 쓰기가 거부되면 이벤트 없이 링크 상자 안에 주소 전체를 선택한 읽기 전용 칸을 연다. 뽑기 화면은 자기가 보낸 요청 키의 `issued` 응답이면 `replay` 와 상관없이 새 발급 표시를 남겨 재시도 뒤 처음 그린 결과도 `omikuji_draw` 를 한 번 보낸다. 배포는 에픽 브랜치에 main 을 합친 커밋에서 운영 D1 에 뽑기 표 두 이관을 먼저 적용한 뒤 2026-11-25 00:00 KST 이후에 운영자가 낸다.

## 2. ADR-0042 2.1·2.2·2.8·2.9(원문)

### 2.1 배포를 막는 발견(PRD N절, A-omikuji-draw-i3-06)

> - (가) main 합치기: S4a 의 첫 task(TASK-0a)가 에픽 브랜치 `epic/omikuji-draw-i3` 에 `origin/main` 을 합친다(8714abcb 포함). `apps/web/i18n/legal/KR.ko.json` 이 겹치면 2.8 의 규칙대로 푼다. 합친 뒤 앞 증분 TASK-0a PR #676 에서 red 였던 단위 시험 5건이 CIC-0001 2(`corepack pnpm test --exclude '**/acceptance/**'`)에서 green 인지 N절에 적는다. 다른 이유로 red 면 그 시험 이름과 원인을 적고 고치는 task 를 S4a 계획에 둔다.
> - (나) 이관 순서: 운영 D1 에 뽑기 표 이관 둘(`omikuji_draws` 를 만드는 앞 증분 이관과 `0012_omikuji_draw_shares.sql`)을 번호 순으로 코드 배포보다 먼저 적용한다(2.10 배포 전 5). 코드가 먼저 나가면 `purgeIssuedBefore` 가 표 없음으로 던진다(앞 증분 발견). 이 순서는 배포 체크리스트가 막고 코드로는 막지 않는다. 두 이관은 표 추가만이라 지금 운영 코드와 함께 돌아도 해가 없다.
> - (다) 공유 ID 충돌: `ensureShareId` 는 오류 글을 읽지 않는다. `insert into omikuji_draw_shares (draw_id, share_id, created_at) values (?1, ?2, ?3) on conflict do nothing` 한 문장 뒤 `select share_id from omikuji_draw_shares where draw_id = ?1` 로 읽는다. 행이 있으면 그 값이다(이미 붙은 ID 이거나 방금 넣은 ID). 행이 없으면 `share_id` 유일 제약에 걸린 것이라 새 ID 로 다시 한다. 모두 `SHARE_ID_MAX_ATTEMPTS`(3)번 실패하면 `ShareIdConflictError` 를 던진다. 대상 없는 `on conflict do nothing` 은 SQLite 가 INSERT 의 마지막 절에서 받는 꼴이고 D1 은 SQLite 다. 그래서 운영 D1 오류 글이 시험 대역과 달라도 판정이 같다. 앞 증분 머지본이 오류 글(`UNIQUE constraint failed: omikuji_draw_shares.share_id`)로 가르면 TASK-0a 가 이 꼴로 바꾼다. 파일·메모리 저장소는 두 키(draw_id, share_id)를 같은 동기 구간에서 본다.
> - (라) ad-open-global TC-009: 앞 증분 TASK-0d(PR #679)가 ad-open-global 인수 시험 TC-009 의 `reward_ad_granted` 허용 키 기대값에 더한 `surface` 를 되돌린다(그 PR 의 그 hunk 를 되돌린 글자 그대로). 불태우기를 걷어 그 확장이 들어오지 않으므로 남기면 CIC-0002 가 계속 red 다(PRD N절). 같은 PR 이 그 시험 파일의 다른 곳을 바꿨으면 그것은 두고 이 hunk 만 되돌린다. 이 변경은 승인된 PRD(불태우기 제거)의 직접 결과다.

S4a 주: (가)의 머지는 무인 워커가 할 수 없다. TASK-0a 는 합칠 커밋이 남았는지만 확인한다(task 3절). (라)는 QA 소유 경로라 TASK-0d 가 한다. (다)는 TASK-0a 가 한다.

### 2.2 불태우기 걷기(REQ-002, AC-002, UXDR-0034)

> - 뽑기 계보 코드에서 아래를 머지본에 있는 만큼 걷는다(TASK-0a 가 무엇이 있었는지 N절에 적는다): `OmikujiBurnBlock`·`OmikujiBurnStage`·`OmikujiBurnedView`·`burn-client.ts`·`burn.ts`·`burn-store.ts` 와 D1·파일·메모리 구현, `app/api/omikuji/burns/**`, `burnOfferVisible`, ADR-0037 `handleSsvCallback` 의 `burn-` 갈래와 `AdUnlockDeps.omikujiBurns`, `OmikujiBurnCopy`·`OMIKUJI_BURN_COPY_KO`·`BURN_FORBIDDEN_TERMS`·`BURN_TIME_PATTERN`·`burnCopyViolations`, `OmikujiResultView.burned`·`OmikujiSharedView.burned`·`OmikujiPageDeps.burns`·`OmikujiPageDeps.config`, `OMIKUJI_BURNED_PREVIEW_PATH` 와 `public/omikuji/og/v1/burned.png`(미리보기 `manifest.json` 항목도), `public/omikuji/burn/**`, `OmikujiSharedCopy` 의 `burned*` 칸, 공유 페이지의 재 상태 분기, 시험 `omikuji burn copy`·`omikuji burn assets exist`, test-support 의 `seedOmikujiBurn`.
> - 태운 시각 칸: 이 증분은 `omikuji_burn_requests`·`omikuji_burns` 표를 만들지 않는다. 그 이관 파일이 에픽 브랜치에만 있고 `origin/main` 에 없으면 지운다(운영에 적용된 적이 없다). `origin/main` 에 있으면 파일을 두고 읽는 코드만 걷는다(빈 표가 남는다. 지우는 이관은 다음 증분이 광고 모드 재개 여부를 본 뒤 정한다). 어느 쪽이든 결과·공유 화면은 태운 시각을 읽지 않는다.
> - 광고 코드 경계: 뽑기 화면·결과 화면·공유 페이지와 그 모듈(`apps/web/components/omikuji/**`, `apps/web/server/omikuji/**`, `apps/web/app/[locale]/omikuji/**`)은 광고 모드 설정(`getMonetizationConfig`)과 광고 모듈(경로에 `ad-unlock` 이나 `rewarded-ad` 가 드는 모듈)을 import 하지 않는다. 그래서 광고 모드를 켠 빌드에서도 이 세 화면은 GPT(`securepubads.g.doubleclick.net`) 스크립트를 넣거나 부르지 않는다(AC-002). 필수 게이트 시험 `omikuji modules avoid ad code` 가 그 세 디렉터리의 정적 import 그래프를 본다. 사이트 공통 머리·바닥은 이 에픽이 바꾸지 않는다. 광고 모드에서 공통 레이아웃이 광고 스크립트를 넣는다면 TASK-0a 가 N절에 적고 S4a 가 이 세 경로를 빼는 task 를 둔다.
> - 불태우기 이벤트: `omikuji_burn_done` 과 `reward_offer_view`·`reward_ad_start`·`reward_ad_granted` 값 표의 `omikuji_burn`·`omikuji_result`, `reward_ad_granted` 의 `surface` 키를 머지본에 있으면 뺀다(2.6). 상세 풀이 갈래 값은 그대로다.

S4a 주: 걷는 일은 TASK-1 이 한다. TASK-0a 는 걷지 않는다.

### 2.8 처리방침 판(REQ-006, AC-006, Q-omikuji-draw-i3-01 (가))

> - 처리방침 새 판(시행일 2026-11-25, 바뀐 점 요약, 이전 판 링크, 「처리하는 개인정보 항목」·보유 기간 절의 뽑기 토큰·130일)과 지난 판 화면 라우트 `app/[locale]/legal/[slug]/editions/[date]` 는 앞 증분에서 머지됐다(ADR-0041 2.8, i2 AC-007 pass). 이 증분은 그 판을 바꾸지 않는다. 시행일 `2026-11-25` 도 그대로다(앞 증분 발견: 이미 그날로 걸어 둔 값). 대신 배포를 그날 이후로 막는다(2.10 배포 전 4).
> - main 합치기(2.1 (가))로 `KR.ko.json` 이 겹치면: 지금 판은 에픽 브랜치의 2026-11-25 판을 두고, 지난 판 목록의 2026-11-06 판 글은 main(8714abcb)의 글을 쓴다. 그 뒤 8714abcb 가 지운 만 14세 미만 문장이 지금 판과 지난 판 어디에도 없는지 본다. 지금 판에 남아 있으면 같은 문장을 지금 판에서도 지운다(지금 판은 2026-11-06 판 글에서 만들어져 같은 문장을 물려받았을 수 있다. age-limit-off 결정이 그 문장을 없앴다). 이 변경은 지금 판의 수집 항목을 바꾸지 않는다.
> - AC-006 의 관측: 처리방침 화면에 시행일 2026-11-25 와 바뀐 점 요약·이전 판 링크가 있고, 이전 판 링크(`legalEditionHref('ko', PRIVACY_SLUG, '2026-11-06')`)가 연 판에 뽑기 토큰 문단과 그 문장이 0개다. 문장 글자는 8714abcb diff 에서 지워진 줄 그대로이고 TASK-0a 가 N절에 옮겨 적는다(테스트가 같은 글자로 찾게).

### 2.9 앞 에픽 시험과 반환 타입(design-engineer-03)

> - 발급 응답 타입(`DrawResponse`), `DrawRecord`·`OMIKUJI_DRAW_COLUMNS`, `DrawStore` 메서드 시그니처는 바꾸지 않는다. 응답을 통째로 견주는 앞 에픽 인수 시험이 빨개질 길이 없다.
> - 칸이 줄어드는 것: `OmikujiResultView.burned`·`OmikujiSharedView.burned`·`OmikujiPageDeps.burns`·`OmikujiPageDeps.config`(2.2). 칸이 느는 것: `OmikujiResultCopy` 의 직접 복사·찾을 수 없음 다섯(6절). `omikujiShareUrl` 의 `utm_campaign` 값이 `omikuji-draw-i3` 로 바뀐다.
> - 앞 증분 인수 시험(`test/acceptance/omikuji-draw-i2/`): 미룬 AC(i2 AC-001·002·003·005·006·008)를 덮는 TC(i2 TC-001~006·008~012·014~019)는 이 증분 인수 시험 작성 task 가 이 증분 TC 로 옮겨 쓰거나(불태우기 밖) 걷는다(불태우기 TC-008~011 과 다른 TC 안의 불태우기 몫, 예: TC-016 의 재 상태 공유 페이지, TC-017 의 `omikuji_burn_done`). 끝낸 AC(i2 AC-004·007)의 TC-007·013·020 은 그대로 둔다. 그 안에 불태우기 심볼(`seedOmikujiBurn`, `burned`)을 쓰는 줄이 있으면 2.2 의 걷기 task 가 같은 커밋에서 그 줄만 뺀다. 그 밖의 단언은 고치지 않는다.
> - 앞 앞 증분(`test/acceptance/omikuji-draw/`)의 끝낸 AC 시험(TC-omikuji-draw-001~004·007)은 그대로다. ADR-0035 의 결과 화면 `redirect` 를 기대하는 단언이 있으면 그것은 미룬 AC(i1 AC-004)의 시험이라 이 증분 작성 task 가 걷는다.
> - 이벤트 값 표·해요체 출처 목록을 글자로 견주는 시험이 있으면 그것을 고치는 task 가 같은 커밋에서 이 증분 항목(불태우기 값 빼기, `OmikujiResultCopy` 새 칸)만 바꾼다.
> - ad-open-global TC-009 는 2.1 (라)로 PR #679 이전 기대값으로 돌아간다. ad-open-global 의 다른 시험 기대값은 고치지 않는다.

S4a 주: 인수 시험 쪽(셋째·넷째·여섯째 불릿과 다섯째의 인수 시험)은 QA 소유라 TASK-0d 가 TASK-1 보다 먼저 한다. 비인수 시험(`apps/web/**/__tests__/`)은 값을 바꾸는 엔지니어 task 가 같은 PR 에서 맞춘다.

## 3. ADR-0042 6절 공개 API 시그니처(원문 전문)

> ADR-0035·0041 6절에서 바뀌거나 늘거나 없어지는 것만 적는다. 적지 않은 심볼(`DrawStore` 의 다른 메서드, `handleDrawRequest`·`DrawResponse`, `drawPageReducer`, `postDraw`, `rememberFreshDraw`·`takeFreshDraw`, `OmikujiDrawTracker`, `buildShareImageSpec`·`renderShareImage`·`saveShareImage`·`ShareImageSpec`·`SHARE_IMAGE_SIZE`, `verseFor`·`readingSummary`·`validateOmikujiVerses`, `omikujiPath`·`omikujiResultPath`·`parseResultParams`·`omikujiSharePath`·`displayShareUrl`, `newShareId`·`SHARE_ID_PATTERN`, `readDrawToken`, `SoundToggle`·`readSoundPreference`·`writeSoundPreference`·`createSoundPlayer`·`vibrate`·`createFeedbackGate`·`SHAKE_CUE_INTERVAL_MS`·`SHAKE_VIBRATION_MS`·`OPEN_VIBRATION_PATTERN`·`SOUND_VOLUME`·`SOUND_PREF_KEY`, `OmikujiShared`·`OmikujiShareNotFound`·`renderOmikujiSharedPage`, `legalEditionHref`·`findPastEdition`, `uxKeyI2`, `createOmikujiTestWorld`·`seedOmikujiDraw`·`HOLD_ADVANCE_MS`)은 그 ADR 그대로다. 외부 심볼의 출처는 ADR-0041 6절 머리와 같다. UX Key 는 `data-ux-key` 에 keys.md 값(`uxkey:` 를 뗀 것)을 단다. 「없앤다」 는 머지본에 있으면 걷는다는 뜻이다(2.2).

```text
apps/web/server/omikuji/paths.ts   // 바뀌는 것만
  export const OMIKUJI_SHARE_QUERY = 'utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i3'
  export function omikujiShareUrl(siteOrigin: string, shareId: string): string   // ADR-0041 꼴 그대로(값은 위 상수)
  // 없앤다: OMIKUJI_BURNED_PREVIEW_PATH

apps/web/server/omikuji/draw-store.ts   // DrawStore 시그니처 그대로. 동작이 바뀌는 것만
  export const SHARE_ID_MAX_ATTEMPTS = 3
  export class ShareIdConflictError extends Error {}   // 세 번 모두 share_id 가 겹쳤을 때
  // ensureShareId(drawId, newId?): 2.1 (다) — insert … on conflict do nothing → select share_id where draw_id. 행이 없으면 새 ID 로 다시. 오류 글을 읽지 않는다
  // purgeIssuedBefore(cutoff): 지울 뽑기의 공유 행과 뽑기 행만 지운다(불태우기 표를 읽지 않는다)

apps/web/server/omikuji/result-view.ts   // import 'server-only'
  export interface OmikujiResultView { kstDay: DateKey; drawIndex: OmikujiDrawIndex; grade: OmikujiGrade; gradeName: string; verse: OmikujiVerse; inkSrc: string; inkAlt: string; remainingToday: number; shareId: string }   // burned 칸 없음. 토큰·뽑기 ID 칸 없음
  export interface OmikujiPageDeps { store: DrawStore; clock: Clock; cookieHeader: string | null; siteOrigin: string }   // burns·config 칸 없음
  export function loadResultView(token: string | null, kstDay: DateKey, drawIndex: OmikujiDrawIndex, deps?: Partial<OmikujiPageDeps>): Promise<OmikujiResultView | null>   // 토큰 null 이나 행 없음이면 null. 있으면 ensureShareId
  export interface OmikujiSharedView { kstDay: DateKey; grade: OmikujiGrade; gradeName: string; sijo: readonly [string, string, string]; readingSummary: string; inkSrc: string; inkAlt: string; previewPath: string }   // burned 칸 없음
  export function loadSharedView(shareId: string, deps?: Partial<OmikujiPageDeps>): Promise<OmikujiSharedView | null>   // ADR-0041 그대로

apps/web/components/omikuji/ux-key.ts   // 늘어나는 것
  export type OmikujiI3Screen = '01' | '02'
  export function uxKeyI3(screen: OmikujiI3Screen, element: string): string   // 'ux.omikuji_draw_i3.<NN>.<element>'. element 는 keys.md 레지스트리 값. uxKeyI2 는 공유 페이지('03')만 쓴다

apps/web/components/omikuji/copy.ts   // 값은 UX-omikuji-draw-i3-01·02·03 3절 표와 글자까지 같다
  export interface OmikujiResultCopy { /* ADR-0035 칸 그대로 */
    copyManualNote: string            // '링크를 자동으로 복사하지 못했어요. 아래 주소를 선택해서 직접 복사해 주세요.'
    copyManualFieldLabel: '공유 주소'
    notFoundTitle: string             // '이 뽑기를 찾을 수 없어요'
    notFoundMessage: string           // '주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.'
    notFoundLink: string              // '오늘의 운세 뽑으러 가기'
  }
  export interface OmikujiSharedCopy { /* ADR-0041 칸에서 burnedTitle·burnedArtAlt·burnedNote·burnedPageTitle·burnedDescription 을 뺀다 */ }
  // 없앤다: OmikujiBurnCopy, OMIKUJI_BURN_COPY_KO

apps/web/server/omikuji/verses.ts
  // 없앤다: BURN_FORBIDDEN_TERMS, BURN_TIME_PATTERN, burnCopyViolations. HYUNG_FORBIDDEN_TERMS·PRICE_PATTERN 은 2.4 목록

apps/web/components/omikuji/share-actions.ts   // 'use client' 쪽에서만
  export type CopyOutcome = 'copied' | 'denied'
  export function copyShareUrl(url: string, nav?: Navigator): Promise<CopyOutcome>   // clipboard.writeText. 없거나 reject 면 'denied'. throw 하지 않는다
  export function canNativeShare(nav?: Navigator): boolean   // typeof nav.share === 'function'
  export type NativeShareOutcome = 'shared' | 'cancelled' | 'failed'
  export function nativeShare(input: { url: string; file: File | null }, nav?: Navigator): Promise<NativeShareOutcome>   // file 이 있고 canShare({ files }) 면 { files, url }, 아니면 { url } 로 한 번. AbortError → 'cancelled'

apps/web/components/omikuji/share-image-context.tsx   // 'use client'
  export function OmikujiShareImageProvider(props: { spec: ShareImageSpec; children: React.ReactNode; render?: (spec: ShareImageSpec) => Promise<Blob> }): JSX.Element   // 기본 render = renderShareImage. 처음 ensure 때 한 번 돌려 Promise 를 붙잡는다
  export function useShareImage(): { ensure(): Promise<Blob>; ready(): Blob | null }   // ready 는 다 그렸으면 Blob, 아니면 null

apps/web/components/omikuji/OmikujiSaveButton.tsx   // 'use client'. ADR-0035 꼴에서 바뀌는 것만
  export function OmikujiSaveButton(props: { grade: OmikujiGrade; copy: OmikujiResultCopy; save?: typeof saveShareImage }): JSX.Element
    // 이미지는 useShareImage().ensure(). 처음 보일 때 ensure 를 부른다. Key(02): uxKeyI3('02', 'save_image' | 'save_status')
    // TrackOnFirstView('omikuji_share_view', { grade }) 로 감싼다. saved → trackEvent('omikuji_share', { grade, method: 'image' }). throw → 실패 띠, 이벤트 없음

apps/web/components/omikuji/OmikujiShareBox.tsx   // 'use client'
  export interface OmikujiShareBoxProps { url: string; grade: OmikujiGrade; copy: OmikujiResultCopy; nav?: Navigator }
  export function OmikujiShareBox(props: OmikujiShareBoxProps): JSX.Element
    // Key(02): share_box(section) > share_url(p, displayShareUrl(url)), native_share(button), copy_link(button), copy_manual_note(role=status)·copy_manual_field(textarea readOnly, aria-label=copyManualFieldLabel) 는 denied 뒤에만
    // copy_link: copyShareUrl → 'copied' 면 2초 copyDone + trackEvent('omikuji_share', { grade, method: 'link' }), 'denied' 면 copy_manual(그린 뒤 focus·전체 선택), 이벤트 없음
    // native_share: canNativeShare 면 nativeShare({ url, file: useShareImage().ready() 를 File('crossfate-omikuji.png') 로 }) → 'shared' 면 method 'native'. 아니면 copy_link 와 같은 처리

apps/web/components/omikuji/OmikujiResult.tsx   // 서버 컴포넌트
  export function OmikujiResult(props: { view: OmikujiResultView; shareUrl: string; sajuHref: string; redrawHref: string; copy?: OmikujiResultCopy }): JSX.Element
    // 2.4 차례. Key 는 uxKeyI3('02', …). OmikujiShareImageProvider(buildShareImageSpec(view)) 가 저장 버튼과 링크 상자를 감싼다. OmikujiDrawTracker 와 TrackOnFirstView('omikuji_saju_cta_view') 를 담는다. burnBlock 칸 없음

apps/web/components/omikuji/OmikujiResultNotFound.tsx   // 서버 컴포넌트
  export function OmikujiResultNotFound(props: { copy?: OmikujiResultCopy; drawHref?: string }): JSX.Element   // 기본 OMIKUJI_RESULT_COPY_KO, omikujiPath(). Key(02): not_found_title(h1), not_found_message(p), not_found_link(a). 이벤트·쿠키 없음

apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx   // 기존 라우트. 시험 진입점이 바뀐다
  export const dynamic = 'force-dynamic'
  export type OmikujiResultPageOutcome = { kind: 'found'; element: JSX.Element } | { kind: 'not_found'; element: JSX.Element }
  export async function resolveOmikujiResultPage(params: { day: string; n: string }, deps?: Partial<OmikujiPageDeps>): Promise<OmikujiResultPageOutcome>   // 2.4 판정. not_found 의 element 는 OmikujiResultNotFound
  export async function generateMetadata(): Promise<Metadata>   // robots { index: false }
  export default async function OmikujiResultPage({ params }): Promise<JSX.Element>   // locale !== 'ko' 면 notFound(). resolve 가 not_found 면 notFound()
  // 없앤다: ADR-0041 renderOmikujiResultPage(이 함수로 바뀐다), redirect(omikujiPath())
apps/web/app/[locale]/omikuji/result/[day]/[n]/not-found.tsx
  export default function NotFound(): JSX.Element   // OmikujiResultNotFound

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'. 바뀌는 것만
  export interface OmikujiDrawPanelProps { /* ADR-0035 칸 그대로 */; sound?: SoundPlayer; storage?: Storage | null; nav?: Navigator }   // 기본 createSoundPlayer(), window.localStorage, window.navigator
    // Key(01): sound_toggle·waiting_message·fail_message·retry_button 은 uxKeyI3('01', …). 나머지는 ux.omikuji_draw.01.* 그대로
    // issued 응답이면 replay 와 상관없이 rememberFreshDraw 뒤(2.3), 켜짐이면 gate.onIssued, 그다음 router.replace(resultPath)

apps/web/components/omikuji/sound.ts   // 'use client' 쪽에서만. 바뀌는 것만
  export const OMIKUJI_SOUND_SRC: { readonly shake: '/omikuji/sound/shake.wav'; readonly open: '/omikuji/sound/open.wav' }
  export const OMIKUJI_SOUND_MAX_MS: { readonly shake: 400; readonly open: 800 }
  // unlock(): muted 재생 한 번 뒤 pause, muted 를 되돌린다(2.7)

apps/web/scripts/omikuji-sound/render.mts   // 개발 스크립트. package.json "omikuji:sounds"
  export const OMIKUJI_SOUND_SAMPLE_RATE = 22050
  export function synthesizeCue(cue: SoundCue, seed?: number): Uint8Array   // 16비트 모노 PCM WAV 바이트. 같은 seed 면 같은 바이트
  // main: public/omikuji/sound/{shake,open}.wav 를 쓴다

apps/web/lib/analytics/events.ts   // 바뀌는 것만
  // AnalyticsEventParamMap·ANALYTICS_EVENT_PARAMS·ANALYTICS_EVENT_PARAM_VALUES 에서 없앤다: omikuji_burn_done, reward_offer_view·reward_ad_start 의 product 'omikuji_burn'·surface 'omikuji_result', reward_ad_granted 의 omikuji_burn 갈래와 surface 키
  // 그대로: omikuji_draw·omikuji_share_view·omikuji_share·omikuji_shared_view·omikuji_saju_cta_view·omikuji_saju_cta_click 의 키와 값

apps/web/i18n/legal/KR.ko.json   // 2.8. 지금 판(2026-11-25)과 지난 판(2026-11-06, main 8714abcb 글). 두 판 모두 8714abcb 가 지운 문장 0개

// 없앤다(2.2): components/omikuji/OmikujiBurnBlock.tsx·OmikujiBurnStage.tsx·OmikujiBurnedView.tsx·burn-client.ts, server/omikuji/burn.ts·burn-store.ts·d1-burn-store.ts·file-burn-store.ts·memory-burn-store.ts, app/api/omikuji/burns/**, server/ad-unlock/handlers.ts 의 burn- 갈래와 AdUnlockDeps.omikujiBurns, public/omikuji/burn/**, public/omikuji/og/v1/burned.png(manifest 항목 포함), 에픽 브랜치에만 있는 불태우기 이관

// 시험 진입점(인수 시험이 쓴다)
apps/web/test-support/omikuji.ts   // 바뀌는 것만
  export function omikujiPageDeps(world: OmikujiTestWorld, input: { token?: string | null; siteOrigin?: string }): Partial<OmikujiPageDeps>   // cookieHeader 에 omikuji_token. mode 칸 없음
  export function stubMonetizationMode(mode: 'pay' | 'ad' | 'unset'): () => void   // process.env 의 MONETIZATION_MODE·AD_REWARDED_UNIT_PATH 를 바꾸고 되돌리는 함수를 준다. 광고 모드를 켠 문맥 시험용
  export interface OmikujiTestWorld { store: DrawStore; clock: Clock & { set(at: Date): void } }   // burns 칸 없음
  // 없앤다: seedOmikujiBurn

// 시험(비인수, 필수 게이트)
apps/web/server/omikuji/__tests__/omikuji-i3.test.ts
  it: 'omikuji modules avoid ad code'   // 2.2. components/omikuji·server/omikuji·app/[locale]/omikuji 의 정적 import 그래프에 getMonetizationConfig 를 내는 모듈과 경로에 ad-unlock·rewarded-ad 가 드는 모듈이 없다
  it: 'omikuji share id retries on collision'   // 2.1 (다). sqliteD1()·파일·메모리 저장소에서 newId 가 앞 두 번 남의 공유 ID 를 내면 셋째 ID, 세 번 모두면 ShareIdConflictError
  it: 'omikuji sound assets exist'   // 2.7. 두 WAV 의 RIFF/WAVE 머리, 22050Hz 모노, 길이 상한
apps/web/server/omikuji/__tests__/omikuji-i2.test.ts   // 앞 증분 파일
  // 없앤다: 'omikuji burn copy', 'omikuji burn assets exist', mp3 를 보던 'omikuji sound assets exist'. 'omikuji preview assets match pool' 은 burned.png 를 요구하지 않는다
```

## 4. 심볼별 상태와 채울 task(S4a 배정)

「0a 뒤」 는 TASK-0a PR 이 머지된 때의 상태다. 「없앤다」 는 모두 TASK-1 이 한다. TASK-0a 는 아무것도 없애지 않는다.

| 심볼·파일 | 0a 뒤 | 끝내는 task |
|---|---|---|
| `OMIKUJI_SHARE_QUERY`(`utm_campaign=omikuji-draw-i3`)·`omikujiShareUrl` | 실제 값 | TASK-0a |
| `SHARE_ID_MAX_ATTEMPTS`·`ShareIdConflictError`·세 저장소의 `ensureShareId` | 실제 값 | TASK-0a |
| `loadResultView` | 실제 값(`burned: false` 칸이 남아 있다) | TASK-0a, `burned` 칸 걷기는 TASK-1 |
| `OmikujiResultView.burned`·`OmikujiSharedView.burned`·`OmikujiPageDeps.burns`·`.config`·`loadSharedView` 의 불태우기 읽기 | 그대로 남는다 | TASK-1(없앤다) |
| `uxKeyI3`·`OmikujiI3Screen` | 실제 값 | TASK-0a |
| `OmikujiResultCopy` 새 칸 다섯 | 실제 값 | TASK-0a |
| `OMIKUJI_SOUND_SRC`(`.wav`)·`OMIKUJI_SOUND_MAX_MS` | 실제 값 | TASK-0a |
| `omikujiPageDeps` 의 `siteOrigin` 인자·`stubMonetizationMode` | 실제 값(`mode` 인자·`burns` 는 남는다) | TASK-0a, 6절 꼴 맞춤은 TASK-1 |
| `OmikujiDrawPanelProps` 의 `sound`·`storage`·`nav` 와 소리 자리 | 자리만(스텁 위라 소리 없음) | TASK-0a |
| `SoundToggle`·`readSoundPreference`·`writeSoundPreference`·`createSoundPlayer`·`vibrate`·`createFeedbackGate` | 스텁(앞 증분 그대로) | TASK-1 |
| `synthesizeCue`·`OMIKUJI_SOUND_SAMPLE_RATE`·두 WAV·`omikuji:sounds` | 없음 | TASK-1 |
| `omikuji modules avoid ad code`·`omikuji sound assets exist` | 없음 | TASK-1 |
| `omikuji share id retries on collision` | 통과 | TASK-0a |
| `events.ts` 의 불태우기 값·`surface` 키 | 그대로 남는다 | TASK-1(없앤다) |
| `resolveOmikujiResultPage`·`OmikujiResultPageOutcome` | 스텁(`not_found` 와 빈 요소) | TASK-2 |
| 결과 라우트 기본 export·`generateMetadata`·`dynamic`·`not-found.tsx` | 스텁(기본 export 는 지금처럼 `notFound()`) | TASK-2 |
| `OmikujiResult`·`OmikujiResultNotFound`·`OmikujiSajuCta`·`OmikujiDrawTracker` | 스텁(null) | TASK-2 |
| 뽑기 화면 Key 셋(`waiting_message`·`fail_message`·`retry_button`)과 `replay` 와 상관없는 `rememberFreshDraw` | 옛 꼴 그대로 | TASK-2 |
| `copyShareUrl`·`canNativeShare`·`nativeShare` | 스텁(`'denied'`·`false`·`'failed'`) | TASK-3 |
| `OmikujiShareImageProvider`·`useShareImage` | 스텁(`children` 그대로, 빈 Blob, null) | TASK-3 |
| `OmikujiSaveButton`·`OmikujiShareBox` | 스텁(null, props 는 6절 꼴) | TASK-3 |
| `buildShareImageSpec`·`renderShareImage`·`saveShareImage` | 스텁(앞 증분 그대로) | TASK-3 |
| `KR.ko.json` 두 판의 지운 문장 0개 | S4a 가 본 값으로는 이미 0개 | TASK-3(확인, 남았으면 지운다) |

## 5. S4a 가 본 Source 값과 확인 항목

### S4a 가 본 값(2026-11-18, 에픽 worktree)

- 에픽 브랜치 머리는 main 의 머지 커밋(`e5642f19 Merge pull request #682 from sean5940/epic/omikuji-draw-i2`) 위다. `apps/web/i18n/legal/` 어느 파일에도 「만 14세」 가 없다. `KR.ko.json` 에 `2026-11-25` 와 `2026-11-06` 이 있다.
- 불태우기 머지본: 컴포넌트 `OmikujiBurnBlock.tsx`·`OmikujiBurnStage.tsx`(둘 다 스텁)·`OmikujiBurnedView.tsx`·`burn-client.ts`(스텁), 서버 `burn.ts`·`burn-store.ts`·`d1-burn-store.ts`·`file-burn-store.ts`(둘 다 스텁)·`memory-burn-store.ts`, 라우트 `app/api/omikuji/burns/route.ts`·`[requestId]/route.ts`, 문구 `OMIKUJI_BURN_COPY_KO` 와 `OmikujiSharedCopy` 의 `burned*`, 그림 `public/omikuji/og/v1/burned.png`, 시험 `burned-view.test.tsx`·`burn-store.test.ts`·`omikuji-i2.test.ts`·`exports-i2.test.ts`·`result-view-shared.test.ts`·`events-omikuji-i2.test.ts`·`test-support/__tests__/omikuji-world.test.ts`. `server/ad-unlock/handlers.ts` 에는 `burn`·`omikuji` 글자가 없다(SSV `burn-` 갈래 없음). `public/omikuji/burn/` 이 없다. 이관은 `0001`~`0012` 뿐이고 불태우기 이관이 없다(`0010_omikuji_draws.sql`, `0012_omikuji_draw_shares.sql`).
- `d1-draw-store.ts` 의 `ensureShareId` 는 `on conflict (draw_id) do nothing` 과 `isShareIdCollision`(오류 글 `UNIQUE constraint failed`·`omikuji_draw_shares.share_id`)으로 가르고 세 번 실패하면 `Error` 를 던진다.
- `result-view.ts`: `loadResultView` 는 null 스텁이다. `OmikujiPageDeps` 에 `burns`·`config` 가 있고 `loadSharedView` 가 불태우기 저장소를 읽는다. `MonetizationConfig` 를 `@/server/ad-unlock/mode` 에서 타입으로 import 한다.
- 결과 라우트 `page.tsx`: `renderOmikujiResultPage` 는 빈 요소 스텁이고 기본 export 는 `notFound()` 다. `redirect` 를 쓰지 않는다. `not-found.tsx` 가 없다.
- `OmikujiDrawPanel.tsx`: 기다림·실패·다시 시도가 다른 요소와 같은 머리(`UX`, `ux.omikuji_draw.01.`)로 Key 를 달고 있다. `if (!replay) rememberFreshDraw(...)` 줄이 있다. 소리 토글 자리가 없다.
- `copy.ts`: `OMIKUJI_DRAW_COPY_KO` 에 `waiting`·`failServer`·`failOffline`·`retry`·`soundToggle`, `OMIKUJI_RESULT_COPY_KO` 에 `inkAlt`·`sajuCta`·`saveButton`·`saveBusy`·`saveDone`·`saveFailed`·`shareBoxLabel`·`shareButton`·`copyButton`·`copyDone`·`redraw`·`todoPrefix`·`imageFooter` 가 테스트 계획이 쓴 이름 그대로 있다. 새 칸 다섯은 없다.
- `events.ts`: 뽑기 이벤트 여섯과 `omikuji_burn_done`, `reward_*` 의 `omikuji_burn`·`omikuji_result`, `reward_ad_granted` 허용 키 `['product', 'locale', 'surface']` 와 짝을 보는 갈래가 있다.
- `test-support/omikuji.ts`: `seedOmikujiDraw` 는 발급 시각을 `world.clock.now()` 에서 읽는다. `omikujiPageDeps` 는 `{ token, mode }` 를 받고 `siteOrigin` 은 고정 값 `https://crossfate.example` 이다.
- 자산: `apps/web/public/omikuji/` 에는 `og/v1/`(미리보기 서른다섯 장·`burned.png`·`manifest.json`)만 있다. `ink/`·`sound/` 가 없다. 붓글씨 모듈 `components/omikuji/brush-font.ts` 가 있다.
- `apps/web/app`·`apps/web/components` 의 `.tsx` 에서 `securepubads` 를 넣는 레이아웃 코드를 찾지 못했다(`components/analytics/AnalyticsLoader.tsx` 만 비슷한 글자에 걸렸다. GA4 로더로 보인다).
- CI: `.github/workflows/ci.yml` 에 CIC-0001(다섯 명령)과 CIC-0002(JSON 리포터, `ultra-acceptance-report` 업로드, `if-no-files-found: ignore`)가 있다. `pull_request` 에 브랜치 필터가 없다.
- 인수 경로(`test/acceptance/`)는 `tsconfig` 밖이다(ad-open-global 인수 시험 주석).

### 확인 항목(TASK-0a 가 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩 답한다)

- (가) `git log epic/omikuji-draw-i3..origin/main --oneline` 의 출력(비어 있으면 「합칠 커밋 없음」)과 `git log --oneline -1 8714abcb` 로 그 커밋이 에픽 브랜치에 있는지. 합칠 커밋이 남았으면 목록을 적고 멈춘다.
- (나) 8714abcb 가 지운 만 14세 미만 문장의 글자(`git log -p -1 8714abcb -- apps/web/i18n/legal` 의 지워진 줄 그대로. 문장이 여럿이면 모두). TC-016 의 `MINOR_SENTENCE` 가 된다.
- (다) CIC-0001 다섯 명령의 결과와, 앞 증분 TASK-0a PR #676 에서 red 였던 단위 시험 5건이 둘째 명령에서 green 인지. red 가 있으면 시험 이름과 원인.
- (라) 광고 모드(`MONETIZATION_MODE=ad`)에서 사이트 공통 레이아웃(`app/[locale]/layout.tsx` 와 그 자식 공통 컴포넌트)이 광고 스크립트를 넣는지, 사이트 머리·바닥에 가격 글(숫자와 「원」)이나 결제 화면 링크가 있는지.
- (마) 본편 길 이동을 `location.assign` 과 `router.push` 가운데 무엇으로 하는지(`trackEventThen` 을 쓰는 기존 화면의 꼴).
- (바) 결과 라우트·뽑기 화면 기본 export 를 `server/omikuji/draw-store` 의 `getDrawStore` 와 `next/headers` 의 `cookies()` 만 `vi.mock` 으로 바꿔 부를 수 있는지(그 밖에 대역이 필요한 의존성이 있으면 이름).
- (사) 처리방침 수집 항목 절의 제목 글자(「처리하는 개인정보 항목」 인지)와 `KR.ko.json` 의 판 목록 꼴(지금 판·지난 판이 놓인 키).
- (아) `sqliteD1()` 에서 대상 없는 `on conflict do nothing` 이 `share_id` 유일 제약 충돌을 오류 없이 넘기는지(V3 결과).
- (자) 이벤트 값 표·해요체 출처 목록·공유 주소 검색어·소리 경로를 글자로 견주는 시험의 경로(비인수와 인수 따로). 인수 쪽은 TASK-0d 가 고친다.
- (차) 머지본에 있던 불태우기 심볼·파일 목록이 위 「S4a 가 본 값」 과 같은지, 다르면 차이.

## 6. ADR-0042 7절 CI 체크(원문 발췌)

> 이 에픽은 새 CI 체크와 새 job 을 두지 않는다. ADR-0003 7절이 둔 workflow `.github/workflows/ci.yml` 과 그 job 둘(CIC-0001·CIC-0002)을 쓴다.

> - CIC-0001 로컬 게이트(job `.github/workflows/ci.yml#cic-0001-local-gates`, job name `CIC-0001 local gates`)
>   - 필수 여부: 필수. task PR 과 머지 PR 에서 머지를 막는 체크는 이것 하나다.
>   - 명령(이 순서로 한 job 에서, 하나라도 실패하면 job 실패):
>     1. `corepack pnpm install --frozen-lockfile --prefer-offline`
>     2. `corepack pnpm test --exclude '**/acceptance/**'`
>     3. `corepack pnpm typecheck`
>     4. `corepack pnpm --filter @crossfate/web lint`
>     5. `corepack pnpm build`
>   - 로컬 게이트와 차이: 없다. 입력 사본 `settings/local-gates.json`(출처 Source `ultra.config.json`)의 `gates` 다섯 명령과 순서·글자가 같다. 2는 인수 테스트를 뺀 꼴(`--exclude-tags acceptance` 의 vitest 꼴)이다. `format`·`test_report` 는 비어 있다.
>   - 이 에픽에서 덮는 것: 6절 「시험(비인수, 필수 게이트)」(광고 코드 import 없음, 공유 ID 충돌 재시도, WAV 자산)과 앞 증분의 문구 풀·미리보기 자산·클라이언트 모듈 `node:` import·공유 ID 꼴 시험, 해요체 검사가 2에서 돈다. 2.1 (가)의 main 합치기 뒤 앞 증분에서 red 였던 단위 시험 5건이 2에서 green 이어야 머지된다. 3이 불태우기 걷기 뒤 남은 참조와 `OmikujiResultCopy` 새 칸 누락을 잡는다. 5가 결과 화면 라우트와 `not-found.tsx`, 정적 자산을 포함해 선다. 소리 합성·미리보기 스크립트는 5에서 돌지 않는다.
> - CIC-0002 인수 테스트(job `.github/workflows/ci.yml#cic-0002-acceptance`, job name `CIC-0002 acceptance`)
>   - 필수 여부: 비필수. job id 와 이름에 acceptance 가 들어 `ci_required.py` 의 `ACCEPTANCE_RE` 가 필수 체크에서 뺀다. 인수 시험 작성 task PR 과 그 뒤 구현 task PR 동안 red 가 정상이다.
>   - 명령(이 순서로 한 job 에서):
>     1. `corepack pnpm install --frozen-lockfile --prefer-offline`
>     2. `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`
>     3. 업로드 단계 `actions/upload-artifact@v4`(`if: always()`, `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if-no-files-found: warn`)
>   - 리포트 단계: ADR-0020·0035·0037·0041 7절과 글자까지 같다(design-infra-10). main 에 이미 있으면 workflow 를 바꾸지 않는다. 없으면 TASK-0a 가 같은 글자로 더한다.
>   - 이 에픽에서 덮는 것: 테스트 계획의 자동 TC(AC-omikuji-draw-i3-001~006)는 모두 경로에 `test/acceptance` 가 드는 곳(`test/acceptance/omikuji-draw-i3/`)에 둔다. 그래야 이 job 2에서 돌고 CIC-0001 에서 빠진다.
> - 이 에픽이 지킬 전제:
>   - 시험은 네트워크·운영 GA4·운영 D1·Google 광고 서버를 쓰지 않는다.
>   - `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 두 job 환경에 넣지 않는다(ADR-0035·0041 7절과 같다). 광고 모드가 필요한 TC 는 `stubMonetizationMode` 로 시험 안에서 바꾸고 되돌린다. 공유 주소·대표 주소 TC 는 시험용 `NEXT_PUBLIC_SITE_URL` 을 둔다(ADR-0009).
>   - 시각은 `Clock` 대역, 복사 표시 되돌리기·기다림은 가짜 타이머로 옮긴다. 누르고 있기 시험은 `HOLD_ADVANCE_MS` 만큼 앞당긴다.
>   - 인수 시험은 화면 명세의 예시 시조·풀이를 글자째 견주지 않고 문구 풀(`verseFor`)에서 읽은 값과 견준다.

S4a 주: Source `ci.yml` 에 리포트 단계가 이미 있어 workflow 를 바꾸지 않는다. 어느 task 도 `.github/` 를 고치지 않는다.
