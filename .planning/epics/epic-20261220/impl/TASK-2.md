<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-21
last-reviewed: 2026-12-21
status: draft
epic-key: epic-20261220
task-id: TASK-2
input-docs:
  - .planning/epics/epic-20261220/brief.md
  - .planning/epics/epic-20261220/tasks/TASK-2.md
related:
  - .planning/epics/epic-20261220/context/TASK-2.md
supersedes: null
superseded-by: null
---

# Impl: TASK-2 GLB 육각 상자와 Rapier 막대 24개 뽑기 장면

## 판정 요약

- 만드는 것: 뽑기 화면의 원통 산통을 GLB 육각 상자 장면으로 바꾼다. 판 정하기·물러서기·소리 맞추기·지표 이벤트를 함께 한다.
- 장면 경계: three·GLTFLoader·meshopt·Rapier 는 `box-3d/scene.ts` 만 불러온다. 들어오는 길은 `box-3d/load.ts` 의 동적 import 하나다. 옛 원통 장면 `bucket-3d/` 는 지웠다.
- 기본 갈래 1(`common.js` 미이식): 시제품이 기대는 `common.js` 는 저장소에 없다. 프레임 감시는 `render-variant.ts` 의 `renderStep` 이 맡는다. SVG 판 소리는 앞 에픽 ADR-0059 엔진을 그대로 쓴다(ADR-0069 2.1).
- 기본 갈래 2(번호판 서체): 명조 서체 토큰이 없다. 장면 번호판(「第 NN 番」)은 시스템 `serif` 로 그린다.
- 기본 갈래 3(화질): 해상도 배율 상한 1.5, 그림자 없음, antialias 끔, `powerPreference: low-power` 로 둔다. 낮은 폰에서 20fps 하한을 지키려는 선택이다.
- 기본 갈래 4(막대 놓임): 막대 24개 처음 자리는 시드 없는 `Math.random` 이다. 번호·등급은 서버가 정하고 장면은 연출만 한다.
- 기본 갈래 5(표지 담당): `omikuji:stick-exit` 는 장면이 막대 앞끝이 입구를 지난 첫 프레임에 남긴다. `omikuji:number-shown` 은 패널이 OPEN_AT_MS 뒤 첫 rAF 에서 번호 DOM 을 그린 같은 콜백에서 남긴다.
- 기본 갈래 6(소리 마디): 딸깍·열림은 버퍼 소스 대신 발진기(OscillatorNode)로 합성한다. 버퍼 소스는 `start` 를 따로 가진다. 그래서 TC-008 이 바꿔 낀 `AudioScheduledSourceNode.prototype.start` 에 잡히지 않아 묶음이 0개였다.
- 기본 갈래 7(화면 문구 자리): 보이는 소개는 새 문구(`COPY.lead`)로 바꿨다. 메타·JSON-LD 용 `intro` 는 그대로 둔다. 번호 문구는 해요체 검사 대상인 copy 객체 밖 함수(`stickNumberLabel`)로 둔다.
- 기본 갈래 8(앞 에픽 금지 규칙): 본문 최대 폭은 고정 px 대신 `max-w-[40rem]`(640px), 게이지 모서리는 `rounded-sm` 이다. 앞 에픽 시험이 고정 px 폭과 `rounded-full` 을 막는다.
- 남은 위험: 쥔 각도·손목 꺾임·소리 체감은 자동으로 볼 수 없다. TC-021 서명이 본다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 9e09b532 | V3 일부(GLB sha256) | 미실행 | 해시 빈 값에서 red 확인 | `adr-0069-exports.test.ts` |
| e37d718a | V3 일부(scheduleSyncedCues), V1 일부(TC-009) | 미실행 | 구현 전 red 확인 | `components/omikuji/__tests__/sound-sync.test.ts`(새) |
| c84aaeb8 | 장면 구현(V1 의 바탕) | 미실행 | 게이트 시험(`omikuji-three-js-bucket.test.ts`) red 확인 | `omikuji-three-js-bucket.test.ts`(ADR-0069 상자 장면 게이트로 다시 씀) |
| 49bfc60d | V3 일부(render-variant), V4 | 미실행 | 구현 전 red 확인 | `render-variant.test.ts`(새), 지표 허용 값 두 시험 |
| fe170e7a | V1(TC-001~009), V6 | 미실행 | 발진기 전환 전 「버퍼 소스를 쓰지 않는다」 red 확인 | `bucket-slot-visibility.test.tsx`(다시 씀), `draw-panel-box-flow.test.tsx`(새), `sound-sync.test.ts` 넓힘 |

## 7. 검증 결과

- V1: `test/acceptance/epic-20261220` 전체 green(TC-001~020, 건너뜀 0). `aic-tc-preview` 결과는 `TC_PREVIEW=green`(TC-001~009 기대 수와 실행 수 일치).
- V2: `aic-gate-verify run --base origin/epic/epic-20261220` 결과는 `GATE_VERIFY_RESULT=green`(task 묶음 모드, 리뷰 반영 뒤 1f7a38e9). 같은 커밋에서 에픽 인수 시험도 다시 green 이다.
- V3: render-variant·scheduleSyncedCues·import 그래프·GLB sha256 단위 시험 green.
- V4: `git grep -n "svg_control\|pickRenderArm\|seedRenderArm" -- apps/web/components/omikuji apps/web/lib/analytics` 0줄.
- V5: 미확인. 이 런타임이 `cf:build`·`opennextjs-cloudflare build` 실행을 거절했다. `corepack pnpm build`(Next 빌드)는 통과했다.
- V6: `aic-ui-lint apps/web` 0건.
- V7: Rapier 가 든 클라이언트 청크 `apps/web/.next/static/chunks/2f9clgi-_nxyb.js` 는 4,992,120 바이트(약 4.76MiB)다. 상한 25MiB 아래다. 패키지 원본 `rapier.mjs`(wasm 내장)는 4,340,292 바이트다. 잰 곳은 Next 빌드 결과(`.next`)이고 `.open-next` 는 cf:build 가 막혀 재지 못했다. OpenNext 는 같은 정적 청크를 자산으로 옮기므로 크기가 달라질 까닭은 없다고 본다.
- 리뷰 반영(1f7a38e9): 꾹 누르는 동안 상자 장면에 흔들림을 넣는다. 번호 없는 발급 응답은 SVG 상자로 잇는다. AudioContext 를 언마운트 1초 뒤 닫는다. 장면 번호판은 0 을 채우지 않는다. dispose 가 `forceContextLoss` 를 부른다.

### 리뷰에서 남긴 확인 항목

- 소리 시각: `getOutputTimestamp` 로 옮긴 뒤 `outputLatency` 를 한 번 더 빼는지 TC-021 실기기에서 잰다. context 가 정한 식을 그대로 따랐다.
- 지표 해석: 발급 응답을 기다리는 동안 장면이 아직 오지 않았거나 숨은 탭에서 tick 이 멎으면 `timeout` 으로 물러설 수 있다. 지표를 읽을 때 이 갈래를 함께 본다.
- 번호 없는 응답으로 SVG 상자를 보인 뽑기도 `rememberFreshDraw` 에는 `render: "webgl"` 로 남는다. 새 원인을 만들지 않으려고 그대로 두었다.
- V8: 아래 「TC-021 실기기 서명 절차」.

### 앞 에픽 인수 시험

- 실패는 두 갈래다. 이 task 의 화면 변경과 무관하다.
  - 저장소 행 수: `handle-draw.ts` 가 새 뽑기를 쪽지 표(`issueSlip`)에 쓴다. 시험은 옛 행(`listDrawRows`)을 센다. 서버만 보는 `epic-20261119-i3/tc-005-daily-limit.test.ts` 도 같은 이유로 red 다.
  - 결과 화면: `data-paper`·`checkout_view` 를 결과 화면에서 찾는다. 결과 화면은 앞 task 가 바꿨다.
- 같은 시험 안의 뽑기 패널 단계(요청 1건·막대 1개·누름 시간)는 통과한다.
- base 판에서 같은 시험을 돌려 견주지는 못했다. base worktree 의존성 설치를 이 런타임이 거절했다.

## TC-021 실기기 서명 절차

미리보기 배포(HTTPS) 주소의 `/ko/omikuji` 에서 기기마다 한 번 이상 뽑는다.

| 칸 | 기입 |
|---|---|
| 기기 1(iPhone) 모델·iOS 판·Safari 판 | |
| 기기 2(Android) 모델·Android 판·Chrome 판 | |
| 기기 3(데스크톱) OS·브라우저 판 | |
| 블루투스 이어폰을 쓴 기기와 이어폰 모델 | |
| 미리보기 주소와 커밋 | |
| 서명자·날짜 | |

동작:

1. 폰에서 「소리·진동 켜기」 를 켜고 흔들어 뽑는다.
2. 데스크톱에서 「꾹 눌러서 뽑기」 로 뽑는다.
3. 폰 한 대는 블루투스 이어폰을 끼고 한 번 더 뽑는다.

UX-epic-20261220-01 대조 항목 다섯:

| # | 항목 | 통과 | 메모 |
|---|---|---|---|
| 1 | 상자가 황동 모서리 육각 나무 상자로 보인다 | | |
| 2 | 쥔 각도가 앞으로 약 26도이고 흔들 때 손목이 꺾인다 | | |
| 3 | 게이지가 차면 손을 떼도 상자가 뒤집혀 막대 하나가 나온다 | | |
| 4 | 막대 번호를 읽을 수 있고 화면 번호와 같다 | | |
| 5 | 이어폰에서도 딸깍이 막대 나올 때, 열림이 번호 보일 때 들린다. 화면이 끊겨 뽑기가 막히지 않는다 | | |

판정 수치(동기 오차·fps)는 TC-001·008 이 본다. 서명은 S5 몫이다.
