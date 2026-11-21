# TASK-0a 설계 사본

TASK-0a(스텁·공용 값·확인 기록) 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 다른 task 의 설계 사본은 `context/TASK-0d.md`(TC 원문), `context/TASK-1.md`, `context/TASK-2.md` 다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0046-close-i4-findings.md | 52043f3cb9ea4cd13b30257fe9e811d881a3fea5 |
| decisions/uxdr/0038-save-status-single-place.md | b5a57deacb717de4fe8fa130cc5079c9fdf3bab2 |
| epics/omikuji-draw-i5/prd.md | 1e8db97bf6e0489f673b098be944858083898672 |
| epics/omikuji-draw-i5/test-plan.md | 5e17525bd925c8d7eca40ec1208d1153236f1999 |
| epics/omikuji-draw-i5/ux/keys.md | 96e97a7d4a0b9f246a93af9390a11849a8e59aff |

## 1. ADR-0046 6절 공개 API 시그니처(원문)

원본: `decisions/adr/0046-close-i4-findings.md` 6절

```text
apps/web/components/omikuji/ux-key.ts
  export type OmikujiI5Screen = '02'
  export function uxKeyI5(screen: OmikujiI5Screen, element: 'save_status'): string   // 'ux.omikuji_draw_i5.02.save_status'
  export const MOVED_UX_KEYS: readonly { readonly from: string; readonly to: string }[]
    // 옛 문자열 → 새 문자열. 둘: ux.omikuji_draw.01.hold_button → ux.omikuji_draw_i4.01.hold_draw, ux.omikuji_draw_i3.02.save_status → ux.omikuji_draw_i5.02.save_status
    // from 은 소스에 글자째 적지 않고 조각을 이어 만든다(2.1). 시험이 읽는 값이다

apps/web/components/omikuji/OmikujiResultActions.tsx   // 'use client'. 바뀌는 것만
  // 저장 상태 문단: <p data-ux-key={uxKeyI5('02','save_status')} aria-live="polite">. 항상 DOM 에 있고 role 칸 없음. 성공·실패 문구는 OmikujiResultCopy 의 기존 칸(칸 추가 없음)
  // role="alert" 요소를 그리지 않는다

apps/web/components/omikuji/sound.ts   // 'use client' 쪽에서만
  export interface SoundPlayer { prepare(): void; unlock(): void; play(cue: 'shake' | 'open'): void }   // 시그니처 그대로
  // unlock: 2.4 계약. 사용자 동작 안에서만 부른다. 음소거 play → pause·currentTime 0·muted 복구. 소리 없음. 두 요소가 풀린 뒤 호출은 play·pause 0

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'. 바뀌는 것만
  // 「흔들기 시작」 click 핸들러와 「꾹 눌러서 뽑기」 pointerdown 핸들러가 첫 줄(await 앞)에서 soundOn 이면 sound.unlock(). 꺼짐이면 prepare·unlock·play 0

apps/web/server/omikuji/verses.ts
  export const HYUNG_CLOSING_MAX_SAME = 3     // 넘으면 위반
  export const HYUNG_CLOSING_CLEAR_MAX = 0    // 걷혀요는 한 편도 허용하지 않는다. 머지본이 2 면 0 으로 맞춘다(풀 글자 변경 없음)
  export function lastWordOf(reading: string): string   // ADR-0044 6절 그대로
  export function hyungClosingViolations(pool?: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>): string[]   // ADR-0044 6절 그대로. pool 을 받으면 그 풀을 센다

// 시험 진입점(인수 시험이 쓴다)
apps/web/test-support/omikuji.ts   // 바뀌는 것만. 머지본에 있는 것은 그대로
  export function hyungPoolWithClosings(closings: readonly string[]): Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>
    // 소흉·중흉·대흉에 closings 길이만큼 풀이를 나눠 채운다. 풀이 i 의 마지막 문장은 '<편마다 다른 앞 어절들> <closings[i]>.'. 길·보통 단계는 빈 목록. 실제 풀을 바꾸지 않는다
  export function stubAudio(): { created: string[]; plays: string[]; restore(): void }   // ADR-0044 6절 그대로. 음소거 재생은 plays 에 세지 않는다(머지본이 이미 그렇게 하는지 N절 확인 항목 4)
  export function stubGtag(): { calls: { name: string; params: Record<string, unknown> }[]; restore(): void }   // 머지본에 있으면 그것. window.gtag 대역. trackEvent 가 동의 허용 뒤에 부르는 한 길을 센다

// 시험(비인수, 필수 게이트)
apps/web/server/omikuji/__tests__/omikuji-i5.test.ts
  it: 'omikuji moved keys leave no old strings'            // 2.1. MOVED_UX_KEYS 의 from 마다 apps/web 소스와 test/·integration_test/ 시험 파일에서 0건(이 파일·빌드 산출물 제외)
  it: 'omikuji hyung closing check rejects violations'     // 2.2. 음성(실제 풀) 빈 목록, 양성 4편 같은 어절, 경계 3편 빈 목록, 양성 걷혀요 1편
  it: 'omikuji sound unlock is silent and runs once'       // 2.4. 가짜 요소로 (가)(나)(다)
```

## 2. 심볼별 상태와 채울 task

| 심볼 | 파일 | TASK-0a | 채우는 task |
|---|---|---|---|
| `OmikujiI5Screen`·`uxKeyI5` | `ux-key.ts` | 실제로 채운다(순수 함수 한 줄) | 없음 |
| `MOVED_UX_KEYS` | `ux-key.ts` | 스텁: 빈 배열 | TASK-1 |
| `hyungPoolWithClosings` | `test-support/omikuji.ts` | 실제로 채운다(시험 도우미. 인수 TC-002 가 쓴다) | 없음 |
| `HYUNG_CLOSING_CLEAR_MAX` | `verses.ts` | 건드리지 않는다(머지본 2) | TASK-1 이 0 으로 |
| 저장 상태 문단 Key | `OmikujiSaveButton.tsx` | 건드리지 않는다(i3 Key) | TASK-1 |
| `unlock` 한 번 규칙 | `sound.ts` | 건드리지 않는다 | TASK-2 |
| `stubGtag`·`stubAudio` | `test-support/omikuji.ts` | 머지본 확인만(N절 확인 항목). `stubGtag` 가 없으면 만들지 않는다(인수 시험은 ADR-0024 `installGtagProbe` 를 쓴다) | 없음 |

## 3. ADR-0046 N절 「첫 task 확인 항목」(원문)

> 1. `ux.omikuji_draw.01.hold_button`·`ux.omikuji_draw_i3.02.save_status` 문자열이 `apps/web`·`test/`·`integration_test/` 어디에 남아 있는지, `test/acceptance/omikuji-draw-i2/support/constants.ts` 가 옛 Key 상수를 갖는지, `uxKeyI3('02','save_status')` 를 부르는 시험 위치.
> 2. `HYUNG_CLOSING_CLEAR_MAX` 의 머지본 값, 현재 흉 풀의 걷혀요 편수와 끝 어절 분포, `hyungClosingViolations` 가 `pool` 인자를 받고 `validateOmikujiVerses` 에 들어 있는지.
> 3. `OmikujiResultActions` 의 저장 상태 문단이 항상 DOM 에 있는지, `aria-live` 값, `role="alert"` 가 `apps/web` 어디에 남았는지, 인수 시험에서 저장 실패를 일으키는 진입점.
> 4. `createSoundPlayer().unlock()` 의 현재 동작(음소거 재생 여부·두 번째 호출), `OmikujiDrawPanel` 의 「흔들기 시작」·「꾹 눌러서 뽑기」 핸들러가 `unlock` 을 부르는지와 `await` 앞인지, `stubAudio()` 가 음소거 재생을 `plays` 에서 빼는지.
> 5. `omikuji_draw` 가 보내는 매개변수 키 집합(`visit` 포함 여부), `ANALYTICS_EVENT_PARAM_VALUES` 의 키별 허용 값, `stubGtag()` 같은 이벤트 대역의 유무와 동의 허용 상태 만드는 방법.
> 6. main 의 CIC-0002 리포트 단계(`ultra-acceptance-report` 업로드) 유무.

## 4. S4a 가 Source 에서 이미 본 것(워커가 다시 확인해 기록한다)

- (1) `apps/web`·`test/`·`integration_test/` 에 `ux.omikuji_draw.01.hold_button` 이 글자째 있는 곳은 못 찾았다. 첫 증분 시험은 `K.holdButton`(`integration_test/acceptance/omikuji-draw/support/constants.ts:90`)을 `ux.omikuji_draw_i4.01.hold_draw` 로 이미 옮겼다. `test/acceptance/omikuji-draw-i2/` 와 그 `support/` 에는 hold 단추 Key 문자열이 없다. 이 저장소에서 저장 상태 문단 Key 를 읽는 시험: `test/acceptance/omikuji-draw-i3/task3-share.test.tsx:154`(`key("02.save_status")`), `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx:143`·`146`(`o3("02.save_status")`), `integration_test/acceptance/omikuji-draw/support/constants.ts:106`(`saveStatus: ${UX_HEAD}02.save_status`).
- (2) `verses.ts` 의 `HYUNG_CLOSING_CLEAR_MAX` 는 2, `HYUNG_CLOSING_MAX_SAME` 은 3 이다. `hyungClosingViolations(pool = OMIKUJI_VERSES_KO)` 는 이미 `pool` 인자를 받고 `validateOmikujiVerses` 안에서 불린다(149줄). `apps/web/content/omikuji/` 에 「걷혀요」 가 0건이다. 기존 비인수 시험이 상수를 견준다: `apps/web/server/omikuji/__tests__/omikuji-i4.test.ts:29`(`toBe(2)`), `omikuji-i4-verses.test.ts`(58줄 부근, `index <= HYUNG_CLOSING_CLEAR_MAX`).
- (3) `OmikujiSaveButton.tsx` 의 저장 상태 문단은 `uxKeyI3("02","save_status")`, `aria-live="polite"`, 클래스에 `empty:hidden` 이 있다(비면 `display: none`). `role` 칸은 없다. `OmikujiDrawPanel.tsx:265` 의 `role="alert"` 는 뽑기 화면 실패 안내(`fail_message`)라 이 증분 대상이 아니다.
- (4) `sound.ts` `unlock()` 은 `prepare()` 후 두 요소를 음소거로 `play()`·`pause()`·`muted = false` 한다. 풀린 요소를 기억하지 않아 두 번째 호출도 다시 재생한다. `OmikujiDrawPanel.tsx` 는 `unlockIfOn()`(148~151줄)을 `startShaking`(165~168줄, 권한 요청 다음 줄)과 `holdWithSound.onPointerDown`·`onKeyDown` 첫 줄에서 부른다. `stubAudio()` 의 `plays` 는 모든 `play()` 를 세고 `muted` 칸이 없다.
- (6) `.github/workflows/ci.yml` 에 `cic-0002-acceptance` 와 `ultra-acceptance-report` 업로드가 있다. workflow 를 바꾸지 않는다.
