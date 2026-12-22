# context TASK-0a — 정본 사본

S4b 워커는 Product 를 읽지 못한다. 그래서 이 task 가 따르는 설계 원문을 옮겨 둔다. 원문과 다르면 원문이 이긴다. 화면 문구·Key·DESIGN.md 는 brief.md 4절 사본을 본다.

## 1. ADR-0077 6절 공개 API 시그니처(원문 그대로)

원본: Product `decisions/adr/0077-newyear-screens-routes-share-og.md`, git_blob `7dded9209cf37d238bfc841cb893040dc2ee5ce6`

> Source 를 이 세션에서 읽지 못해 기존 파일 경로는 앞 ADR(0009·0021·0024·0029·0051·0060·0072)에 적힌 것을 따른다. 다르면 TASK-0a 가 실제 경로로 바꾸고 그 task 의 N절에 적는다. 바뀌는 기존 타입에 더하는 필드·prop 은 모두 선택이고 필수 필드가 새로 생기는 곳은 `Record<AnalyticsEventName, …>`·`Record<PublicPageKind, …>` 꼴 표 둘뿐이다(새 키를 채워야 typecheck 가 지난다).

```text
apps/web/server/newyear/constants.ts                 (새 파일, 순수)
  export const NEWYEAR_TARGET_YEAR = 2027
  export const NEWYEAR_INPUT_YEAR_RANGE: { readonly min: 1940; readonly max: 2027 }   // min 은 SUPPORTED_YEAR_RANGE.min
  export const NEWYEAR_PUBLIC_BIRTH_YEARS: { readonly min: 1950; readonly max: 2027 }
  export type DdiSlug = 'rat' | 'ox' | 'tiger' | 'rabbit' | 'dragon' | 'snake' | 'horse' | 'goat' | 'monkey' | 'rooster' | 'dog' | 'pig'
  export const DDI_SLUGS: readonly DdiSlug[]            // 지지 번호 0(자)~11(해) 순
  export const DDI_HANJA: readonly string[]             // '子'…'亥'
  export const DDI_NAMES_EN: readonly string[]          // 'Rat (Jwi)' 꼴, 지지 순
  export function ddiSlugOf(branch: number): DdiSlug
  export function branchOfSlug(slug: string): number | null   // 모르는 slug 면 null
  export function ddiBirthYears(branch: number): readonly number[]   // 1950~2027 가운데 yearGanji(y).branch === branch, 오름차순
  export function targetYearStage(branch: number): SamjaeStage      // samjaeStage(branch, yearGanji(2027).branch)
  export const NEWYEAR_INPUT_STORAGE_KEY = 'crossfate.newyear.input'

apps/web/server/newyear/input.ts                     (새 파일, 순수)
  export type NewyearFormInput =
    | { mode: 'date'; calendar: 'solar' | 'lunar'; year: string; month: string; day: string; leap: boolean }
    | { mode: 'year'; year: string }
  export type NewyearField = 'year' | 'month' | 'day'
  export type NewyearInputError = 'empty' | 'invalid_date' | 'birth_after_target' | 'year_out_of_range'
  export type NewyearFieldErrors = Partial<Record<NewyearField, NewyearInputError>>
  export function validateNewyearInput(input: NewyearFormInput): NewyearFieldErrors   // 빈 칸·정수 아님·범위 밖만. 날짜 존재 판정은 계산 결과로 한다
  export function yearOnlyBirth(year: number): SolarDate   // { year, month: 3, day: 1 }

apps/web/server/newyear/texts.ts                     (새 파일, 순수)
  export type NewyearLocale = 'ko' | 'en'
  export interface NewyearTexts {
    tojeongReading(guaKey: string): { ok: true; reading: TojeongReading; basisText: string; disclaimer: string } | { ok: false; error: NewyearTextError }
    ddiYearReading(ddiBranch: number, year: number, stage: SamjaeStage, split: boolean): { ok: true; yearText: string; samjaeText: string; splitText: string | null; basisText: string; disclaimer: string } | { ok: false; error: NewyearTextError }
    ddiName(branch: number): string   // ko DDI_NAMES, en DDI_NAMES_EN
  }
  export function newyearTexts(locale: NewyearLocale): NewyearTexts   // ko 는 packages/narrate 함수 그대로, en 은 readings.en.ts
  export function oneLineSummary(text: string, max: number): string   // 첫 '.'·'?'·'!' 까지, max 자 넘으면 max 자 + '…'
  export const ONE_LINE_SUMMARY_MAX: Readonly<Record<NewyearLocale, number>>   // { ko: 34, en: 60 }

apps/web/content/newyear/readings.en.ts              (새 파일)
  export const TOJEONG_READINGS_EN: Readonly<Record<string, TojeongReading>>   // 키 ALL_GUA_KEYS 144개와 같다
  export const DDI_YEAR_READINGS_EN: Readonly<Record<number, readonly string[]>>   // 2027, 지지 순 12개
  export const SAMJAE_STAGE_TEXTS_EN: Readonly<Record<SamjaeStage, string>>
  export const BASIS_SPLIT_TEXT_EN: string
  export const TOJEONG_BASIS_TEXT_EN: string
  export const DDI_BASIS_TEXT_EN: string
  export const NEWYEAR_DISCLAIMER_EN: string           // 'For entertainment and reference only. Make important decisions on your own.'
  export function listNewyearTextsEn(): readonly string[]   // 한글 0개 시험이 모든 글을 꺼낸다

apps/web/server/newyear/view.ts                      (새 파일, 순수)
  export interface DdiCard { branch: number; slug: DdiSlug; name: string; hanja: string; stage: SamjaeStage }
  export interface NewyearView {
    input: 'birth_date' | 'birth_year'
    locale: NewyearLocale
    tojeong: { guaKey: string; overview: string; months: readonly string[]; basisText: string } | null   // birth_year 와 공유 쪽 birth_year 토큰이면 null
    ddi: { ipchun: DdiCard; seol: DdiCard | null; split: boolean; timeCheckNeeded: boolean }   // seol 은 split 일 때만
    ddiText: string
    samjaeText: string
    splitText: string | null
    basisText: string
    disclaimer: string
    shareToken: string
    summary: string                                   // oneLineSummary(overview ?? ddiText, ONE_LINE_SUMMARY_MAX[locale])
  }
  export type NewyearSubmitResult = { ok: true; view: NewyearView } | { ok: false; errors: NewyearFieldErrors }
  export function buildNewyearView(locale: NewyearLocale, input: NewyearFormInput): NewyearSubmitResult   // 던지지 않는다. 입력을 어디에도 쓰지 않는다
  export function buildSharedNewyearView(locale: NewyearLocale, token: string): NewyearView | null   // parseShareToken 이 null 이면 null

apps/web/server/newyear/share.ts                     (새 파일, 순수)
  export type ShareToken = { guaKey: string | null; slug: DdiSlug }
  export function shareTokenOf(guaKey: string | null, branch: number): string   // '811-goat' | 'goat'
  export function parseShareToken(token: string): ShareToken | null   // 괘 키가 ALL_GUA_KEYS 밖이거나 slug 가 DDI_SLUGS 밖이면 null
  export function newyearSharePath(locale: NewyearLocale, token: string): string   // publicPath(locale, '/newyear/r/' + token)
  export function newyearShareUrl(locale: NewyearLocale, token: string): string    // getSiteOrigin() + newyearSharePath(...). 쿼리 없음
  export function newyearOgImageUrl(locale: NewyearLocale, token: string): string  // newyearShareUrl(...) + '/opengraph-image'
  export function newyearShareTitle(locale: NewyearLocale, ddiName: string): string

apps/web/server/newyear/paths.ts                     (새 파일, 순수)
  export function newyearInputPath(locale: NewyearLocale): string   // publicPath(locale, '/newyear')
  export function newyearMyResultPath(locale: NewyearLocale): string   // publicPath(locale, '/newyear/me')
  export function newyearDdiPagePath(locale: NewyearLocale, slug: DdiSlug): string   // publicPath(locale, '/newyear/ddi/' + slug)
  export function birthPagePath(locale: NewyearLocale): string   // publicPath(locale, '/birth')

apps/web/app/[locale]/newyear/actions.ts             (새 파일, 'use server')
  export async function submitNewyearInput(locale: NewyearLocale, input: NewyearFormInput): Promise<NewyearSubmitResult>   // buildNewyearView 그대로. 저장·로그 없음

apps/web/app/[locale]/newyear/page.tsx               (새 파일)
  export const metadata                              // robots { index: false, follow: true }
  export default function NewyearInputPage({ params }: { params: Promise<{ locale: string }> }): Promise<ReactElement>

apps/web/app/[locale]/newyear/me/page.tsx            (새 파일)
  export const metadata                              // robots noindex
  export default function NewyearMyResultPage({ params }): Promise<ReactElement>   // kakaoJsKey() 를 읽어 NewyearMyResult 에 넘긴다

apps/web/app/[locale]/newyear/r/[token]/page.tsx     (새 파일)
  export function generateMetadata({ params }): Promise<Metadata>   // robots noindex, 제목, og:image 는 같은 폴더 opengraph-image
  export default function NewyearSharedPage({ params }): Promise<ReactElement>   // buildSharedNewyearView 가 null 이면 notFound() 대신 <NewyearResultError locale> 를 상태 200 으로 그린다. 꺼진 언어만 notFound()

apps/web/app/[locale]/newyear/r/[token]/opengraph-image.tsx   (새 파일)
  export const size: { width: 1200; height: 630 }
  export const contentType = 'image/png'
  export default function Image({ params }): Promise<ImageResponse>   // 토큰이 null 이면 404(그림만. 페이지는 error 상태)

apps/web/app/[locale]/newyear/ddi/[slug]/page.tsx    (새 파일)
  export function generateStaticParams(): { slug: DdiSlug }[]   // 12개
  export function generateMetadata({ params }): Promise<Metadata>   // alternatesMetadata(findPublicPage('newyear_ddi:<slug>'), locale), 제목·설명
  export default function NewyearDdiPage({ params }): Promise<ReactElement>   // 모르는 slug·꺼진 언어 notFound()
  // 현판 KitFigure(kitAssetOfBranch(branch), 384, eager), 「다른 띠 보기」 KitFigure × 12(160, lazy). 클라이언트 부품은 TrackOnMount 뿐

apps/web/components/newyear/NewyearForm.tsx          (새 파일, 'use client')
  props: { locale: NewyearLocale; submit: (locale: NewyearLocale, input: NewyearFormInput) => Promise<NewyearSubmitResult> }
  // UX Key 01.* 전부. 성공하면 sessionStorage[NEWYEAR_INPUT_STORAGE_KEY] 에 입력을 두고 newyearMyResultPath(locale) 로 router.push
  // 오류는 칸 옆 [data-ux-key="ux.newyear_screens.01.field_error"][data-field=<칸>], 넣은 값 유지

apps/web/components/newyear/NewyearMyResult.tsx      (새 파일, 'use client')
  props: { locale: NewyearLocale; kakaoKey: string | null; submit: (locale, input) => Promise<NewyearSubmitResult> }
  export type NewyearResultState = 'loading' | 'default' | 'error' | 'offline'
  // 화면 최상위 요소에 data-newyear-state=<상태>. retry_input·retry_load Key. error 상태는 NewyearResultError 를 그린다
  // loading 상태에서만 <LottieWait /> 를 그린다. 결과가 오면 상태를 바로 default 로 바꾸고 LottieWait 를 기다리지 않는다

apps/web/components/newyear/LottieWait.tsx           (새 파일, 'use client')
  props: { startAfterMs?: number }                     // 기본 1000. loading 이 이 시간 넘게 이어질 때만 재생기를 받는다
  export type LottieWaitState = 'static' | 'loading' | 'playing' | 'failed' | 'reduced'
  // <span data-lottie-slot="GFX-06" data-lottie-state=<LottieWaitState> style={{width: 240, height: 160}} aria-hidden="true"> 안에 정지 그림 인라인 SVG(끝 장면)
  // 재생기는 이 파일 안 import('lottie-web/build/player/lottie_light') 한 곳에서만 받는다. JSON 은 newyearMotionSrc() 에서 fetch
  // prefers-reduced-motion: reduce 면 'reduced' 로 두고 받지 않는다. 실패·5초 넘김은 'failed' 이고 정지 그림 그대로. 떨어질 때 destroy()

apps/web/server/newyear/motion.ts                    (새 파일, 순수)
  export const NEWYEAR_MOTION_FILE = 'gfx-06.json'
  export const MOTION_VERSION: string                   // 반입 스크립트가 motion-version.ts 로 쓰는 원본 sha256 짧은 해시
  export function newyearMotionSrc(): string            // '/newyear/motion/gfx-06.json?v=' + MOTION_VERSION. 로띠 주소를 만드는 유일한 곳
  export const NEWYEAR_MOTION_BUDGET: { playerGzipBytes: 61440; animationBytes: 40960 }   // 2.14 용량 상한
  export const SEAL_STAMP_ATTR = 'data-seal-stamp'      // 결과 띠 패 낙관에 단다. CSS 한 번 움직임(2.14)

scripts/import-newyear-motion.mjs                    (새 파일)
  // node scripts/import-newyear-motion.mjs <gfx-06.lottie 경로> [--check]
  // 쓰기: apps/web/public/newyear/motion/gfx-06.json, manifest.json({ source: { sha256, bytes }, output: { bytes } }), apps/web/server/newyear/motion-version.ts
  export function checkMotionOutputs(publicMotionDir: string, lottiePath?: string): { ok: boolean; problems: string[] }   // JSON 존재·상한·바깥 그림/글꼴 0·원본 해시(lottiePath 가 있을 때만)

apps/web/components/newyear/NewyearResultError.tsx   (새 파일, 서버·클라이언트 공용)
  props: { locale: NewyearLocale }
  // UX-02 error 상태: 머리 판 + 「결과를 펼치지 못했어요」·설명 + 주 버튼 「다시 입력하기」
  // 최상위 요소 data-newyear-state="error", 버튼 data-ux-key="ux.newyear_screens.02.retry_input", href newyearInputPath(locale)
  // 내 결과의 error 와 공유로 연 결과의 깨진 토큰이 같은 부품이다. 이벤트를 보내지 않는다

apps/web/components/newyear/NewyearResultSheet.tsx   (새 파일, 서버·클라이언트 공용)
  props: { view: NewyearView; kakaoKey: string | null; shared: boolean }
  // UX Key 02.summary·ddi_seal·samjae_chip·months_more·cross_birth, 영어면 세 설명
  // 그림: 머리 판 JagaeHero 위 KitFigure(KIT_HEAD_ASSET, 384, surface 'head', eager), 띠 패마다 KitFigure(kitAssetOfBranch(card.branch), 384, 'ddi')(split 이 아니면 하나), view.tojeong 이 있을 때만 KitFigure(KIT_BOOK_ASSET, 384, 'book')(5차 책 88·152)
  // 머리 판 바탕은 어두운 판 JagaeHero(나전 주인공 조각), 밝은 판 JogakHeroDay. 띠 패 낙관에 data-seal-stamp=""

apps/web/components/newyear/NewyearShareActions.tsx  (새 파일, 'use client')
  props: { locale: NewyearLocale; kind: 'tojeong' | 'ddi'; shareUrl: string; title: string; imageUrl: string; kakaoKey: string | null }
  export type NewyearShareMethod = 'kakao' | 'web_share' | 'copy'
  export function pickShareMethod(kakaoStatus: KakaoShareStatus, hasWebShare: boolean): NewyearShareMethod   // 순수
  // UX Key 02.share_kakao(주 버튼)·02.share_copy(보조). 주 버튼에 data-share-method=<pickShareMethod 값>

apps/web/components/newyear/NewyearEntryBand.tsx    (새 파일)
  props: { locale: NewyearLocale }   // <a data-newyear-entry="" href={newyearInputPath(locale)}>
  export const NEWYEAR_ENTRY_ATTR = 'data-newyear-entry'

apps/web/components/newyear/newyear-og.tsx           (새 파일)
  export function newyearOgElement(input: { locale: NewyearLocale; ddi: DdiCard; summary: string }): ReactElement   // ImageResponse 에 넘기는 JSX. 숫자는 '2027' 뿐
  // 왼쪽 img 하나: src === kitOgDataUri(kitAssetOfBranch(ddi.branch)), data-kit-asset=<키트 이름>

apps/web/server/newyear/kit.ts                       (새 파일, 순수)
  export type KitAsset =
    | 'zodiac-rat' | 'zodiac-ox' | 'zodiac-tiger' | 'zodiac-rabbit' | 'zodiac-dragon' | 'zodiac-snake'
    | 'zodiac-horse' | 'zodiac-sheep' | 'zodiac-monkey' | 'zodiac-rooster' | 'zodiac-dog' | 'zodiac-pig'
    | 'book-tojeong'
  export const KIT_ASSETS: readonly KitAsset[]          // 위 13개, 띠는 지지 순 뒤에 책
  export type KitSize = 384 | 160 | 192                 // 띠 동물 384·160, 책 384(5차). 192 는 쓰는 자리가 없고 사본도 없다
  export const KIT_HEAD_ASSET: 'zodiac-sheep'           // 입력·결과 머리 판
  export const KIT_BOOK_ASSET: 'book-tojeong'
  export function kitAssetOfBranch(branch: number): KitAsset   // 7(미) → 'zodiac-sheep', 나머지 'zodiac-' + ddiSlugOf(branch)
  export function kitFileName(asset: KitAsset, size: KitSize | 'og'): string   // '<asset>-<size>.webp' | '<asset>-og.png'
  export function kitImageSrc(asset: KitAsset, size: KitSize): string   // '/newyear/kit/' + kitFileName(...) + '?v=' + KIT_VERSION. 화면이 쓰는 유일한 키트 주소
  export const KIT_VERSION: string                      // 매니페스트 원본 sha256 들로 낸 짧은 해시(반입 스크립트가 kit-version.ts 로 쓴다)
  export function kitOgDataUri(asset: Exclude<KitAsset, 'book-tojeong'>): string   // 'data:image/png;base64,…', ADR-0051 typeArtDataUri 와 같은 읽기 장치
  export type KitSlotRole = 'head' | 'book' | 'ddi' | 'grid'   // 머리 판, 옛 책, 띠 패·현판, 다른 띠 칸
  export function kitAltKey(role: KitSlotRole, asset: KitAsset): string   // 'newyear.kit.alt.' + role + '.' + asset

apps/web/public/newyear/kit/                         (새 파일들, 반입 스크립트 출력만 커밋)
  zodiac-<12>-384.webp × 12, zodiac-<12>-160.webp × 12, zodiac-<12>-og.png × 12, book-tojeong-384.webp
  manifest.json   // { source: { <asset>: { sha256, width, height, bytes } }, outputs: { <파일 이름>: { width, height, bytes } } }

scripts/import-newyear-kit.mjs                       (새 파일)
  // node scripts/import-newyear-kit.mjs <render 디렉토리> [--check]
  // 쓰기: 13 원본 → 사본 37장, manifest.json, apps/web/server/newyear/kit-version.ts
  // --check: 원본 sha256 = manifest, 사본 37장 존재. 종료 0/1
  export function checkKitOutputs(publicKitDir: string, renderDir?: string): { ok: boolean; problems: string[] }   // 단위 시험이 부른다. renderDir 없으면 사본·매니페스트만 본다

apps/web/components/newyear/KitFigure.tsx            (새 파일, 서버·클라이언트 공용)
  props: { asset: KitAsset; size: KitSize; box: number; alt: string; eager?: boolean; className?: string; surface?: KitSurface }
  export type KitSurface = 'head' | 'ddi' | 'book'   // 자리 역할. 없으면 asset 으로 고른다: book-tojeong 은 'book', 나머지는 'ddi'. 머리 판은 'head' 를 준다
  // 바탕 색은 판이 정한다(2.11·2.13): --kr-surface-<surface> 가 밝은 판 chija·yeonchija·saemosi, 어두운 판 투명(JagaeHero 위)·mosi-muted·mosi-muted
  // <span style={{width: box, height: box, background: var(--kr-surface-<surface>)}} data-kit-slot="" data-kit-surface={surface}> 안에
  // <img src={kitImageSrc(asset,size)} width={box} height={box} alt={alt} decoding="async" loading={eager ? 'eager' : 'lazy'} data-kit-asset={asset}>
  // alt 가 빈 글이면 개발 모드에서 던진다. next/image 를 쓰지 않는다

apps/web/lib/newyear/kr-tokens.ts                   (새 파일, 순수)
  export type KrColorToken = 'kr-ottchil' | 'kr-ottchil-raised' | 'kr-mosi' | 'kr-ink-muted' | 'kr-mosi-muted' | 'kr-seam' | 'kr-skeleton'
    | 'kr-hongwha' | 'kr-jjok' | 'kr-chija' | 'kr-ssuk' | 'kr-somok' | 'kr-jagae' | 'kr-jagae-deep'
    | 'kr-changho' | 'kr-saemosi' | 'kr-seam-day' | 'kr-yeonjjok' | 'kr-yeonchija' | 'kr-yeonssuk'
    | 'kr-jjok-night' | 'kr-ssuk-night' | 'kr-seam-night' | 'kr-jagae-teal' | 'kr-jagae-pink' | 'kr-jagae-violet' | 'kr-chija-mid'   // 27개
  export const KR_COLORS: Readonly<Record<KrColorToken, string>>   // 값은 DESIGN.md 「한국 판」 색 역할 그대로(#rrggbb). 이 파일 밖에서 색 값을 글자로 적지 않는다
  export function krCssVariables(): Record<`--${KrColorToken}`, string>   // 신년 레이아웃과 입구 줄의 style 에 넣는다
  export type KrTheme = 'day' | 'night'                 // 밝은 판·어두운 판
  export type KrRoleVar = '--kr-bg' | '--kr-piece-1' | '--kr-piece-2' | '--kr-piece-3' | '--kr-piece-hero' | '--kr-seam-line' | '--kr-text' | '--kr-text-muted'
    | '--kr-surface-head' | '--kr-surface-ddi' | '--kr-surface-book' | '--kr-nav-bg' | '--kr-nav-active'
  export const KR_THEMES: Readonly<Record<KrTheme, Readonly<Record<KrRoleVar, KrColorToken | 'transparent'>>>>   // 두 표의 키가 같다. 값은 토큰 이름이고 색 값이 아니다
  export function krThemeCss(scope: string): string   // `${scope}{밝은 판}` + `@media (prefers-color-scheme: dark){${scope}{어두운 판}}`. 기본은 밝은 판

apps/web/components/newyear/fonts.ts                 (새 파일, 서버)
  export const krSerif: NextFontWithVariable    // Hahmlet, next/font/local, variable '--kr-font-serif', display 'swap'
  export const krSans: NextFontWithVariable     // Gothic A1, next/font/local, variable '--kr-font-sans', display 'swap'
  export const krSeal: NextFontWithVariable     // Noto Serif KR 700 지지 12자 부분집합, next/font/local, variable '--kr-font-seal'
  export const KR_SEAL_TTF_PATH = 'apps/web/assets/fonts/noto-serif-kr-700-branches.ttf'   // OG 가 같은 파일을 읽는다(2.5)
  export const KR_SEAL_GLYPHS = '子丑寅卯辰巳午未申酉戌亥'

apps/web/app/[locale]/newyear/layout.tsx             (새 파일, 서버)
  export default function NewyearLayout({ children }: { children: ReactNode }): JSX.Element
  // <style>{krThemeCss('[data-kr-theme]')}</style> 와 <div className={`${krSerif.variable} ${krSans.variable} ${krSeal.variable}`} style={krCssVariables()} data-kr-theme=""> 로 감싼다
  // 판은 CSS 미디어 질의로만 갈린다. 쿠키·스크립트로 판을 고르지 않는다. 3D 장면을 가져오지 않는다
  // 같은 <style> 에 낙관 한 번 움직임: @media (prefers-reduced-motion: no-preference){[data-seal-stamp]{animation:kr-seal-stamp 400ms 1 both}} 와 @keyframes kr-seal-stamp. lottie-web 을 가져오지 않는다

apps/web/components/newyear/JagaeBand.tsx            (새 파일, 서버·클라이언트 공용)
  props: { className?: string }   // 자개 띠 GFX-02, 높이 12px 인라인 SVG. aria-hidden, data-kr-night-only="". 색은 var(--kr-jagae*) 만

apps/web/components/newyear/JagaeHero.tsx            (새 파일, 서버·클라이언트 공용)
  props: { width: number; height: number; className?: string }   // 5차 나전 주인공 조각(kr-najeon-hero) 인라인 SVG. 머리 판 KitFigure 뒤에 깔린다. aria-hidden, data-kr-night-only=""
  // 자리 크기: 결과 168×146·252×219, 입력·공개 쪽 132×114·196×170. 조각 색·opacity 는 고정 표(무작위 없음)

apps/web/components/newyear/JogakHeroDay.tsx         (새 파일, 서버·클라이언트 공용)
  props: { width: number; height: number; sidePiece: 44 | 64; children: ReactNode; className?: string }   // 5차 조각보 주인공 조각(kr-jogak-hero-day). 가운데 kr-chija 에 children, 양옆 조각 셋씩
  // aria-hidden 은 옆 조각에만. data-kr-day-only="". 그림자·그림 파일 없음
  // 세 부품 모두 <img>·바깥 주소를 쓰지 않아 [data-kit-slot] 목록과 newyearAssetUrlsForTest 에 들지 않는다

apps/web/app/[locale]/page.tsx                       (바뀜)
  // 서비스 이름 아래에 <NewyearEntryBand locale={locale} /> 한 줄. 기존 요소·문구 그대로

apps/web/server/seo/public-pages.ts                  (바뀜)
  export type PublicPageKind = … | 'newyear_ddi'
  // PublicPage.key 에 'newyear_ddi:<slug>' 를 더한다. listPublicPages 순서: 유형 32개 뒤, 약관 앞, DDI_SLUGS 순
  export function publicPageSlugs(kind: 'system' | 'compare' | 'type' | 'newyear_ddi'): readonly string[]   // newyear_ddi 는 DDI_SLUGS

apps/web/server/seo/page-seo.ts                      (바뀜)
  export function newyearDdiPageTitle(slug: DdiSlug, locale: NewyearLocale): string
  export function newyearDdiPageDescription(slug: DdiSlug, locale: NewyearLocale): string
  export function newyearDdiPageHeading(slug: DdiSlug, locale: NewyearLocale): string
  // publicPageTitle·publicPageHeading 이 newyear_ddi 를 이 함수로 낸다. llms.txt 는 유형 뒤에 같은 순서로 담는다

apps/web/lib/analytics/events.ts                     (바뀜)
  AnalyticsEventParamMap += {
    newyear_content_view: { surface: 'result' | 'ddi_page'; lang: 'ko' | 'en' }
    newyear_form_view: { lang: 'ko' | 'en' }
    newyear_result_view: { lang: 'ko' | 'en'; input: 'birth_date' | 'birth_year' }
    ddi_page_view: { lang: 'ko' | 'en' }
    ddi_page_cta_click: { lang: 'ko' | 'en' }
    newyear_share_view: { kind: 'tojeong' | 'ddi'; lang: 'ko' | 'en' }
    newyear_share: { kind: 'tojeong' | 'ddi'; method: 'kakao' | 'web_share' | 'copy'; lang: 'ko' | 'en' }
    newyear_shared_open: { lang: 'ko' | 'en' }
    newyear_cross_view: { kind: 'tojeong' | 'ddi'; lang: 'ko' | 'en' }
    newyear_cross_click: { kind: 'tojeong' | 'ddi'; lang: 'ko' | 'en' }
    tojeong_form_view: Record<string, never>
    tojeong_result_view: { year: 2027; calendar_input: 'solar' | 'lunar' }
    tojeong_month_view: Record<string, never>
    ddi_result_view: { samjae: 'none' | 'deul' | 'nul' | 'nal'; basis_split: 'true' | 'false' }
  }
  // ANALYTICS_EVENT_PARAMS·ANALYTICS_EVENT_PARAM_VALUES 에 같은 키와 허용 값을 더한다. 기존 이벤트는 그대로

apps/web/messages/{ko,en}.json                       (바뀜)
  newyear.*   // UX-01~03 문구. newyear.explain.tojeong·samjae·seollal 은 en 세 설명(ko 판에도 한국어 문장을 둔다)
  // newyear.form.errorOutOfRange: ko 「1940년부터 2027년 사이의 해만 볼 수 있어요.」, en 「Only years from 1940 to 2027 are supported.」
  // newyear.kit.alt.{head,book,ddi,grid}.<KitAsset>: UX-01~03 3절의 그림 대체 글. 두 언어 모두 빈 글이 없다

apps/web/test-support/newyear-screens.ts             (새 파일)
  export function fetchNewyearPageForTest(path: string, opts?: { javascript?: false; cookie?: string | null }): Promise<{ status: number; html: string; headers: Headers }>   // 서버 렌더 응답. path 는 공개 경로('/newyear/ddi/rabbit', '/en/newyear/r/811-goat')
  export function submitNewyearForTest(locale: NewyearLocale, input: NewyearFormInput): Promise<NewyearSubmitResult>   // submitNewyearInput 그대로
  export function newyearServerWritesForTest(run: () => Promise<unknown>): Promise<{ storeWrites: number; logLines: string[] }>   // run 동안 D1·파일 저장소 쓰기 수와 console 출력. 생년월일 미저장 판정용
  export function newyearOgElementForTest(locale: NewyearLocale, token: string): Promise<ReactElement | null>   // opengraph-image 가 ImageResponse 에 넘기는 JSX
  export function fetchNewyearOgImageForTest(locale: NewyearLocale, token: string): Promise<{ status: number; contentType: string; width: number; height: number }>
  export function renderNewyearResultForTest(input: { locale: NewyearLocale; view: NewyearView; kakaoKey?: string | null; shared?: boolean }): { element: ReactElement }   // 클라이언트 시험용
  export function renderNewyearMyResultForTest(input: { locale: NewyearLocale; stored: NewyearFormInput | null; submit?: (locale, input) => Promise<NewyearSubmitResult>; online?: boolean }): { element: ReactElement }   // 상태 넷을 일으킨다
  export interface KitSlot { asset: KitAsset; src: string; width: number; height: number; alt: string; boxWidth: number; boxHeight: number }
  export function newyearKitSlotsForTest(html: string): readonly KitSlot[]   // [data-kit-slot] 안 img 를 문서 순서대로. 머리 판이 첫 칸
  export function newyearAssetUrlsForTest(html: string): readonly string[]   // img src·srcset, link href, script src, source src, 인라인 import 의 자산 주소 전부(.glb 0 판정용)
  export function fetchNewyearAssetForTest(url: string): Promise<{ status: number; contentType: string; bytes: Uint8Array }>   // public/ 정적 자산 규칙(ADR-0051 fetchPublicAssetForTest 와 같은 꼴)
  export function renderNewyearLoadingForTest(input: { locale: NewyearLocale; reducedMotion?: boolean; player?: 'ok' | 'fail' | 'hang'; resolveAfterMs?: number }): { element: ReactElement; playerImports: () => number }   // loading 상태와 LottieWait. 재생기 가져오기를 대역으로 바꾸고 그 수를 센다
  export interface LottieSlot { state: LottieWaitState; width: number; height: number; hasStaticSvg: boolean; ariaHidden: boolean }
  export function newyearLottieSlotsForTest(html: string): readonly LottieSlot[]   // [data-lottie-slot] 목록
  export function newyearMotionBudgetForTest(): Promise<{ playerGzipBytes: number; animationBytes: number; budget: typeof NEWYEAR_MOTION_BUDGET }>   // 설치된 lottie_light.js 의 gzip 크기와 public/newyear/motion/gfx-06.json 크기
  export const NEWYEAR_MOTION_URL_PATTERN: RegExp       // /lottie|\/newyear\/motion\// . newyearAssetUrlsForTest 결과에 대어 첫 응답의 로띠 0건을 본다
  // 그대로 쓰는 앞 에픽 진입점: installGtagProbe(ADR-0024), captureOutgoingShares·KAKAO_TEST_JS_KEY·withKakaoKeyForTest(ADR-0060), listPublicPages·buildSitemap·buildLlmsTxt(ADR-0009)
```

## 2. ADR-0077 7절 CI 체크(원문 요지 그대로)

원본: 같은 파일, git_blob `7dded9209cf37d238bfc841cb893040dc2ee5ce6`

> 새 CI 체크를 두지 않는다. ADR-0003 7절의 두 체크를 그대로 쓴다. 이 에픽의 시험은 `apps/web` 아래 vitest 파일이라 두 job 이 고침 없이 돈다.
>
> - CIC-0001(필수, job `.github/workflows/ci.yml#cic-0001-local-gates`): 로컬 게이트와 같은 다섯 명령이다.
>   - `corepack pnpm install --frozen-lockfile --prefer-offline`
>   - `corepack pnpm test --exclude '**/acceptance/**'`
>   - `corepack pnpm typecheck`
>   - `corepack pnpm --filter @crossfate/web lint`
>   - `corepack pnpm build`
> - CIC-0002(비필수, job `.github/workflows/ci.yml#cic-0002-acceptance`): `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json` 뒤 `actions/upload-artifact@v4` 로 `name: ultra-acceptance-report`, `path: acceptance-report.json`, `if: always()`, `if-no-files-found: warn` 으로 올린다. 인수 시험이 실패해도 리포트가 올라간다.
>
> 시험은 네트워크·카카오·GA4·D1 을 부르지 않는다. 카카오는 `captureOutgoingShares` 대역과 `KAKAO_TEST_JS_KEY`, GA4 는 `installGtagProbe` 로 흉내 낸다. 운영 주소는 시험이 `NEXT_PUBLIC_SITE_URL` 을 시험 값으로 준다(ADR-0009). job env 에 키를 두지 않는다. 시크릿 값은 이 ADR 에 없다.
>
> 시험은 시계를 읽지 않는다. 보려는 해는 상수 2027 이다.

## 3. 계획 세션이 Source 에서 이미 확인한 차이

계획 세션이 2026-12-22 `epic/newyear-screens` 작업 트리를 읽고 확인했다.

- 있음:
  - `apps/web/server/seo/public-pages.ts`(`PublicPageKind`·`listPublicPages`·`findPublicPage`·`publicPageSlugs(kind: "system"|"compare"|"type")`)
  - `page-seo.ts`(`publicPageTitle`·`publicPageHeading`)
  - `alternates.ts`(`alternatesMetadata`)
  - `faq-items.ts`(`faqItemsFor`·`FAQ_DOM_ATTRS`)
  - `json-ld.ts`(`webPageJsonLd`)
  - `llms-txt.ts`(`buildLlmsTxt`)
  - `sitemap-entries.ts`(`buildSitemap`)
  - `site-origin.ts`(`getSiteOrigin`)
  - `apps/web/i18n/public-path.ts`(`publicPath`)
  - `apps/web/lib/analytics/events.ts`(`AnalyticsEventParamMap`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`. 기존 공유 이벤트 하나가 `method: kakao|copy|native` 를 쓴다)
  - `lib/analytics/client.ts`(`trackEvent`·`trackEventThen`)
  - `components/analytics/TrackOnMount.tsx`·`TrackOnFirstView.tsx`
  - `lib/analytics/__tests__/gtag-probe.ts`(`installGtagProbe`)
  - `apps/web/test-support/share-capture.ts`: `captureOutgoingShares(win: Window)`. 인자가 하나뿐이고 `Kakao.Share.sendScrap/sendDefault` 를 대역으로 둔다.
  - `apps/web/test-support/type-art.ts`(`fetchPublicAssetForTest`·`ogImageElementForTest`)
  - `apps/web/lib/design/type-art-server.ts`: `typeArtDataUri(typeKey): Promise<string>`, async
  - `apps/web/lib/artVersion.ts`(`ART_VERSION`)
  - `app/[locale]/page.tsx`·`layout.tsx`·`birth/page.tsx`
  - 형제 에픽 계산 `packages/engines/src/newyear/{tojeong,ddi,birth}.ts`·`calendar/lunar.ts`·`ganji.ts`, 글 `packages/narrate/src/newyear/readings.ts`
  - 시험 선례 `apps/web/test-support/__tests__/adr-0072-exports.test.ts`
- 없음:
  - ADR-0060 의 `useKakaoShare`·`kakaoShareArgs`·`kakaoJsKey`·`KAKAO_JS_KEY`·`KAKAO_TEST_JS_KEY`·`withKakaoKeyForTest`·`KakaoShareStatus` 가 하나도 없다.
    - 지금 카카오 공유는 `components/ShareBar.tsx` 하나다. `window.Kakao` 가 있을 때만 버튼을 그리고 `Kakao.Share.sendScrap({ requestUrl })` 을 부른다.
    - SDK 를 부르는 코드와 JS 키는 없다. 이 task 가 스텁을 새로 두는 경로는 `apps/web/lib/share/kakao.ts`(클라이언트 훅·인자)·`apps/web/server/kakao-key.ts`(서버 키 읽기)·`apps/web/test-support/kakao.ts`(시험 키·도우미)를 기본으로 한다.
  - `apps/web/messages/{ko,en}.json`. 문구는 `apps/web/i18n/<locale>/<이름>.json` 을 부품이 직접 import 하는 꼴이다(`components/home/omikuji-entry.ts`). 키 짝 검사는 `apps/web/lib/__tests__/messageKeys.test.ts` 다.
  - `apps/web/assets/fonts/`, `.tool-versions`.
- 인수 시험 루트: ADR 7절 전제의 `apps/web/test/acceptance` 가 아니라 루트 `test/acceptance/newyear-screens/`·`integration_test/acceptance/newyear-screens/` 다(test-plan 4절).

## 4. 확인표 항목(`impl/TASK-0a.md`)

열한 항목마다 확인한 방법·결과·구현 task 가 따를 실제 값을 적는다.

1. ADR-0072 심볼의 실제 이름·경로: `computeTojeongGua`·`computeDdi`·`tojeongReading`·`ddiYearReading`·`NEWYEAR_DISCLAIMER`·`ALL_GUA_KEYS`·`SUPPORTED_YEAR_RANGE`·`yearGanji`·`samjaeStage`·`DDI_NAMES`·`TojeongError`·`DdiError`·`SamjaeStage`·`SolarDate`.
2. `SOLAR_TERM_TABLE`(ADR-0033)이 1940 입춘부터 값을 갖는지. 아니면 첫 해.
3. `sharp` 가 저장소 의존(직접이나 `next` 선택 의존)으로 설치돼 있는지. 없으면 더한 판.
4. Hahmlet·Gothic A1 woff2 출처(@fontsource 계열 유무)와 Hahmlet ttf 를 OFL 로 얻을 수 있는지. Noto Serif KR 700 부분집합 ttf 를 만들 도구.
5. `typeArtDataUri` 의 읽기 장치와 `kitOgDataUri` 를 동기로 둘 수 있는지.
6. `app/[locale]/layout.tsx` 와 공통 부품(내비게이션·헤더)이 3D 장면(`three`·`@react-three/*`·ADR-0057 장면 모듈)을 가져오는지.
7. 설치한 `lottie-web` 판, 라이선스(`package.json` `license`), `build/player/lottie_light.js` 의 gzip 바이트.
8. `NewyearDdiPage`·`NewyearSharedPage` 기본 내보내기를 jsdom 에서 그릴 수 있는지. 못 그리면 더한 렌더 진입점 이름.
9. 서버 액션을 vitest 에서 부르는 방법과 `newyearServerWritesForTest` 가 세는 저장소 쓰기 지점(D1·파일 저장소 대역).
10. 카카오: Worker 키를 읽는 길(`getCloudflareContext` 류 바인딩이나 `process.env`), SDK 2.7.9 를 부를 길(script 태그·CSP 머리글 유무), 키·시크릿이 지금 없다는 사실.
11. 문구 파일 자리: `i18n/<locale>/` 에 둘 파일 이름 넷과 `messageKeys.test.ts` 가 요구하는 다른 언어 판의 꼴.
