# TASK-1 정본 사본

워커는 Product 를 읽지 못하므로 이 task 가 따르는 ADR-0050 해당 절과 TC 를 옮겼다.

- 원본: `product:decisions/adr/0050-close-launch-blockers.md` (입력 매니페스트 `git_blob` 4221c87ab42d3d436b2f9844470730b25fbfd982)
- 원본: `product:decisions/uxdr/0042-effects-after-stick-no-main-path-on-hyung.md` (`git_blob` f180148b8087eb0a44cd34ea5618d714ada55a1c)
- 원본: `product:epics/epic-20261119-i2/test-plan.md` (`git_blob` 96368e3e7ef275a5557b2b85188bfb7845bff3bd)

## 1. TC (원문은 `context/TASK-0p.md` 2절, 같은 해시)

이 task 의 `tested-by`: TC-epic-20261119-i2-004(page_view 보존, baseline green)·013(확률표·문턱 보존, baseline green)·014(연출 뒤 이동, baseline green)·015(효과 시점)·016(끄기·오류·다시 시도)·017(움직임 줄이기). 원문의 시간표·`callLog`·Key 상수는 `context/TASK-0p.md` 1절과 해당 TC 를 그대로 따른다.

## 2. ADR-0050 2.2 효과 시점 (사본)

머지본은 발급 응답이 도착한 즉시 소리·진동을 내고 남은 횟수를 줄인다. 이것을 단계가 `done` 이 되는 한 곳으로 옮긴다.

- 발급 응답(`issued`)이 오면 패널은 응답을 ref(`pendingIssue`)에 붙잡고 `drawStageReducer` 에 `response_ok` 만 보낸다(ADR-0047 2.3 그대로). 지금 응답 도착 시점에 부르는 세 가지, 곧 소리 재생·진동·`drawPageReducer` 에 `issued` 를 보내 남은 횟수를 바꾸는 줄을 지운다. `DrawPageState`·`drawPageReducer` 는 바꾸지 않는다(`phase` 는 연출 동안 `loading` 으로 남는다).
- 단계가 `done` 이 되면 한 번 이 순서로 한다. ① 붙잡은 응답을 `drawPageReducer` 에 `issued` 로 보내 남은 횟수를 줄인다. ② 소리·진동 켜기가 켜진 브라우저만 소리와 진동을 각각 한 번 낸다(꺼진 브라우저는 요청 0건). ③ `rememberFreshDraw`(`replay` 가 아닐 때, 앞 증분 규칙 그대로). ④ `router.replace(resultPath)`.
- 한 번만: 패널이 요청 키마다 `effectsFiredFor` 를 기억하고 순수 함수 `resultEffectsDue(prev, next, alreadyFired)` 가 참일 때만 ①②를 한다. 「다시 시도」 로 같은 요청 키의 응답을 받아도 효과는 결과 단계에서 한 번이다.
- 오류·연결 끊김·소진(409): 응답이 성공하지 않아 `done` 에 닿지 않는다. 효과 0건, 남은 횟수 그대로(앞 증분 그대로).
- 움직임 줄이기: 순서가 같다. 흔들림 단계에서 응답이 오면 바로 `pull` 이 되지만 `done` 은 그 뒤 700ms 이다(`pullDurationMs('reduced')`). 효과는 `done` 에서 난다.
- 효과의 종류와 길이는 바꾸지 않는다. 시점만 바뀐다. 소리 `unlock()` 의 위치(눌림 첫 줄, `await` 앞)는 그대로다(ADR-0046 2.4).
- 시험 관측: 가짜 타이머로 막대가 올라온 구간(`pull`)까지만 앞당기고 소리 대역(`stubAudio()`)의 재생 수, `navigator.vibrate` 호출 수, 「오늘 남은 뽑기 N번」 줄 글이 뽑기 전 값 그대로인지 본 다음 `done` 까지 앞당겨 각각 한 번과 줄어든 값을 본다.

## 3. ADR-0050 2.1 중 뽑기 화면 Key (사본)

- 코드는 `uxKeyE20261119` 를 `uxKeyE20261119I2` 로 바꾸고 값을 `ux.epic_20261119_i2.<NN>.<element>` 로 한다. 뽑기 화면 열두 개는 `remaining`·`sound_toggle`·`bucket`·`pulled_stick`·`gauge`·`shake_start`·`hold_draw`·`waiting_message`·`fail_message`·`retry_button`·`sold_out_message`·`last_result_link` 다. 레지스트리에 없는 요소(`wish_hint`·`shake_prompt`·`permission_note`·`alt_hint`·`denied_notice` 등)는 앞 Key 를 그대로 둔다.
- 옛 함수·상수 삭제와 `MOVED_UX_KEYS` 재작성은 이 task 가 하지 않는다(TASK-2).

## 4. ADR-0050 2.4 중 뽑기 화면 몫 (사본)

- `CALM_WRAP`(`min-w-0 break-keep [overflow-wrap:anywhere]`)을 제목·소개·안내·상태·시조·풀이·버튼 문구에 쓴다. 산통 묶음 부모에 `overflow-x-clip` 을 둔다(통의 기울임은 `transform` 이라 폭을 늘리지 않는다). 산통 그림은 `max-w-full` 이다. 고정 폭 px 클래스·음수 margin·`whitespace-nowrap`·인라인 px `width` 를 쓰지 않는다. 색은 테마 토큰 클래스만 쓴다.

## 5. ADR-0050 2.7 (사본)

흔들기 문턱 2배·흉 70% 확률표·산통 연출 값은 ADR-0047 2.1~2.3 이 정본이고 이 증분은 새로 정하지 않는다. 첫 task 가 머지본이 ADR-0047 값과 같은지 읽는다: `SHAKE_TARGET_FACTOR === 2` 와 `SHAKE_TARGET === SHAKE_TARGET_BASE * SHAKE_TARGET_FACTOR`, `OMIKUJI_GRADE_WEIGHTS` 합 100000·흉 70000, `gradeForRoll` 구간 경계, `drawStageReducer` 전이. 어긋나면 그 값만 ADR-0047 대로 채우고 N절에 적는다. 어긋남이 없으면 코드를 건드리지 않는다.

## 6. ADR-0050 6절 사본 (이 task 가 바꾸는 것)

```text
apps/web/components/omikuji/draw-stage.ts
  export function resultEffectsDue(prev: DrawStageState, next: DrawStageState, alreadyFired: boolean): boolean   // next.stage === 'done' && prev.stage !== 'done' && !alreadyFired

apps/web/components/omikuji/OmikujiDrawPanel.tsx   // 'use client'
  // OmikujiDrawPanelProps 는 그대로(칸 추가 없음)
  // issued 응답: pendingIssue ref 에 붙잡고 { type: 'response_ok' } 만 보낸다
  // stage 가 done 이 되는 효과 한 곳(resultEffectsDue 가 참일 때): ① drawPageReducer 에 issued ② 소리·진동 각 1회 ③ rememberFreshDraw(replay 가 아닐 때) ④ router.replace(resultPath). 요청 키마다 한 번(effectsFiredFor)
  // Key(01): 레지스트리 열두 개를 uxKeyE20261119I2 로 단다

// 시험(비인수, 필수 게이트) apps/web/server/omikuji/__tests__/omikuji-epic-20261119-i2.test.ts
  it: 'omikuji result effects due once at done'   // resultEffectsDue 가 shake→pull 에서 false, pull→done 에서 true, 이미 낸 뒤 false, done→done false
```
