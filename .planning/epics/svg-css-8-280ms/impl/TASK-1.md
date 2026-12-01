<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-11-29
last-reviewed: 2026-11-29
status: done
epic-key: svg-css-8-280ms
task-id: TASK-1
input-docs:
  - .planning/epics/svg-css-8-280ms/brief.md
  - .planning/epics/svg-css-8-280ms/tasks/TASK-1.md
  - .planning/epics/svg-css-8-280ms/context/TASK-1.md
  - .planning/epics/svg-css-8-280ms/context/TASK-0a.md
  - .planning/epics/svg-css-8-280ms/impl/TASK-0a.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-1 흔드는 세기만큼 기우는 통, 멈췄다 튀는 막대, 접힌 판 펼침과 뽑기 화면 page_view 를 둔다

## 판정 요약

- 만드는 것: ADR-0056 2.1~2.6 을 뽑기·결과 화면에 붙인다. 6절 스텁 함수를 실제로 채우고 `STAGE_MOTION` 을 6절 새 값으로 바꾸며 뽑기 라우트에서 `page_view` 를 한 번 보낸다.
- 지금 판정할 것:
  - 결과 판 `figure` 는 접힌 겉면(`folded`)과 펼치는 안쪽 면(`unfolding`·`open`)을 React `key` 로 다른 요소로 그린다. 인수 시험 TC-003 관측 (5) 는 렌더 직후 잡은 판·겹 노드의 포함 관계(`art.contains(fold2El)`)를 펼침이 끝난 뒤에 평가한다. 같은 `figure` 가 이어지면 `open` 에서 겹이 빠져 어떤 구현에서도 거짓이다. 요소를 바꾸면 수묵화 `img` 가 펼침 첫 프레임에 다시 만들어진다(같은 주소라 캐시에서 온다). 시험이 (5) 를 렌더 직후에 평가하게 바뀌면 `key` 는 뺄 수 있다(`apps/web/components/omikuji/OmikujiReveal.tsx`).
  - 기본 갈래 `page_location` 거르기: `context/TASK-1.md` 6절대로 `sanitizeEventParams` 가 `page_location` 키만 허용 값 목록 대신 주소 정리 규칙(`sanitizePageUrl(value, new URL(value).origin)`, 읽히지 않으면 이벤트를 버림)으로 거른다. `ANALYTICS_EVENT_PARAM_VALUES` 에는 줄을 두지 않았다. `omikujiPageLocation` 도 인자 둘로 부른다(ADR-0056 2.6·6절).
  - 기본 갈래 `MotionSample`: TASK-0a 확인 2 기록대로 선택 칸 `gravity?: true` 를 더하고 `sampleOf` 가 `acceleration` 이 없을 때만 채운다. 기울기 계산 자리는 훅 `useShakeSensor` 의 새 선택 인자 `onSample` 이 패널에 넘기는 콜백이다(ADR-0056 2.1).
  - 기본 갈래 확정 뒤 흔들림: 키프레임은 지금 자리(`g.bucket-body`)에 두고 `--shake-angle` 을 읽게 했다. 흔드는 동안 기울기는 Key 요소(감싼 `div`)에 건다(확인 3).
  - 기본 갈래 `STAGE_MOTION`: TASK-0a 확인 1 에서 머지본이 ADR-0047 값과 같았으므로 6절 새 값으로 바꿨다. 다른 점이 없다.
  - 미사용 export `PULL_EASING` 을 지웠다. 쓰던 곳이 CSS 상승 키프레임 하나였고 그 키프레임을 ADR-0056 2.3 대로 지웠다.
  - V7 `seo_static` 결과에 `legal_link_missing` 이 있다. 이 task 의 판(`67e095ad`)과 시작 때 epic root(`c5904711`)가 같은 10건(`index.html 이 없다` 등)을 낸다. 모든 페이지가 동적 렌더라 `.open-next` 에 `index.html` 이 없는 구조 탓이고 이 task 변경과 무관하다. 개수는 늘지 않았다. 검색 노출 실제 확인은 S6 스모크가 본다.
- 남은 위험:
  - 손맛(기울기 체감·막대 멈춤·펼침 모양)은 jsdom 인수 시험이 보지 않는다. TC-011 서명과 S5 화면 검토가 본다.
  - 접힌 판의 「아래 끝 접힌 가장자리 두 줄」(화면 명세 UX-02 `folded`)은 그리지 않았다. `folded` 는 한 프레임만 보이는 상태다.
  - TC-010(앞 증분 인수 시험)은 시간 값 단언 때문에 이 task 뒤 red 다(`epic-20261119-i2` 의 TC-014·015 등). TASK-2(QA)가 고친다. 시간 값 밖 단언으로 red 가 된 앞 증분 시험은 이 실행에서 보지 못했다.

| 미결 사안 | 대기처 | 필요한 조치 |
|---|---|---|

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| `292954a5` (기울기·펼침 계산, page_view 거르기) | V3·V4 아래 마지막 행 | 사용 안 함(qmd MCP 연결 실패, 이 worktree 에 graph.json 없음. 단일 파일 Grep 으로 좌표를 잡았다) | 게이트 시험을 먼저 써 7건 red 를 봤다(`expected 'open' to be 'folded'`, `keys is not iterable` 등) | 다음 행의 게이트 시험이 본다 |
| `17af1289` (시간 값, 패널 기울기) | V1·V3 | 사용 안 함 | 위와 같은 실행 | 테스트: `apps/web/server/omikuji/__tests__/omikuji-svg-css-8-280ms.test.ts`, `apps/web/server/omikuji/__tests__/omikuji-epic-20261119.test.ts`, `apps/web/components/omikuji/__tests__/draw-panel-stage.test.tsx`<br>테스트 이름: omikuji shake strength and live tilt, omikuji carried shake angle, omikuji stage motion values, omikuji stick pull pauses then rises, omikuji reveal fits motion budget, omikuji paper starts open unless fresh, omikuji fold keys match registry, omikuji page view params sanitized, omikuji motion adds no dependency, omikuji draw stage reducer, omikuji shake end delay, 꾹 눌러 뽑고 응답이 바로 오면 요청 뒤 560ms 가 되는 순간 통이 서고 막대 하나가 올라온다, 꾹 눌러 뽑고 응답이 바로 오면 요청 뒤 1380ms 가 되는 순간 결과 주소로 한 번만 간다, 서버 오류 뒤 다시 시도를 누르면 흔들림 없이 막대가 올라와 820ms 뒤 결과 주소로 간다<br>케이스 판단: 게이트 아홉은 6절 이름 그대로이고 기대값은 DESIGN.md 숫자를 시험 안에 따로 적었다. 엔지니어 소유 시험 둘은 시간 값 단언만 6절 값으로 바꿨다(ADR-0056 7절 여섯째 갈래)<br>모킹: 저장소 대역(메모리 Storage) 하나<br>주석 문체: 한국어 평서문 |
| `c0781444` (산통·막대 animate, CSS) | V2 TC-002·005·006 | 사용 안 함 | 인수 시험이 구현 전 red(TASK-0d 기록) | 인수 시험 TC-002·005·006 |
| `b65637af` (판 펼침 컴포넌트) | V2 TC-003·004·005·006 | 사용 안 함 | 인수 시험이 구현 전 red(TASK-0d 기록) | 인수 시험 TC-003·004 |
| `67e095ad` (결과 화면 감싸기, page_view 트래커) | V1 `gate_verify.sh --base origin/epic/svg-css-8-280ms` → `GATE_VERIFY_RESULT=green checks=4`. V2 `corepack pnpm test test/acceptance/svg-css-8-280ms` → TC-001~009·env 14건 통과, 건너뜀 0, TC-010 만 red(TASK-2 몫). `tc_preview.py` → `TC_PREVIEW=green tcs=9`. V3 `git grep -c` → 9. V4 `events.ts` diff 의 세 표 안 지운 줄 0, 더한 표 줄은 `page_view: ["page_location"]` 하나, `client.ts`·`components/analytics` diff 빈 값. V5 `data-(strength\|tilt\|accel\|shake-angle)` 0건, 트래커는 `page.tsx`·`OmikujiPageViewTracker.tsx` 둘. V6 `package.json`·`pnpm-lock.yaml` diff 빈 값, `<video` 0건. V7 아래 「V7 결과」. V8 `test/acceptance`·`integration_test/acceptance`·`.github` diff 빈 값, `web_shot.py /omikuji` 375·1280·375 다크 가로 스크롤 없음 | 사용 안 함 | 인수 시험이 구현 전 red(TASK-0d 기록) | 인수 시험 TC-009 |

### V7 결과

| 검사 | 시작 때 epic root `c5904711` | 이 task `67e095ad` |
|---|---|---|
| `ui_lint.py apps/web` | 출력 0줄 | 출력 0줄 |
| `cf:build` | 성공 | 성공 |
| `seo_static.py apps/web/.open-next --base-url https://crossfate.app` | errors=10(faq_missing, description_missing, jsonld_missing, legal_link_missing, og_missing, static_text_empty, title_missing, llms_missing, robots_missing, sitemap_missing) | errors=10, 같은 열 개 |

`page_title_duplicate`·`page_description_duplicate` 는 두 판 모두 없다. `legal_link_missing` 은 두 판 모두 `index.html 이 없다` 로 난다(위 판정 요약).

## N. Notes

- 화면 파일 batch(산통·패널·판 펼침·결과 화면·트래커·라우트)는 opus 전경 subagent 에 맡겼고 메인이 diff·게이트·인수 시험을 다시 돌려 확인했다.
- 화면 찍기: `.shots/TASK-1/r0-375.png`·`r0-1280.png`·`r0-375-dark.png`(커밋하지 않음). 결과 화면은 뽑기를 거쳐야 열려 찍지 않았다.
- 비교용 worktree `.worktrees/wt-svg-css-8-280ms-TASK-1-base` 에 cut base 를 받아 V7 을 견줬다.
