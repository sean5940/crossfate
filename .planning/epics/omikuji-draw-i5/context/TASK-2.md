# TASK-2 설계 사본

TASK-2(소리 `unlock` 한 번 규칙·뽑기 화면 첫 효과음) 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처는 `context/TASK-0a.md` 1절, 이 task 가 `tested-by` 로 가진 자동 TC(004·005·006)의 원문은 `context/TASK-0d.md` 2절이다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0046-close-i4-findings.md | 52043f3cb9ea4cd13b30257fe9e811d881a3fea5 |
| epics/omikuji-draw-i5/test-plan.md | fb0e0cdcb31db46bf51c0788dbd5b4ab89c19925 |

## 1. ADR-0046 2.4 소리(원문)

> 사람이 실기기로 서명하는 항목(AC-004·005)이지만 서명 전에 코드가 지킬 조건을 이 절이 정한다.
>
> - 너비(AC-004): `SoundToggle` 은 두 상태 모두 테두리 1px 과 가로 padding 16px 를 갖고 켜짐일 때만 안쪽 고리(`inset 0 0 0 1px currentColor`)와 `bg-ink-soft` 를 더한다(ADR-0044 2.4). 이 증분이 바꾸지 않는다. 앞 증분의 필수 게이트 시험 `omikuji sound toggle keeps width` 가 그대로 지킨다.
> - 켜는 누름은 소리를 내지 않는다(AC-004): 토글을 켜는 누름은 저장 → `prepare()` → `unlock()` 순서이고 `unlock()` 은 소리를 내지 않는다(아래).
> - 첫 효과음(AC-005): 앞 증분은 켜짐이 저장된 브라우저에서 화면이 열릴 때 소리 파일을 받는다(`prepare()`). 그러나 iOS 사파리는 소리 요소를 사용자 동작 안에서 한 번 재생해 두지 않으면 이후 동작 밖(움직임 센서 이벤트·타이머)에서 부른 `play()` 를 거부한다. 켜짐이 저장돼 있어 토글을 누른 적이 없는 방문은 `unlock()` 을 한 번도 부르지 않으므로 첫 효과음이 거부돼 빠질 수 있다. 그래서 `OmikujiDrawPanel` 이 소리가 켜져 있을 때 다음 두 누름의 첫 줄에서 `sound.unlock()` 을 부른다.
>   - 「흔들기 시작」 누름(`click` 핸들러): `await` 보다 앞이다. 움직임 센서 권한 요청(`DeviceMotionEvent.requestPermission`)을 기다리는 동안 사용자 동작이 끝나므로 순서가 바뀌면 소용이 없다.
>   - 「꾹 눌러서 뽑기」 누름(`pointerdown` 핸들러): 누른 채 게이지를 채우는 동안 타이머가 끝난 뒤에 소리를 내므로 누르는 순간이 사용자 동작이다.
>   - 소리가 꺼져 있으면 두 곳 모두 `unlock`·`prepare`·`play` 를 부르지 않는다(꺼짐에서 요청 0건, ADR-0044 2.4 그대로).
> - `unlock()` 계약: 사용자 동작 안에서 부른다. `prepare()` 가 안 불렸으면 먼저 부른다. 두 소리 요소를 음소거(`muted = true`)로 `play()` 한 뒤 곧바로 `pause()`·`currentTime = 0`·`muted = false` 로 되돌린다. 소리를 내지 않는다. 요소마다 재생이 허락돼 풀리면 그 요소는 다시 풀지 않는다. 거부되면 다음 호출이 다시 시도한다. 두 요소가 모두 풀린 뒤의 호출은 아무것도 하지 않는다(`play`·`pause` 호출 0).
> - 늦게 와도 뽑기는 끝난다(ADR-0044 2.4 그대로): `play(cue)` 는 파일이 다 오기를 기다리지 않고 한 번 부르며 거부(`NotAllowedError`·`AbortError`)를 삼킨다. 화면에 소리 지연·실패 안내 글이 없다. 서명자가 흔들기 동작과 어긋나 보이는지 보는 일(AC-005 후반)은 사람 서명이다.
> - 시험: 필수 게이트 시험 `omikuji sound unlock is silent and runs once` 가 `createSoundPlayer({ create })` 에 가짜 요소를 넘겨 (가) `unlock()` 이 음소거 재생 뒤 되돌릴 뿐 소리 나는 `play()` 가 0번이고 (나) 두 요소가 풀린 뒤 두 번째 `unlock()` 이 `play`·`pause` 를 부르지 않고 (다) 거부된 요소는 다음 호출에서 다시 시도함을 본다. 패널 수준 관측(켜짐 저장 브라우저에서 「흔들기 시작」 을 누르면 첫 소리 나는 `play()` 전에 음소거 재생이 이미 있다)은 인수 시험 TC 가 `stubAudio()` 로 본다.

S4a 주(머지본과의 차이): 머지본 `sound.ts` 의 `unlock()` 은 `prepare()` 를 먼저 부르고 두 요소를 음소거로 재생·`pause()`·`muted = false` 하지만 어느 요소가 풀렸는지 기억하지 않는다. 그래서 두 번째 호출도 다시 재생·`pause` 한다(AC-005 (다) 위반). 이 task 는 요소별 「풀림」 상태를 두고 재생이 허락돼(Promise resolve) 풀린 요소는 다시 건드리지 않게 고치며 거부(reject)는 풀림을 취소해 다음 호출이 다시 시도하게 한다. 같은 틱 안에 `unlock()` 이 연달아 불려도 이중 재생을 하지 않도록 「시도 중」 도 건너뛴다(Promise 가 끝나기 전에 한 번 더 불린 호출은 아무것도 하지 않는다). `currentTime = 0` 복구가 아직 길이를 못 읽은 요소에서 던지면 삼킨다(`play` 의 기존 `try` 와 같다). `OmikujiDrawPanel.tsx` 는 이미 `unlockIfOn()` 을 `startShaking`·`holdWithSound.onPointerDown`·`onKeyDown` 에서 부르지만 `startShaking` 은 권한 요청(`void requestMotionPermission(window).then(...)`) 다음 줄에서 부른다. 같은 동기 처리기 안이라 효과는 같지만 ADR 의 「첫 줄」 규칙에 맞춰 `unlockIfOn()` 을 첫 줄로 옮긴다. 기존 비인수 시험(`apps/web/components/omikuji/__tests__/sound.test.ts`·`draw-panel-sound-slot.test.tsx`)이 `unlock` 호출 수·`play`·`pause` 호출을 단언하므로 같은 PR 에서 새 규칙과 맞게 고치되 의도(꺼짐에서 0, 켜는 누름에서 `prepare` → `unlock` 순서)는 바꾸지 않는다.

## 2. ADR-0046 6절에서 이 task 몫

> ```text
> apps/web/components/omikuji/sound.ts   // 'use client' 쪽에서만
>   export interface SoundPlayer { prepare(): void; unlock(): void; play(cue: 'shake' | 'open'): void }   // 시그니처 그대로
>   // unlock: 2.4 계약. 사용자 동작 안에서만 부른다. 음소거 play → pause·currentTime 0·muted 복구. 소리 없음. 두 요소가 풀린 뒤 호출은 play·pause 0
>
> apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'. 바뀌는 것만
>   // 「흔들기 시작」 click 핸들러와 「꾹 눌러서 뽑기」 pointerdown 핸들러가 첫 줄(await 앞)에서 soundOn 이면 sound.unlock(). 꺼짐이면 prepare·unlock·play 0
>
> apps/web/server/omikuji/__tests__/omikuji-i5-sound.test.ts   // S4a: ADR 은 omikuji-i5.test.ts 한 파일에 적었으나 병렬 task 충돌을 피해 나눴다
>   it: 'omikuji sound unlock is silent and runs once'       // 2.4. 가짜 요소로 (가)(나)(다)
> ```

## 3. TC-011·012(원문, device_manual)

### TC-omikuji-draw-i5-011 실기기 뽑기 화면에서 소리 버튼을 켜기 전후 너비가 같고 켜는 순간 효과음이 나지 않는다
verifies: AC-omikuji-draw-i5-004; oracle: device_manual; web-path: /omikuji

> - 전제: TC-010 과 같은 배포와 iPhone, Android 폰(Chrome 최신 판) 한 대. 기기의 무음 스위치·방해 금지를 끄고 미디어 음량을 중간 이상으로 둔다. 각 기기에서 그 브라우저의 사이트 데이터를 지운 뒤 시작한다. 서명에 기기·OS·브라우저 판과 켜기 전후 버튼 화면 캡처 두 장을 붙인다. 이 서명이 ADR-0046 2.7 배포 전 ② 의 너비·무음 서명 기록을 겸한다.
> - 동작: (1) `/omikuji` 를 열고 소리·진동 버튼이 꺼진 모양인지 본다. 버튼 캡처를 찍는다. (2) 버튼을 눌러 켜고 누르는 순간 귀를 기울인다. 켜진 모양의 버튼 캡처를 찍는다. (3) 두 캡처를 같은 배율로 나란히 놓고 버튼 가로 길이를 견준다. (4) 한 줄에 들어가는지, 줄이 바뀌거나 옆 요소가 밀리는지 본다.
> - 관측 결과: (1) 버튼이 꺼진 모양이다. (2) 켜는 순간 효과음이 들리지 않는다. (3) 두 캡처에서 버튼 가로 길이가 같다(서명자가 같다고 적고 같지 않으면 대략 몇 픽셀 차이인지 적는다). (4) 켜기 전후 모두 한 줄에 들어가고 옆 요소가 밀리지 않는다. 기기 이름·브라우저 이름·pass 나 fail 이 서명에 있다.

### TC-omikuji-draw-i5-012 실기기에서 켜짐이 저장된 브라우저로 처음 뽑을 때 첫 효과음이 한 번 들리고 흔들기 동작과 어긋나 보이지 않는다
verifies: AC-omikuji-draw-i5-005; oracle: device_manual; web-path: /omikuji

> - 전제: TC-011 과 같은 배포와 기기. 먼저 TC-011 의 (2) 로 소리를 켠 뒤 뽑기 화면을 닫고(탭을 닫거나 브라우저를 종료해) 켜짐이 저장되도록 한다. 다시 `/omikuji` 를 연 뒤 소리 버튼을 누르지 않고 진행한다. 서명에 기기·OS·브라우저 판을 적는다. 이 서명이 ADR-0046 2.7 배포 전 ② 의 첫 효과음 서명 기록을 겸한다.
> - 동작: (1) 화면이 열린 모양에서 소리·진동 버튼이 켜진 모양으로 남아 있는지 본다. (2) 소리 버튼을 누르지 않고 「흔들기 시작」 을 누르고(iPhone 은 움직임 센서 권한 질문에 허용한다) 기기를 흔들어 한 번 뽑는다. (3) 다음에 「꾹 눌러서 뽑기」 로 한 번 더 뽑는다. (4) 서명자가 첫 효과음이 흔들기 동작보다 늦거나 어긋나 보이는지 한 줄로 적는다.
> - 관측 결과: (1) 켜진 모양 그대로다. (2) 게이지가 차는 동안 마른 산가지 소리가 빠지지 않고 들리고 결과가 열릴 때 종이 펴는 소리가 한 번 들린다. 첫 뽑기에서 소리가 빠지지 않는다. (3) 같은 소리가 같은 시점에 들린다. (4) 서명에 「흔들기와 어긋나 보인다/보이지 않는다」 와 한 줄 근거가 있다. 화면에 소리 지연·실패 안내 글이 없다. 기기 이름·브라우저 이름·pass 나 fail 이 서명에 있다.
