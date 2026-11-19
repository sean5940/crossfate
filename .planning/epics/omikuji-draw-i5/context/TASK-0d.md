# TASK-0d 설계 사본

TASK-0d(QA)가 자동 TC 아홉(001~009)을 인수 테스트로 쓸 때 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 6절 시그니처는 `context/TASK-0a.md` 1절이다. device_manual TC(010~012)는 코드로 쓰지 않는다(`context/TASK-1.md`·`context/TASK-2.md`).

| 원본(Product) | git_blob |
|---|---|
| epics/omikuji-draw-i5/test-plan.md | fb0e0cdcb31db46bf51c0788dbd5b4ab89c19925 |
| decisions/adr/0046-close-i4-findings.md | 52043f3cb9ea4cd13b30257fe9e811d881a3fea5 |
| epics/omikuji-draw-i5/analytics-spec.md | b18a00073572dd731ff3bd7ca4f43ae647084cdc |

## 1. 테스트 계획 머리말·1절 공통 규칙(원문)

원본: `epics/omikuji-draw-i5/test-plan.md` 머리말과 1절

> 코드 앵커: TC-ID 를 테스트 이름 문자열 앞머리에 둔다. 예: `it('TC-omikuji-draw-i5-002 흉 끝맺음 검사는 위반 풀을 잡는다', ...)`. 테스트 태그에는 두지 않는다.
> oracle 이 device_manual 인 TC 는 테스트 이름 대신 사람이 남기는 서명(SGN)이 앵커다. 이 계획의 device_manual TC 는 실기기 눈·귀·손으로만 볼 수 있는 셋(TC-010·011·012)이고 …
> 지금 동작이 그대로인지 보는 새 TC 에만 링크 줄 끝에 `; baseline: green` 을 붙인다(TC-004·006·007·008·009).

> | oracle | 이 계획에서의 뜻 | 쓰는 심볼 |
> |---|---|---|
> | integration | Node 환경 시험 프로세스 안에서 순수 함수·파일·소스 텍스트를 부르거나 읽고 반환값·텍스트를 본다. 데이터베이스와 시계가 필요 없다 | `hyungClosingViolations`·`lastWordOf`·`OMIKUJI_VERSES_KO`·`HYUNG_CLOSING_MAX_SAME`·`HYUNG_CLOSING_CLEAR_MAX`(verses.ts), `hyungPoolWithClosings`(test-support), `MOVED_UX_KEYS`·`uxKeyI4`·`uxKeyI5`(ux-key.ts), `node:fs` |
> | widget | jsdom 에서 `@testing-library/react` 로 화면 컴포넌트나 페이지 진입점이 낸 요소를 렌더하고 `fireEvent` 로 누르고 `fetch`·`IntersectionObserver`·오디오·`localStorage`·캔버스·클립보드 대역의 기록과 GA4 기록을 본다 | `OmikujiDrawPanel`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`HOLD_ADVANCE_MS`, `OmikujiResult`·`OmikujiResultActions`·`buildShareImageSpec`·`renderShareImage`, `renderOmikujiSharedPage`, `createOmikujiTestWorld`·`seedOmikujiDraw`·`omikujiPageDeps`, ADR-0024 `installGtagProbe`·`resetAnalyticsForTest`·`ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES`, epic-20261102 계획의 `renderWithConsent`·`checkoutFlowScreenElement` |

> 공통 규칙: 앞 증분 계획(epics/omikuji-draw-i4/test-plan.md, epics/omikuji-draw-i3/test-plan.md) 1절의 같은 이름 항목(「시험 세계」·「페이지 deps」·「결과 화면 렌더」·「기본 export 진입점」·「가짜 서버」·「이동」·「누르고 있기」·「GA4 대역」·「화면에 들어옴」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「개인정보 대조」·「공유 주소 꼴」·「시각과 날짜」와 `server-only`·운영 주소·토큰·요청 키 상수)은 이 계획이 그대로 가져온다. 아래는 이 에픽이 더하거나 바꾸는 것만 적는다.
>
> - Key 표기: 이 에픽이 새로 올린 Key 는 `ux.omikuji_draw_i5.02.save_status` 하나다(keys.md). 이 문서는 앞 증분 Key 를 `i4.<NN>.<element>`(= `ux.omikuji_draw_i4.<NN>.<element>`, 예: `i4.01.sound_toggle`·`i4.01.hold_draw`·`i4.02.save_image`), 앞 레지스트리에 있는 결과 화면의 본편 길 등은 `o3.<NN>.<element>`(= `ux.omikuji_draw_i3.<NN>.<element>`, 예: `o3.02.saju_cta`), 첫 증분 뽑기 화면 요소는 `old01.<element>`(= `ux.omikuji_draw.01.<element>`, 예: `old01.shake_start`)로 적는다. 테스트는 레지스트리 Key 를 테스트 안 상수로 두고 `[data-ux-key="..."]` 로 찾는다.
> - 옛 Key 문자열: 테스트 파일이 옛 Key 를 코드에 글자째 적으면 소스 훑기 시험(ADR-0046 2.1)에 스스로 걸리므로 옛 Key 는 조각 이어 붙이기로 만든다(`['ux.omikuji_draw', '01', 'hold_button'].join('.')`, `['ux.omikuji_draw_i3', '02', 'save_status'].join('.')`).
> - 머리 단언: 각 TC 가 쓰는 상수와 도우미 성질은 그 TC 안에서 먼저 확인한다. 여러 TC 가 함께 쓰는 공통 머리에서 다른 task 가 채울 값(새 Key, 새 시험 도우미)을 견주지 않는다(TC 하나가 구현 task 하나로 green 이 되게 한다, plan-qa-07).
> - 흉 끝맺음 판정(테스트 안 독립 함수, 구현의 `lastWordOf` 와 따로 짠다): `endWordOf(reading)` 은 풀이를 `trim` 하고 `/(?<=[.!?…])\s+/` 로 문장을 나눠 비지 않은 마지막 문장을 잡은 뒤 끝의 `[.!?…"'“”‘’」』)\s]+` 를 떼고 공백으로 나눈 마지막 토큰이다. `HYUNG = ['sohyung', 'junghyung', 'daehyung']`. 「풀」 은 `retired` 가 아닌 글만 센다.
> - 소리 대역(이 계획 전용, 소리 TC 004·005 가 쓴다): `HTMLMediaElement.prototype.play` 를 바꿔 `playLog.push({ src: pathOf(this.src), muted: this.muted, volume: this.volume, seq: ++seq })` 하고 Promise 를 낸다. `pause` 는 빈 함수다. 「들리는 재생」 은 `muted` 가 거짓이고 `volume > 0` 인 기록, 「소리 없는 재생」 은 `muted` 가 참인 기록이다. 소리 파일 요청은 전역 `Audio` 를 `class extends OriginalAudio { constructor(src) { super(src); created.push(pathOf(src)) } }` 로 바꿔 모은다(`stubAudio()` 는 `Audio` 를 통째로 바꿔 `play` 대역과 함께 못 쓰므로 이 TC 들은 쓰지 않는다). 끝에서 둘 다 원래대로 되돌린다.
> - iOS 규칙 대역(TC-005 전용): 위 `play` 대역에 규칙 하나를 더한다. 요소(`src` 단위)가 소리 없는 재생을 한 번도 하지 않았는데 들리는 재생을 부르면 `DOMException('', 'NotAllowedError')` 로 reject 하고 기록에 `rejected: true` 를 단다. 소리 없는 재생을 한 요소는 이후 들리는 재생이 풀린다. 이 규칙은 iOS 사파리의 「사용자 동작 안에서 한 번 재생해 둔 요소만 이후 동작 밖 재생을 허락한다」 를 흉내낸 것이다(ADR-0046 2.4, 외부 문서로 확인하지 못했다. 실기기 TC-012 가 확인한다).
> - 움직임 센서 권한 대역(TC-005 전용): `window.DeviceMotionEvent` 를 `Object.assign(function () {}, { requestPermission })` 로 두고 `requestPermission` 은 호출을 세고 밖에서 풀 수 있는 Promise 를 낸다(iOS 의 권한 대기). 흔들기 표본은 앞 증분 계획의 「센서 문맥」 꼴로 권한이 풀린 뒤 보낸다.
> - 시각과 날짜(테스트 안 독립 상수): `T0 = '2026-12-01T03:00:00.000Z'`(KST 2026-12-01 12:00), `DAY0 = '2026-12-01'`, `T1 = '2026-12-02T03:00:00.000Z'`(KST 12-02 12:00), `DAY1 = '2026-12-02'`.

## 2. TC 원문(자동 아홉)

원본: `epics/omikuji-draw-i5/test-plan.md` 2절. 앞 증분 계획의 「가짜 서버」·「GA4 대역」 같은 도우미 꼴은 `test/acceptance/omikuji-draw-i4/support/`·`omikuji-draw-i3/support/` 에 있는 것을 옮겨 쓴다.

### TC-omikuji-draw-i5-001 시험과 헬퍼 어디에도 앞 증분 UX Key 가 남아 있지 않고 현재 Key 로 꾹 눌러서 뽑기 단추를 찾으며 옮긴 Key 목록에 그 쌍이 있다
verifies: AC-omikuji-draw-i5-001; oracle: integration

> - 전제: Key 문자열 두 값을 테스트 안 독립 상수로 둔다. 옛 값 `OLD_HOLD = ['ux.omikuji_draw', '01', 'hold_button'].join('.')`, 현재 값 `NEW_HOLD = 'ux.omikuji_draw_i4.01.hold_draw'`. `uxKeyI4('01', 'hold_draw')` 가 `NEW_HOLD` 와 같은지 먼저 본다. 파일 읽기는 `node:fs` 이고 테스트 파일에서 저장소 루트까지 올라가 정한 `REPO_ROOT` 아래만 읽는다. 훑는 범위는 `REPO_ROOT/test/` 와 `REPO_ROOT/integration_test/`(없으면 건너뛴다) 아래 `.ts`·`.tsx`·`.mts` 정규 파일이고 `node_modules`·`.next`·`.open-next`·`dist`·`coverage` 디렉터리와 이 TC 를 담은 파일 자신은 뺀다. 이 TC 가 읽는 대상 파일 `ACC_I2 = test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 와 헬퍼 디렉터리 `test/acceptance/omikuji-draw-i2/support/` 가 있는지 먼저 본다(없으면 테스트를 어긋난 전제로 실패시킨다).
> - 동작: (1) 훑는 범위의 모든 파일 텍스트에서 `OLD_HOLD` 가 든 파일 목록을 모은다. (2) `ACC_I2` 와 `support/` 아래 파일 텍스트를 합쳐 `NEW_HOLD` 가 든 횟수를 센다. (3) `ux-key.ts`(`apps/web/components/omikuji/ux-key.ts`)가 내는 `MOVED_UX_KEYS` 를 읽는다.
> - 관측 결과: (1) 목록이 비었다(헬퍼 `support/constants.ts` 를 포함해 시험·헬퍼 어디에도 `OLD_HOLD` 가 없다). (2) 합친 텍스트에 `NEW_HOLD` 가 1번 이상 나온다(앞 증분 공유 페이지 시험이 현재 Key 로 단추를 찾는다). (3) `MOVED_UX_KEYS` 가 배열이고 그 안에 `from === OLD_HOLD` 이고 `to === NEW_HOLD` 인 항목이 정확히 1개다. 이 단언은 `uxKeyI5`·`save_status` 쌍을 보지 않는다(그 쌍은 TC-003 의 이름 바꾸기 task 몫이라 이 TC 의 green 에 섞지 않는다). 앞 증분 공유 페이지 인수 시험 24건이 모두 통과하는지는 같은 CIC-0002 job 이 그 파일을 돌린 결과(`acceptance-report.json` 에서 그 파일의 failed 0)로 본다(N절).

S4a 주(TC-001 (2)): S4a 가 본 Source 에서 `test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts` 와 `support/` 에는 hold 단추 Key 문자열이 없다(공유 페이지 시험은 `ux.omikuji_draw_i4.03.reading_summary` 등만 읽는다). 그러면 (2) 는 이 디렉터리를 고치지 않고는 설 수 없다. 이 task 는 (2) 의 대상 범위를 `test/acceptance/omikuji-draw-i2/` 로 두지 말고 `test/acceptance` 와 `integration_test/acceptance` 아래 hold 단추를 찾는 시험·헬퍼 전체(`integration_test/acceptance/omikuji-draw/support/constants.ts:90` 의 `holdButton` 등)로 넓혀 `NEW_HOLD` 가 1번 이상 나오는지 본다. 넓혔으면 `impl/TASK-0d.md` 와 PR 본문에 사유를 적는다(테스트 계획 N절 「상류 확인 요청」 에 올라간다).

### TC-omikuji-draw-i5-002 흉 끝맺음 검사는 끝 어절이 같은 풀이 4편 이상이거나 걷혀요로 끝나는 풀이가 든 풀에서 위반을 내고 현재 흉 풀은 위반이 없으며 실제 풀을 바꾸지 않는다
verifies: AC-omikuji-draw-i5-002; oracle: integration

> - 전제: 순수 함수 시험이라 데이터베이스·시계가 필요 없다. `HYUNG_CLOSING_MAX_SAME` 가 3 이고 `HYUNG_CLOSING_CLEAR_MAX` 가 0 인지 먼저 본다. 테스트 안 독립 함수 `endWordOf`(1절)가 `endWordOf('오늘은 쉬어 가요. 구름은 내일이면 걷혀요.')` 에서 `걷혀요`, `endWordOf('이미 충분히 잘하고 있어요!')` 에서 `있어요` 를 내는지 먼저 본다. 변경 전 풀 지문 `SNAPSHOT = JSON.stringify(OMIKUJI_VERSES_KO)` 를 적는다. 닫는 말 목록 `DISTINCT` 는 서로 다른 어절 열두 개(예: `있어요`·`좋아요`·`괜찮아요`·`쉬어요`·`맞아요`·`돌아와요`·`남아요`·`풀려요`·`깊어요`·`가벼워요`·`따뜻해요`·`고요해요`)이고 `와요`·`걷혀요` 는 이 목록에 없다. 이 TC 의 모든 시험 풀 `P` 에 대해 `endWordOf` 로 센 끝 어절 분포를 먼저 계산해 아래 기대가 실제 시험 풀의 모양과 같음을 확인한다(거짓 통과를 막으려는 것이다).
> - 동작: 풀은 `hyungPoolWithClosings(closings)`(test-support, 6절)로 만든다. (1) 음성 대조: 현재 운영 풀(`OMIKUJI_VERSES_KO` 의 실제 풀)을 `hyungClosingViolations(OMIKUJI_VERSES_KO)` 로 넘기고 인자 없이도 한 번 부른다. (2) 양성(같은 어절): `closings = ['와요', '와요', '와요', '와요', ...DISTINCT.slice(0, 5)]`(총 9편). (3) 경계: `closings = ['와요', '와요', '와요', ...DISTINCT.slice(0, 6)]`(총 9편). (4) 양성(걷혀요): `closings = ['걷혀요', ...DISTINCT.slice(0, 8)]`(총 9편, 같은 어절 중복 없음). (5) 변경 없음: 모든 호출 뒤 `JSON.stringify(OMIKUJI_VERSES_KO)` 를 적는다.
> - 관측 결과: (1) 두 호출 모두 빈 배열이다. (2) 풀 `P` 의 `endWordOf` 분포에서 `와요` 가 정확히 4편이고 `hyungClosingViolations(P)` 가 빈 배열이 아니다. (3) 분포에서 `와요` 가 정확히 3편이고 어느 어절도 3편을 넘지 않으며 결과가 빈 배열이다. (4) 분포에서 `걷혀요` 가 정확히 1편이고 같은 끝 어절이 2편 이상인 것이 없으며 결과가 빈 배열이 아니다(위반이 같은 어절 수가 아니라 걷혀요 때문이다). (5) `JSON.stringify(OMIKUJI_VERSES_KO)` 가 `SNAPSHOT` 과 글자까지 같다(실제 흉 풀이 글을 바꾸지 않는다). 현재 풀의 끝 어절 분포에서 최다가 3편 이하이고 `걷혀요` 가 0편이다.

### TC-omikuji-draw-i5-003 이미지 저장이 실패하면 안내가 저장 상태 문단 한 자리에만 나오고 role=alert 요소가 없으며 그 문단은 평소에도 DOM 에 있고 실패 때 omikuji_share 가 나가지 않는다
verifies: AC-omikuji-draw-i5-006; oracle: widget; observes: EVT-omikuji-draw-i5-03

> - 전제: 1절 「시험 세계」(memory)·「결과 화면 렌더」·「캔버스·내려받기 대역」·「GA4 대역」(granted). 이 TC 가 쓰는 문구는 테스트 안 독립 상수다(UX-omikuji-draw-i5-02 3절): `SAVE_FAIL = '이미지를 만들지 못했어요. 한 번 더 눌러 주세요.'`, `SAVE_DONE = '이미지를 저장했어요'`, `SAVE_BUTTON = '이미지로 저장'`, `SAVE_BUSY = '이미지를 만드는 중이에요'`. Key: `ST = 'ux.omikuji_draw_i5.02.save_status'`, 저장 버튼 `i4.02.save_image`, 옛 `OLD_ST = ['ux.omikuji_draw_i3', '02', 'save_status'].join('.')`. 기록 `rec = seed(TOKEN_A, DAY0, drawIndex 1, 'junghyung')` 로 결과 화면을 렌더한다. 캔버스 대역은 앞 증분 TC-004 와 같은 진입점(`toBlob` 이 `null` 을 내면 저장 실패)을 쓴다. 새 주입 지점을 더하지 않는다.
> - 동작: (1) 렌더 직후(누르기 전). (2) `toBlob` 을 붙잡아 두고 `i4.02.save_image` 를 누른 직후(만드는 중). (3) `toBlob` 이 `null` 을 내게 풀어 실패시킨다. (4) 같은 화면에서 이번에는 정상 `Blob` 을 내게 바꾸고 `i4.02.save_image` 를 다시 눌러 마친다. (5) 실패 경로를 새 화면에서 한 번 더 한다. 각 단계마다 `document` 전체를 읽는다.
> - 관측 결과: (1) `[data-ux-key="ST"]` 요소가 정확히 1개이고 `p` 이며 `norm(textContent)` 가 빈 글이다. 이미 DOM 에 있다(요소 자체에 `hidden` 속성이 없고 `style.display` 가 `none` 이 아니다). `aria-live` 가 `polite` 이고 `role` 속성이 없다. `OLD_ST` Key 요소가 0개다. (2) 문단이 비어 있고 저장 버튼 글이 `SAVE_BUSY` 이며 눌리지 않는다. (3) 문단 글이 `SAVE_FAIL` 이고 `aria-live` 가 그대로 `polite` 이며 저장 버튼 글이 `SAVE_BUTTON` 으로 돌아와 다시 눌린다. 실패 문구가 화면 전체 글에서 정확히 1번 나온다(별도 띠에 같은 말이 없다). `omikuji_share` 가 0건이다. (4) 눌린 직후 문단이 비고 마친 뒤 글이 `SAVE_DONE` 이다. `omikuji_share` 가 정확히 1건 `{ grade: 'junghyung', method: 'image' }` 다. (5) (1)~(3) 의 모든 단계에서 `document.querySelectorAll('[role="alert"]').length` 가 0 이다. 토스트·`dialog`·`role="alertdialog"` 요소가 0개다. 저장 실패 이후 GA4 요청이 늘지 않는다.

### TC-omikuji-draw-i5-004 소리를 켜는 누름은 소리를 내지 않고 두 소리 파일을 한 번씩 받으며 켜기 전후 버튼의 너비를 정하는 클래스가 같다
verifies: AC-omikuji-draw-i5-004; oracle: widget; baseline: green

> - 전제: 1절 「소리 대역」(`playLog`·`created`)을 패널을 그리기 전에 놓고 `localStorage` 를 비운 새 세계·새 단지에서 시작한다. `SOUND_PREF_KEY` 가 `'omikuji:sound'`, `OMIKUJI_SOUND_SRC` 가 `{ shake: '/omikuji/sound/shake.wav', open: '/omikuji/sound/open.wav' }` 인지 먼저 본다. 이 증분이 바꾸지 않는 동작(앞 증분 TC-007 · 필수 게이트 `omikuji sound toggle keeps width`)이라 쓰자마자 green 이다. Key `i4.01.sound_toggle`.
> - 동작: `remaining={3}` 패널(`OmikujiDrawPanel`)을 렌더하고 마운트 효과를 비운다. (1) 꺼짐 상태에서 토글 요소와 `className` 을 적는다. (2) `fireEvent.click` 으로 켠다. 켠 직후 `playLog`·`created`·`localStorage`·토글 요소와 `className` 을 적는다. (3) 다시 눌러 끈 뒤 같은 것을 적는다.
> - 관측 결과: (1) 토글이 `button` 1개이고 `aria-pressed="false"` 이며 `created` 의 소리 파일 요청이 0건이고 `playLog` 가 0건이다. (2) `aria-pressed="true"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `'on'` 이며 `created` 에 `OMIKUJI_SOUND_SRC.shake`·`.open` 이 각 정확히 1번이다. 켜는 누름 안에서 「들리는 재생」(`muted` 거짓, `volume > 0`) 기록이 0건이다(소리 없는 재생은 있어도 된다). 켜기 전후의 너비 클래스 집합(`className` 에서 `/^(border(-\d+)?|px-\d+|py-\d+|min-w-.+|w-.+|gap-\d+|text-(xs|sm|base|lg|xl|\d+xl)|font-.+|tracking-.+)$/` 에 맞는 것)이 같고 두 상태 어디에도 `border-2` 가 없으며 `px-4` 가 둘 다 있다. 색·고리·배경 클래스(`bg-*`·`ring-*`·`shadow-*`·`text-` 색)는 달라도 된다. (3) `aria-pressed="false"` 이고 `localStorage.getItem(SOUND_PREF_KEY)` 가 `null` 이며 너비 클래스 집합이 (1) 과 같다. `created` 의 소리 파일 요청은 두 파일 각 1번 그대로다(다시 받지 않는다). 옛 Key `ux.omikuji_draw_i3.01.sound_toggle` 이 0개다. 실제 레이아웃 너비(`getBoundingClientRect`)는 jsdom 이 재지 못해 TC-011 서명과 S5 측정이 본다(N절).

### TC-omikuji-draw-i5-005 소리가 켜져 있으면 흔들기 시작과 꾹 눌러서 뽑기를 누르는 순간 안에서 소리를 풀어 두어 첫 효과음이 거부되지 않고 두 번째 누름은 아무것도 하지 않으며 꺼져 있으면 아무것도 하지 않는다
verifies: AC-omikuji-draw-i5-005; oracle: widget

> - 전제: 1절 「소리 대역」·「iOS 규칙 대역」·「움직임 센서 권한 대역」·「가짜 서버」·「누르고 있기」. 켜짐이 저장된 방문을 만든다: 매 경우 `localStorage.setItem(SOUND_PREF_KEY, 'on')` 을 두고 새 세계·새 단지에서 패널(`remaining={3}`)을 렌더한 뒤 마운트 효과를 비우고 `playLog`·`created` 를 비운다(토글을 누르지 않는다). 흔들기 시작 단추는 `old01.shake_start`, 꾹 눌러서 뽑기는 `i4.01.hold_draw`. `HOLD_ADVANCE_MS` 를 먼저 본다.
> - 동작: (가) 켜짐 저장 + iOS 권한 대역. `old01.shake_start` 를 `fireEvent.click` 하고 그 호출이 돌아온 직후(권한 Promise 를 풀기 전) `playLog`·`requestPermission` 호출 수를 적는다. 이어 권한을 풀고 흔들기 표본을 보내 게이지를 채우고 응답을 풀어 `replaceSpy` 가 불리기까지 `playLog` 를 적는다. (나) 켜짐 저장(권한 대역 없음). 새 렌더에서 `i4.01.hold_draw` 에 `fireEvent.pointerDown` 하고 직후(타이머를 앞당기기 전) `playLog` 를 적은 뒤 `HOLD_ADVANCE_MS` 만큼 앞당겨 `pointerUp` 하고 응답을 풀어 `replaceSpy` 까지 `playLog` 를 적는다. (다) 두 번째 누름: (나) 와 같은 렌더에서 누름을 중간에 놓는 식(`HOLD_ADVANCE_MS` 의 절반만 앞당기고 `pointerUp`)으로 취소한 뒤 `playLog` 길이를 적고 다시 `pointerDown` 해 직후 길이를 적는다. (라) 꺼짐: `localStorage` 가 빈 새 렌더에서 (가) 의 권한 대역으로 `old01.shake_start` 를 누르고 새 렌더에서 `i4.01.hold_draw` 에 `pointerDown`·앞당김·`pointerUp` 한다. (마) 소리 없는 재생이 거부되는 요소(대역이 처음부터 모든 재생을 reject)로 (나) 를 되풀이한다.
> - 관측 결과: (가) 누름이 돌아온 직후 `requestPermission` 이 1번 불렸고 권한이 아직 안 풀렸는데 `playLog` 에 `OMIKUJI_SOUND_SRC.shake`·`.open` 각각의 소리 없는 재생이 1번 이상이며 들리는 재생이 0건이다(`await` 앞에서 풀었다). 권한을 풀고 흔들기로 게이지가 차면 들리는 재생에서 `shake` 가 1번 이상 있고 `rejected` 가 아니며 그 `seq` 가 두 소리 없는 재생의 `seq` 보다 크다. 응답을 푼 뒤 `replaceSpy` 가 불리기 전에 `open` 의 들리는 재생이 1번 이상이고 `rejected` 가 아니다. `rejected` 기록이 하나도 없다. (나) `pointerDown` 직후 `playLog` 에 두 파일의 소리 없는 재생이 각 1번 이상이고 들리는 재생이 0건이다. 이어 `shake` 의 들리는 재생이 `rejected` 없이 있고 `open` 의 들리는 재생이 `replaceSpy` 전에 있다. (다) 취소한 뒤 다시 `pointerDown` 한 직후 `playLog` 길이가 취소 직후와 같다(두 요소가 풀린 뒤 소리 없는 재생·`pause` 를 다시 부르지 않는다). (라) 두 누름 뒤 `playLog` 가 0건이고 `created` 의 소리 파일 요청이 0건이며 가짜 서버 `requests` 에 `/omikuji/sound/` 가 0건이고 `requestPermission` 은 그대로 불린다(꺼짐에서도 센서 권한 요청은 있다). 뽑기 요청은 각 1건이고 `replaceSpy` 가 불린다. (마) 소리 없는 재생이 거부돼도 뽑기 요청이 1건이고 `replaceSpy` 가 1번 불리며 모은 `console.error`·처리하지 않은 거부가 0개이고 화면 전체에 소리 실패를 알리는 `role="alert"` 가 0개다.

S4a 주(TC-005): 머지본 `sound.ts` 는 풀린 요소를 기억하지 않아 (다) 에서 두 번째 `pointerDown` 이 소리 없는 재생을 다시 한다. 그래서 (다) 가 assertion 으로 red 다. (가)(나) 는 머지본이 이미 누름 처리 안에서 `unlock` 을 부르므로 통과할 수 있다. 같은 첫 단언에서 모든 단계가 멈추지 않게 (가)~(마) 를 따로 `it` 으로 나눈다.

### TC-omikuji-draw-i5-006 뽑기를 확정해 결과가 처음 그려질 때 omikuji_draw 가 정해진 키·값으로 한 번 나가고 첫 뽑기는 first 이며 다음 날 다시 뽑으면 return 이고 새로고침·지난 날짜·동의 전에는 나가지 않는다
verifies: AC-omikuji-draw-i5-007; oracle: widget; observes: EVT-omikuji-draw-i5-01; baseline: green

> - 전제: 1절 「GA4 대역」(granted)·「시험 세계」(memory)·「가짜 서버」(`createSeededRandom(5)`)·「이동」·「누르고 있기」·「결과 화면 렌더」. `ANALYTICS_EVENT_PARAMS.omikuji_draw` 가 `['grade', 'draw_index', 'input', 'visit']`(앞 증분 규격, N절 (1))이고 `ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw.visit` 이 `{'first','return','repeat'}`, `.input` 이 `{'shake','alt'}` 인지 먼저 본다. 이 증분이 바꾸지 않는 동작이라 쓰자마자 green 이다. 단계 일곱 값 `GRADES = ['daeun','jungun','soun','botong','sohyung','junghyung','daehyung']`.
> - 동작: (가) 시계 `T0`. 패널을 렌더하고 흔들기(`old01.shake_start`, 센서 `available-android`)로 한 번 뽑아 결과 화면을 렌더한다(G1 = 저장소 행의 단계). 결과 화면을 새로고침한다. (나) 같은 세계에서 패널을 지우고 새 패널을 렌더해 `i4.01.hold_draw` 로 한 번 더 뽑아 결과를 렌더한다(G2, 같은 날 두 번째). (다) 시계를 `T1` 로 옮기고 새 패널로 한 번 더 뽑는다(G3, 첫 날 다음 날의 첫 뽑기). (라) 새 세계·granted 에서 `rec = seed(TOKEN_A, DAY0, 1, 'junghyung')` 를 `T0` 로 시드한 뒤 시계를 `T1` 로 옮기고 `sessionStorage` 를 비운 채 결과 화면(지난 날짜)을 렌더한다. (마) 거부 문맥(`renderWithConsent` 의 `initialConsent: 'denied'`)에서 (가) 를 되풀이한다.
> - 관측 결과: (가) 패널 단계에서는 `omikuji_draw` 가 0건이다. 결과 첫 렌더 뒤 정확히 1건이고 사용자 정의 매개변수에 `grade`·`draw_index`·`input` 세 키가 모두 있고 키 집합이 `{grade, draw_index, input, visit}` 안이다. `grade` 가 `GRADES` 안이고 G1 과 같으며 `draw_index` 가 `'1'`, `input` 이 `'shake'`, `visit` 이 `'first'` 다. 새로고침 뒤 더 늘지 않는다. (나) 1건 더 늘어 누적 2건이고 `{ grade: G2, draw_index: '2', input: 'alt', visit: 'repeat' }` 다. (다) 1건 더 늘고 `{ grade: G3, draw_index: '1', visit: 'return' }` 이고 `input`·`grade` 가 허용 값 안이다. 세 건 모두 매개변수 값이 `TOKEN_A`·단지 토큰·행의 `drawId`·시조 세 줄·`reading` 어느 것과도 같지 않고 담지도 않는다. (라) 렌더 전체에서 `omikuji_draw` 가 0건이다. (마) GA4 요청 합이 0 이고 `window.dataLayer` 에 `omikuji_draw` 항목이 0건이다. 소리·진동을 켜는 누름은 어느 경우에도 이벤트를 만들지 않는다(`omikuji_draw` 외 이벤트도 그 누름에서 0건).

### TC-omikuji-draw-i5-007 이미지 저장·링크 복사·기기 공유는 omikuji_share 를 grade 와 method 두 매개변수로 한 번씩 보내고 실패·취소·직접 복사에는 보내지 않으며 저장·공유 버튼이 보이면 omikuji_share_view 가 나간다
verifies: AC-omikuji-draw-i5-007; oracle: widget; observes: EVT-omikuji-draw-i5-02, EVT-omikuji-draw-i5-03; baseline: green

> - 전제: 1절 「결과 화면 렌더」·「캔버스·내려받기 대역」·「클립보드·시스템 공유 대역」·「GA4 대역」(granted)·「화면에 들어옴」. `ANALYTICS_EVENT_PARAMS.omikuji_share` 가 `['grade', 'method']`, `.omikuji_share_view` 가 `['grade']` 이고 `ANALYTICS_EVENT_PARAM_VALUES.omikuji_share.method` 가 `{'image','link','native'}` 인지 먼저 본다. 이 증분이 바꾸지 않는 동작(ADR-0042 2.5)이라 쓰자마자 green 이다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'sohyung')`. 경우마다 새 렌더에서 시작한다. 버튼 Key: 저장 `i4.02.save_image`, 링크 복사·공유는 앞 증분 계획 「클립보드·시스템 공유 대역」 이 쓰는 Key 그대로.
> - 동작: (가) 저장 버튼이 `reveal(…, 0.6)` 로 처음 보인다(두 번). (나) 이미지 저장을 눌러 마친다(시스템 공유 없음). (다) 링크 복사를 누른다(클립보드 허용). (라) 시스템 공유를 누르고 `navigator.share` 가 resolve 한다. (마) 시스템 공유를 누르고 `navigator.share` 가 `AbortError` 로 reject 한다(취소). (바) 클립보드 쓰기가 reject 해 직접 복사 칸이 열린다. (사) 저장 실패(`toBlob` 이 `null`). (아) 공유 시트가 파일을 받지 못하는 기기(`navigator.canShare` 가 거짓)에서 이미지 저장을 눌러 내려받기로 돌아간다. (자) (나) 를 같은 화면에서 한 번 더 한다. (차) 거부 문맥에서 (가)(나) 를 되풀이한다.
> - 관측 결과: (가) `omikuji_share_view` 가 1건 `{ grade: 'sohyung' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. (나) `omikuji_share` 가 저장을 마치기 전에는 0건이고 마친 뒤 정확히 1건 `{ grade: 'sohyung', method: 'image' }` 다. (다) 1건 `{ grade: 'sohyung', method: 'link' }`. (라) 1건 `{ grade: 'sohyung', method: 'native' }`. (마) 0건. (바) 0건이고 직접 복사 칸이 열린다. (사) 0건이다. (아) 내려받기(`URL.createObjectURL`·앵커 클릭)가 1번이고 `omikuji_share` 가 1건 `{ grade: 'sohyung', method: 'image' }` 다. (자) 누적 2건(누를 때마다 한 번). 모든 `omikuji_share` 의 사용자 정의 매개변수 키 집합이 정확히 `{grade, method}` 이고 값이 허용 값 안이다. (차) GA4 요청 합이 0 이다.

### TC-omikuji-draw-i5-008 뽑기 화면·결과 화면·결과별 공유 페이지의 네 이벤트에는 허용 키·값 밖의 것도 개인 값도 담기지 않는다
verifies: AC-omikuji-draw-i5-008; oracle: widget; observes: EVT-omikuji-draw-i5-01, EVT-omikuji-draw-i5-02, EVT-omikuji-draw-i5-03, EVT-omikuji-draw-i5-04; baseline: green

> - 전제: 1절 「GA4 대역」(granted)·「개인정보 대조」·「공유 주소 꼴」. 이 증분이 바꾸지 않는 동작이라 쓰자마자 green 이다. 시험이 만든 금지 값 `FORBID`(테스트 안 독립 상수, 서로 겹치지 않는 구별되는 글자): 생년월일 `1991-03-27`·`19910327`, 소원 글 `새 직장에서 인정받고 싶어요`, 브라우저 뽑기 토큰 `TOKEN_A`, 기록의 `rec.drawId`, 공유 ID `ss = sid(rec)`, 그 뽑기의 시조 세 줄과 풀이와 「오늘 해 볼 일」(`verseFor(g, rec.verseNo)`), 센서 값 숫자 `7.123456`·`-3.654321`(흔들기 표본의 가속도로 실제 보낸다). 생년월일·소원 글은 `localStorage`·`sessionStorage`·쿠키·현재 주소의 검색어에 심어 둔다. `ALLOWED_KEYS = { omikuji_draw: [grade, draw_index, input, visit], omikuji_share_view: [grade], omikuji_share: [grade, method], omikuji_shared_view: [grade] }` 와 값 표는 `ANALYTICS_EVENT_PARAM_VALUES` 를 읽지 않고 analytics-spec 1절을 테스트 안 독립 상수로 옮긴다(`grade` 일곱, `draw_index` `'1'`~`'3'`, `input` `shake`·`alt`, `visit` `first`·`return`·`repeat`, `method` `image`·`link`·`native`).
> - 동작: (1) 뽑기 화면: 패널을 렌더하고 흔들기 표본(센서 값 위 두 숫자 포함)으로 한 번 뽑아 결과를 렌더한다. (2) 결과 화면: 저장 버튼을 `reveal` 하고 이미지 저장·링크 복사·시스템 공유를 한 번씩 한다. (3) 결과별 공유 페이지: `renderOmikujiSharedPage({ locale: 'ko', shareId: ss }, pd(world, null))` 를 렌더한다. 세 화면의 이벤트 기록(`gtag` 대역의 호출 `{ name, params }`)을 모은다.
> - 관측 결과: ① 구조: 이벤트가 네 이름(`omikuji_draw`·`omikuji_share_view`·`omikuji_share`·`omikuji_shared_view`)마다 정확히 1건 이상(`omikuji_share` 는 3건)이고 사용자 정의 매개변수 키가 `ALLOWED_KEYS` 의 그 이벤트 키 집합 안이며 값이 위 값 표 안이다(문자열이 표 밖이면 실패). `omikuji_shared_view` 는 1건 `{ grade }` 다. ② 내용: 네 이벤트 모든 호출의 `JSON.stringify(params)`(GA4 기본 칸을 뺀 사용자 정의 매개변수) 어디에도 `FORBID` 의 어느 값도 글자로 나오지 않는다. 공유 페이지 주소의 공유 ID 는 GA4 기본 칸(페이지 주소)에만 남고 사용자 정의 매개변수에는 없다(analytics-spec 1절). 거부 문맥에서는 GA4 요청 합이 0 이다.

### TC-omikuji-draw-i5-009 판정 기준이 쓰는 본편 길 보기·누름과 결제 화면 이벤트가 앞 정의 그대로 나간다
verifies: AC-omikuji-draw-i5-007; oracle: widget; observes: EVT-omikuji-draw-i5-05, EVT-omikuji-draw-i5-06, EVT-omikuji-draw-i5-07, EVT-omikuji-draw-i5-08; baseline: green

> - 전제: MET-omikuji-draw-i5-04 의 분모(`omikuji_saju_cta_view`)·분자(`purchase_button_click`)와 해석 값(`omikuji_saju_cta_click`·`checkout_view`)이 기대는 이벤트가 이 증분에서도 앞 정의 그대로 나가는지 본다(PRD REQ-006 이 앞 증분 분석 명세의 이름·매개변수로만 보내라고 한다). 이 에픽은 네 이벤트를 바꾸지 않아 쓰자마자 green 이다. GA4 대역(granted, `callbackDelayMs: 0`). `ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view`·`.omikuji_saju_cta_click` 이 `['grade']` 인지 먼저 본다. 기록 `rec = seed(TOKEN_A, DAY0, 1, 'daeun')` 으로 결과 화면을 렌더한다. 결제 화면은 앞 증분 TC-omikuji-draw-i4-010 과 같은 진입점(epic-20261102 계획 1절 「결제 흐름」 의 `checkoutFlowScreenElement`, luck-deep, `opener` 는 `{ kind: 'paid', paymentId }`)이고 Key `ux.open_to_unlock.04.consent_checkbox`·`ux.open_to_unlock.04.pay_button` 이다.
> - 동작: (가) 결과 화면 렌더 직후와 `reveal(o3.02.saju_cta, 0.6)` 두 번 뒤, 이어 `o3.02.saju_cta` 를 `fireEvent.click` 한 뒤의 이벤트와 이동 기록. (나) 결제 화면을 렌더하고 동의를 체크한 뒤 결제 버튼을 누른다. (다) 거부 문맥에서 (가) 를 되풀이한다.
> - 관측 결과: (가) 렌더 직후 `omikuji_saju_cta_view`·`omikuji_saju_cta_click` 이 0건이다. 첫 `reveal` 뒤 `omikuji_saju_cta_view` 1건 `{ grade: 'daeun' }` 이고 두 번째 `reveal` 에서도 누적 1건이다. 누름 뒤 `omikuji_saju_cta_click` 이 1건 `{ grade: 'daeun' }` 이고 그 기록이 이동 기록보다 앞이다. (나) 렌더 뒤 `checkout_view` 가 정확히 1건 `{ product: 'luck-deep' }` 이다. 결제 버튼 누름 뒤 `purchase_button_click` 이 1건 `{ product: 'luck-deep' }` 이고 그 기록이 `opener.open` 기록보다 앞이다. 두 이벤트 어디에도 `grade`·`draw_index`·`visit`·`method` 키가 섞이지 않는다. (다) 두 이벤트의 GA4 요청 합이 0 이다.

## 3. 테스트 계획 4·5절(실행 환경·회귀 보존, 원문)

> - 테스트 루트: 자동 TC 는 모두 `test/acceptance/omikuji-draw-i5/` 에 둔다(ADR-0046 7절 CIC-0002). … 골든 파일은 없다. TC-001 은 `test/` 아래를 읽으므로 이 디렉터리 안의 시험 파일(옛 Key 를 조각 이어 붙이기로만 만든다)을 스스로 훑는 대상에서 뺀다.
> - 실행기: vitest. integration TC(001·002) 파일 머리에 `// @vitest-environment node`, widget TC(003~009) 파일 머리에 `// @vitest-environment jsdom` 을 둔다. 렌더 HTML 파싱에는 jsdom `JSDOM` 을 쓴다. 공유 설정 파일 없이 테스트 파일 안에서 정한다.
> - 저장소: widget TC 는 `createOmikujiTestWorld` 의 `db: 'memory'` 를 쓴다.
> - 환경 값: `GA4_MEASUREMENT_ID`·`MONETIZATION_MODE`·`AD_REWARDED_UNIT_PATH`·`GLOBAL_LAUNCH`·`ENABLED_LOCALES`·`TZ` 를 CI job 환경에 넣지 않는다. 측정 아이디는 시험 안에서 `'G-TEST1234'` 를 넘긴다.
> - 외부 호출: 운영 GA4·운영 D1·Google 광고 서버·네트워크에 닿지 않는다. jsdom 은 오디오·이미지 자원을 받지 않고 소리는 1절 「소리 대역」 이 `new Audio(src)` 와 `play()` 호출을 센다.
> - 앞 증분 인수 시험은 이 증분이 지킨다. 단 Key 문자열 이름 바꾸기만 같은 커밋에서 한다: `ux.omikuji_draw_i3.02.save_status` 를 `ux.omikuji_draw_i5.02.save_status` 로 읽던 단언(ADR-0046 2.1)과 `OLD_HOLD` 를 쓰던 곳(TC-001). 단언 내용은 고치지 않는다.
> - 흉 풀이 글·시조·풀이 문구 풀은 바꾸지 않는다(TC-002 (5)). 앞 증분 TC-omikuji-draw-i4-005(끝 어절 3편 이하·걷혀요 2편 이하 등)는 그대로 통과해야 한다.

## 4. 테스트 계획 N절 확인 요청(원문)과 S4a 의 답

> 엔지니어 확인 요청(S4a TASK-0a 가 ADR-0046 N절 「첫 task 확인 항목」 에 적으면 인수 시험 작성 task 가 그대로 쓴다): 1. `OmikujiResultCopy` 의 저장 성공·실패·만드는 중 칸 이름 … 2. 「흔들기 시작」 단추의 Key … 3. `SoundToggle` 의 너비 클래스(`px-4`·`border`)가 TC-004 정규식에 맞는지 … 4. 움직임 센서 권한 요청이 `DeviceMotionEvent.requestPermission` 인지 … 5. `hyungClosingViolations` 가 `pool` 인자를 받는지와 `HYUNG_CLOSING_CLEAR_MAX` 의 머지본 값 … 6. `omikuji_share` 의 시스템 공유 갈래 Key 와 `navigator.canShare` 를 읽는 곳 …

S4a 주: 1·4 는 `OmikujiSaveButton.tsx`(`copy.saveDone`·`copy.saveFailed`·`copy.saveBusy`·`copy.saveButton`)와 `OmikujiDrawPanel.tsx`(`requestMotionPermission(window)`)에서 자리를 확인했다. 5 는 `pool` 인자를 이미 받고 상수는 2 다(`context/TASK-0a.md` 4절). 2·3·6 은 TASK-0a 의 `impl/TASK-0a.md` 기록을 따른다. 기록이 아직 없으면 시험 파일을 쓰기 전에 그 파일을 읽고 값을 맞춘다.

## 5. 옛 Key 이름 바꾸기(이 task 몫, 단언 내용은 고치지 않는다)

저장 상태 문단 Key 를 `uxKeyI5` 이름으로 바꾸는 TASK-1 이 머지되면 아래 시험이 옛 Key 로는 문단을 못 찾는다. 같은 이름 바꾸기를 이 task 가 앞서 한다(QA 소유 경로, sdlc-plan 처리 절차 4). 찾는 명령(Grep 도구로 같은 패턴):

```
rg -n "save_status" test/acceptance integration_test/acceptance
```

- `test/acceptance/omikuji-draw-i3/task3-share.test.tsx:154`(`key("02.save_status")`, 이 파일의 `key` 도우미는 `ux.omikuji_draw_i3.` 접두), `test/acceptance/omikuji-draw-i4/task1-save-image.test.tsx:143`·`146`(`o3("02.save_status")`) 는 이 문단 한 칸만 `ux.omikuji_draw_i5.02.save_status` 로 읽게 한다.
- `integration_test/acceptance/omikuji-draw/support/constants.ts:106` 의 `saveStatus` 는 첫 증분 Key(`ux.omikuji_draw.02.save_status`)다. 이 상수를 읽는 단언이 있으면 같은 문단의 현재 Key 로 바꾸고 읽는 곳이 없으면 건드리지 않는다.
- 옛 문자열을 코드에 글자째 적지 않는다(조각 이어 붙이기). 이 바꾸기로 그 시험은 TASK-1 머지 전까지 CIC-0002(비필수)에서 red 다.
