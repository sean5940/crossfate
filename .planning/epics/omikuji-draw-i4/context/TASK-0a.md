# TASK-0a 설계 사본

워커가 읽는 ADR-0044 사본이다. 워커는 Product 저장소를 읽지 못한다. 인용(`> `)과 코드 블록의 「원문」 은 원본 그대로이고 S4a 주는 따로 적는다. 2.1·2.2·2.3 은 `context/TASK-1.md`, 2.5 는 `context/TASK-2.md`, 2.4 는 `context/TASK-3.md` 에 있다. 2.7(배포)은 운영자 몫이라 싣지 않았다. 입력 매니페스트의 해시와 대조해 낡았는지 본다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0044-lite-hardening.md | 764cef35a295455a4b38a41301e92485e1bc25c4 |
| decisions/uxdr/0036-past-result-ink-sound.md | 9a9821429147e33833bffbaba264af4d7934290e |
| epics/omikuji-draw-i4/ux/keys.md | cfb03bc00393dedd7dba844b8c8b1fd4d35f1ab7 |
| epics/omikuji-draw-i4/test-plan.md | ca0bbe7dbfbc38106227af50713c8f3483397cee |

## 1. 결정 문장(ADR-0044 2절 머리, 원문)

> **결정**: 개인 결과 주소는 `robots` 에 `index: false` 와 `follow: false` 를 함께 달고 기록에 없는 뽑기의 404 본문에도 같은 지시를 단다. 지난 날짜 판정은 결과 화면 서버 렌더가 `Clock` 의 KST 날짜와 뽑은 KST 날짜를 비교해 `OmikujiResultView.isPast` 로 내리고, 지난 날짜면 횟수 숫자 줄 대신 횟수 없는 뽑기 링크(`redraw_past`)를 그린다. 수묵화는 `/omikuji/ink/<grade>.webp` 일곱 장(가로세로 2:1, 1200×600, 투명 바탕, 먹 한 색)을 개발 스크립트 `omikuji:ink` 로 만들어 커밋한다. 효과음은 소리·진동이 켜진 뒤에만 `new Audio(src)` 로 받고 켜짐이 저장된 브라우저는 화면이 열릴 때 받는다. 흉 풀이 끝맺음은 문구 풀의 마지막 문장을 다시 써서 마지막 어절이 같은 풀이를 3편 이하(「걷혀요」 는 2편 이하)로 줄이고 이 기준을 필수 게이트 시험이 센다. 미리보기 그림은 기존 `omikuji preview assets match pool` 시험이 문구 변경과 같은 변경에서 다시 그리게 막는다.

제약(ADR 1절, 원문 요약): 새 화면·새 이벤트·새 저장소 칸·새 외부 도구가 없다. 영어판과 흉 불태우기는 열지 않는다. 시각은 `Clock`, KST 날짜는 `kstDateKey`(`DateKey` = `YYYY-MM-DD`)다. GA4 는 `trackEvent` 한 길로 동의 뒤에만 보내고 이벤트 이름·매개변수·값 표를 바꾸지 않는다. 서버 컴포넌트가 함수 칸이 든 문구 묶음을 클라이언트 컴포넌트에 넘기면 운영 렌더가 실패한 이력이 있어(`OmikujiResultActions`) 이 증분이 문구 묶음에 함수 칸을 더하지 않는다.

## 2. ADR-0044 2.6(원문)

> - 코드 Key: `ux.omikuji_draw_i4.<NN>.<element>` 를 `uxKeyI4(screen, element)` 가 만든다. keys.md 의 열두 Key 만 옮긴다: 01 `sound_toggle`·`hold_draw`, 02 `grade_name`·`result_art`·`ink_art`·`reading`·`save_image`·`redraw`·`redraw_past`·`not_found_title`·`not_found_link`, 03 `reading_summary`. 나머지 요소는 앞 레지스트리의 Key 를 그대로 쓴다. 두 화면에 세 에픽의 Key 가 섞이는 것은 UXDR-0034 가 받아들인 비용이다.
> - 옮겨 간 Key 를 `ux.omikuji_draw_i3.*` 로 찾던 앞 증분 인수 시험의 문자열은 TASK-0a 가 같은 커밋에서 바꾼다(`uxKeyI3('01', 'sound_toggle')` → `uxKeyI4(...)` 같은 이름만 바꾸고 단언은 바꾸지 않는다).
> - 앞 증분 시험 정리(`derived: true` TASK 하나로 묶는다. PRD N절의 질문에 대한 답):
>   - 한다: ① `TC-ad-open-global-009`(`reward_ad_granted` 허용 키 기대값)와 `TC-omikuji-draw-i2-020` 이 지금 red 면 기대값을 ADR-0042 2.1 (라) 대로 되돌린다. 이미 green 이면 건드리지 않는다. ② `test/acceptance/omikuji-draw-i3/task3-share.test.tsx` 의 `TC-omikuji-draw-i3-006`·`007`·`010` 뒤쪽 단언(저장 버튼·링크 상자)이 결과 화면이 머지된 지금 실제로 도는지 실행해 확인하고, 계속 첫 단언에서 멈추면 그 단언이 기대하는 렌더 진입점을 맞춘다. 단언 내용은 고치지 않는다.
>   - 하지 않는다: ③ 처리방침 시험(`task3-legal.test.ts`)이 판 이름만 `pickLegalEdition` 으로 보고 본문은 `legalDocs` 로 읽는 것. 판 이름이 맞는 판이 읽힌다는 시험 의도는 지켜져 있고 바꿔도 단언이 늘지 않는다(바꾸는 비용이 이득보다 크다).
>   - 이 TASK 가 시험 밖(구현) 코드를 바꾸지 않는다. 시험이 red 인 이유가 구현 결함이면 고치지 않고 발견 목록에 적는다.
> - 구조 유지: `OmikujiResultActions` 클라이언트 래퍼와 `ensureShareId` 의 읽기 한 번 더는 동작을 바꾸지 않는다(PRD N절).

S4a 주: Key 이름 바꾸기와 ①②는 QA 소유 경로(`test/acceptance/**`)라 이 task 가 아니라 TASK-0d 가 한다(ADR 은 TASK-0a 가 한다고 적었다). ①②는 TASK-0d 에서 `derived: true` 로 묶었다. `apps/web/**` 의 비인수 시험이 옮겨 간 Key 를 글자로 찾으면 그 Key 를 옮기는 구현 task(TASK-1·TASK-2·TASK-3)가 같은 PR 에서 맞춘다.

## 3. ADR-0044 6절 공개 API 시그니처(원문 전문)와 심볼별 task 배정

> ADR-0035·0041·0042 6절에서 바뀌거나 늘거나 없어지는 것만 적는다. 적지 않은 심볼은 그 ADR 그대로다. 「머지본에 있으면」 은 TASK-0a 가 N절의 확인 항목으로 확인한다는 뜻이다. UX Key 는 `data-ux-key` 에 keys.md 값(`uxkey:` 를 뗀 것)을 단다.

```text
apps/web/server/omikuji/paths.ts
  export const OMIKUJI_RESULT_ROBOTS: { readonly index: false; readonly follow: false }
  export function inkArtSrc(grade: OmikujiGrade): string   // 그대로 '/omikuji/ink/<grade>.webp'. 2.3 의 sharp 제약이 있으면 확장자만 '.png'

apps/web/server/omikuji/result-view.ts   // import 'server-only'
  export interface OmikujiResultView { /* ADR-0042 칸 그대로 */; isPast: boolean }   // 새 칸. kstDateKey(clock.now()) > kstDay
  export function loadResultView(token: string | null, kstDay: DateKey, drawIndex: OmikujiDrawIndex, deps?: Partial<OmikujiPageDeps>): Promise<OmikujiResultView | null>   // 시그니처 그대로, isPast 를 채운다. 읽기만 한다

apps/web/components/omikuji/ux-key.ts
  export type OmikujiI4Screen = '01' | '02' | '03'
  export function uxKeyI4(screen: OmikujiI4Screen, element: string): string   // 'ux.omikuji_draw_i4.<NN>.<element>'. element 는 keys.md 열두 값

apps/web/components/omikuji/copy.ts   // 값은 UX-omikuji-draw-i4-01·02·03 3절 표와 글자까지 같다
  export interface OmikujiResultCopy { /* ADR-0042 칸 그대로 */
    redrawPast: string   // '오늘의 운세 뽑으러 가기'
  }   // 함수 칸을 더하지 않는다(2.2)
  export function formatPastRoundLine(kstDay: DateKey, drawIndex: OmikujiDrawIndex): string   // '2026년 11월 26일 첫 번째 뽑기'. 0 채움 없음. 모듈 최상위 순수 함수

apps/web/components/omikuji/OmikujiResult.tsx   // 서버 컴포넌트
  export function OmikujiResult(props: { view: OmikujiResultView; shareUrl: string; sajuHref: string; redrawHref: string; copy?: OmikujiResultCopy }): JSX.Element
    // view.isPast: 회차 줄 formatPastRoundLine, redraw 대신 redraw_past 링크(uxKeyI4('02','redraw_past'), href=redrawHref, 횟수 숫자 없음). 거짓: 앞 증분 그대로(redraw)
    // Key(02) 를 uxKeyI4('02', 'grade_name'|'result_art'|'ink_art'|'reading'|'save_image'|'redraw'|'redraw_past') 로 단다. 수묵화는 aspect-ratio 2/1 틀 안 img

apps/web/components/omikuji/OmikujiResultNotFound.tsx   // 서버 컴포넌트
  export function OmikujiResultNotFound(props: { copy?: OmikujiResultCopy; drawHref?: string }): JSX.Element
    // <meta name="robots" content="noindex, nofollow"> 를 함께 그린다. Key(02): uxKeyI4('02','not_found_title'|'not_found_link')

apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx
  export async function generateMetadata(): Promise<Metadata>   // robots: OMIKUJI_RESULT_ROBOTS

apps/web/components/omikuji/sound.ts   // 'use client' 쪽에서만
  export interface SoundPlayer { prepare(): void; unlock(): void; play(cue: 'shake' | 'open'): void }   // prepare 는 새로 느는 메서드. 나머지 시그니처 그대로
  export interface SoundPlayerOptions { create?: (src: string) => HTMLAudioElement }
  export function createSoundPlayer(options?: SoundPlayerOptions): SoundPlayer   // 만들 때 아무것도 받지 않는다. prepare 가 처음 불릴 때 두 요소를 만든다(OMIKUJI_SOUND_SRC)
  // play: prepare 전이면 no-op. 있으면 기다리지 않고 한 번 부르고 거부를 삼킨다. unlock: prepare 를 먼저 부른다

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'. 바뀌는 것만
  // 마운트 뒤 readSoundPreference 가 켜짐이면 sound.prepare(). 토글을 켜는 누름: writeSoundPreference → prepare → unlock. 꺼짐이면 prepare·unlock·play 를 부르지 않는다
  // Key(01): uxKeyI4('01', 'sound_toggle'|'hold_draw'). waiting_message·fail_message·retry_button 은 uxKeyI3('01', …) 그대로

apps/web/components/omikuji/SoundToggle.tsx   // 'use client'
  // 두 상태 border 1px·px-4 동일. 켜짐: shadow-[inset_0_0_0_1px_currentColor] + bg-ink-soft. border-2 없음

apps/web/components/omikuji/OmikujiShared.tsx
  // Key(03): uxKeyI4('03','reading_summary'). 흉 단계도 문구 풀을 따른다

apps/web/components/omikuji/share-image.ts
  // renderShareImage: 수묵화를 너비 기준 2:1 로 그린다(2.3). ShareImageSpec 칸·캔버스 크기 1080×1350 그대로

apps/web/server/omikuji/verses.ts
  export const HYUNG_CLOSING_MAX_SAME = 3
  export const HYUNG_CLOSING_CLEAR_MAX = 2
  export function lastWordOf(reading: string): string   // 마지막 문장의 마지막 어절. 끝의 문장부호·따옴표 제거
  export function hyungClosingViolations(pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>): string[]   // 소흉·중흉·대흉을 합쳐 센다. 위반 문장 목록(빈 목록이면 통과)
  // validateOmikujiVerses 가 hyungClosingViolations 를 포함한다. 소흉·중흉·대흉 풀이의 마지막 문장을 2.5 대로 다시 쓴다(문구 번호·시조·오늘 해 볼 일 그대로)

apps/web/public/omikuji/ink/{daeun,jungun,soun,botong,sohyung,junghyung,daehyung}.webp   // 2.3. 1200×600, 투명
apps/web/public/omikuji/og/v1/<grade>-<no>.png, manifest.json   // 문구 변경과 같은 변경에서 omikuji:previews 로 다시 만든다(해시가 바뀐 것만)

apps/web/scripts/omikuji-ink/render.mts   // 개발 스크립트. package.json "omikuji:ink"
  export const OMIKUJI_INK_SIZE: { readonly width: 1200; readonly height: 600 }
  export function inkSourcePath(grade: OmikujiGrade): string   // scripts/omikuji-ink/sources/<grade>.svg
  // main: sources/*.svg 를 resvg 로 PNG 로 그리고 sharp 로 webp 로 인코딩해 public/omikuji/ink/<grade>.webp 를 쓴다

// 시험 진입점(인수 시험이 쓴다)
apps/web/test-support/omikuji.ts   // 바뀌는 것만
  export function stubAudio(): { created: string[]; plays: string[]; restore(): void }   // globalThis.Audio 를 기록용 대역으로 바꾼다. created 는 new Audio(src) 의 src, plays 는 play() 가 불린 src. delay 가 필요하면 play 가 끝나지 않는 Promise 를 돌려주는 옵션
  // createOmikujiTestWorld 의 clock.set(at) 으로 시계를 다음 KST 날짜로 옮긴다(이미 있는 시그니처)

// 시험(비인수, 필수 게이트)
apps/web/server/omikuji/__tests__/omikuji-i4.test.ts
  it: 'omikuji ink assets exist'            // 2.3. 일곱 파일, 머리, 2:1, 가로 1200 이상, 200KB 이하. i2 의 같은 이름 시험이 1080×1080 을 보면 이 시험으로 바꾼다
  it: 'omikuji hyung closings vary'         // 2.5. hyungClosingViolations(실제 풀) 이 빈 목록
  it: 'omikuji hyung pool keeps size'       // 2.5. 단계별 편수가 HYUNG_POOL_FLOOR 이상
  it: 'omikuji sound toggle keeps width'    // 2.4. 두 상태에서 border-2 가 없고 px-4 가 같다
  it: 'omikuji preview paths have files'    // 2.5. 모든 (단계, 문구 번호)의 previewPath 파일이 public/ 에 있다
```

S4a 주: 머지본 상태는 S4a 가 Source 에서 본 값이다. `inkArtSrc` 는 `result-view.ts` 에 있고(`/omikuji/ink/${grade}.webp`) `paths.ts` 가 아니다. 새 `OMIKUJI_RESULT_ROBOTS` 는 `paths.ts`(ADR 6절)에 둔다. `OmikujiResultView` 에 `inkSrc`·`inkAlt`·`remainingToday`·`shareId` 가 이미 있고 `isPast` 만 없다. `createSoundPlayer(doc?: Document)` 가 지금은 만들 때 두 `audio` 요소를 만들고 `src` 를 넣는다. `SoundPlayer` 에 `prepare` 가 없다. `test-support/omikuji.ts` 에 `stubAudio` 가 없다(`createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`·`stubMonetizationMode`·`HOLD_ADVANCE_MS` 는 있다). `apps/web/public/omikuji/` 에는 `og/v1/`(미리보기 그림 소흉·중흉·대흉을 포함해 단계마다 번호 1~5 와 `manifest.json`)와 `sound/`(`shake.wav`·`open.wav`)가 있고 `ink/` 는 없다. 결과 라우트 `generateMetadata` 는 지금 `{ robots: { index: false } }` 이고 `OmikujiResultNotFound.tsx`·`not-found.tsx` 는 이미 있다(본문이 비었는지는 확인 항목 1). `apps/web/package.json` 의 React 는 19.2.8, Next 는 16.3.4, `@resvg/resvg-js` 는 있고 `sharp` 의 직접 의존은 `apps/web/package.json` 에 없다(루트 `package.json` 에 한 줄 있는지·설치돼 있는지는 확인 항목 3). `omikuji:previews`·`omikuji:sounds` 스크립트가 있고 `omikuji:ink` 는 없다.

심볼별 배정:

| 심볼 | 상태(task) | 채울 task |
|---|---|---|
| `uxKeyI4`·`OmikujiI4Screen` | 실제(0a) | - |
| `OMIKUJI_RESULT_COPY_KO.redrawPast`·`OmikujiResultCopy.redrawPast` | 실제(0a) | - |
| `formatPastRoundLine` | 스텁(0a, 빈 글) | TASK-1 |
| `OMIKUJI_RESULT_ROBOTS` | 실제(0a) | 쓰는 곳 TASK-1 |
| `OmikujiResultView.isPast`·`loadResultView` 의 `isPast` | 칸은 0a(값 `false`) | TASK-1 이 판정 |
| `HYUNG_CLOSING_MAX_SAME`·`HYUNG_CLOSING_CLEAR_MAX` | 실제(0a) | - |
| `lastWordOf`·`hyungClosingViolations` | 스텁(0a, 빈 글·빈 배열) | TASK-2 |
| `stubAudio` | 실제(0a) | - |
| `inkArtSrc` 확장자 | 결정(0a) | 파일은 TASK-1 |
| `OmikujiResult`·`OmikujiResultNotFound`·결과 라우트·`share-image.ts`·수묵화 파일·`omikuji-ink` 스크립트 | - | TASK-1 |
| `HYUNG_POOL_FLOOR`·`validateOmikujiVerses` 포함·문구 풀·미리보기 그림·`OmikujiShared` Key | - | TASK-2 |
| `SoundPlayer.prepare`·`createSoundPlayer(options)`·`OmikujiDrawPanel`·`SoundToggle` | - | TASK-3 |

## 4. 확인 항목(ADR-0044 N절 「TASK-0a 확인 항목」 + 테스트 계획 N절 확인 요청)

Source 를 읽어 `impl/TASK-0a.md` 와 PR 본문에 한 줄씩 답한다. 무인 권한으로 볼 수 없으면 「확인 못함」 과 막힌 명령·까닭을 적는다. S4a 가 이미 본 값은 3절 S4a 주에 있다. 답이 선택을 바꾸면(확장자·robots 방식) 그 결정을 `impl/TASK-0a.md` 에 적고 TASK-0d·구현 task 가 그 기록을 따른다.

1. 결과 라우트 `generateMetadata` 가 지금 `robots: { index: false }` 만 두는지, `OmikujiResultNotFound` 가 비어 있지 않고 `not-found.tsx` 가 그것을 그리는지, `apps/web/package.json` 의 React 판(19 미만이면 2.1 의 헤더 대안).
2. `loadResultView` 의 `remainingToday` 계산(뽑은 날 기준인지)과 `OmikujiResult` 의 회차 줄·`redraw` 위치, `deps.clock` 존재.
3. `inkArtSrc` 가 `.webp` 인지, `renderShareImage` 의 수묵화 그리기가 정사각을 가정하는지, `@resvg/resvg-js`·`sharp` 가 워크스페이스에 설치돼 있는지(없으면 `.png` 로 결정하고 근거를 적는다).
4. `createSoundPlayer` 가 지금 만들 때 두 파일을 받는지, `OmikujiDrawPanel` 이 토글·마운트에서 부르는 순서, `SoundToggle` 의 테두리 클래스.
5. 소흉·중흉·대흉 풀이 편수(N 과 단계별 편수), 지금 마지막 어절 분포, `previewInputHash` 의 `spec` 에 마지막 문장이 드는지, 옛(`retired`) 글이 있는지.
6. 옮겨 갈 Key(2.6 열두 개)를 찾던 앞 증분 인수 시험 위치. `TC-ad-open-global-009`·`TC-omikuji-draw-i2-020` 이 지금 red 인지.
7. main 의 CIC-0002 리포트 단계(`ultra-acceptance-report` 업로드)가 있는지(S4a 가 본 `.github/workflows/ci.yml` 에는 `if-no-files-found: ignore` 로 있다).

테스트 계획 N절 엔지니어 확인 요청 여덟은 `context/TASK-0d.md` 3절에 S4a 가 본 값과 함께 있다. 1~4 의 답(사이트맵·llms.txt 진입점, 공유 페이지 `generateMetadata` 인자 꼴과 `openGraph.images` 꼴, 미리보기 `spec` 진입점과 manifest 칸 이름, `INK_EXT`·`redrawPast`·`inkAlt` 칸 이름)과 5·6·7 은 이 task 가 확인한 값을 `impl/TASK-0a.md` 에 적으면 TASK-0d 가 그대로 쓴다.
