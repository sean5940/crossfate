# TASK-0e 정본 사본

## 1. ADR-0075 2.8 앞 증분 시험 기대값이 바뀌는 곳

원본: product/decisions/adr/0075-korean-copy-edition.md (git_blob 844c220d1fb15423b44729f37fb18c2ec8b4bf59)

- 앞 증분 시험 기대값이 바뀌는 곳(S4a 가 기존 시험 변경 task 로 둔다):
  - 새 뽑기 결과 화면의 등급 이름·여덟 항목 차례·옛 문구를 단언하는 epic-20261220 TC(AC-epic-20261220-005·006 계열). 기록을 1판으로 고정한 시험은 그대로 두고, 새로 발급해 여는 시험은 2판 기대로 바꾼다
  - `stickNumberLabel` 의 「第 NN 番」 기대
  - 뽑기 화면 제목·설명·입구 글의 「오미쿠지」 기대
  - `OMIKUJI_SLIP_COLUMNS` 열한 칸 기대
  - 발급 경로가 `drawSlipOutcome` 을 부르는지 보는 시험(이제 `drawSlipOutcomeV2`)
  - 궁합 공유 상자 골든(2.5)

(S4a 주: `OMIKUJI_SLIP_COLUMNS` 기대는 단위 시험에 있어 TASK-0a 가 고친다. 이 task 는 `test/acceptance/epic-20261220/` 안의 나머지와 궁합 결제 안내가 든 앞 에픽 골든 둘을 맡는다. 골든은 QA 소유(`owns.qa.source`)라 엔지니어 task TASK-1 이 고칠 수 없다. 반복 1 계획이 TASK-1 에 두었다가 S4a 게이트 `task_owns_check` 가 `task_path_foreign` 으로 막았다.)

## 1a. 궁합 공유 상자 골든 고치기

ADR-0075 2.5 원문(같은 blob): 「새 궁합 골든: 공유 상자가 든 골든 파일의 그 한 문자열만 새 문자열로 손으로 바꾸고 골든 시험을 돌려 green 을 본다. `vitest -u` 를 쓰지 않는다.」

S4a 가 Source 에서 찾은 대상(에픽 루트 머리 기준, `다시 결제` 가 든 `__golden__` 파일 전부):

- `test/acceptance/seo-geo-aeo/__golden__/private-match.ko.html`
- `test/acceptance/fortune-calendar/__golden__/match-m-fc-x.closed.html`

두 파일 모두 아래 줄이 한 번 들어 있다.

```html
<p class="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">이 링크를 저장해 두면 언제든 다시 열 수 있어요. 생년월일을 다시 넣으면 새 궁합이라 다시 결제해야 해요. 링크를 받은 사람도 이 궁합과 두 사람 각자의 결과를 볼 수 있어요.</p>
```

그 줄을 아래 줄로 바꾼다. TASK-1 이 이 꼴로 그리고 TC-019 새 골든(TASK-0d)도 같은 꼴이다(`context/TASK-1.md` 2.5 S4a 주).

```html
<p data-ux-key="ux.epic_20261220_i2.03.free_notice" class="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">생년월일을 다시 넣으면 새 궁합도 무료로 볼 수 있어요.</p>
```

- `fortune-calendar/__golden__/ja.result.html` 은 일본어판 결과라 이 증분 범위 밖이다. 고치지 않는다.
- 두 골든은 TASK-1 머지 전까지 red 다. 인수 시험은 필수 체크가 아니다(CIC-0002 비필수).

## 2. 테스트 계획 5절 회귀 보존

원본: product/epics/epic-20261220-i2/test-plan.md (git_blob 279561c126d721439832ecf989ec6a2165dacf7e)

- 이번 계획의 보존 TC: TC-013(1판 문구 판 불변)·TC-014(1판 쪽지 결과)·TC-015(일곱 단계 결과)·TC-021(운영 약관·환불 화면 불변).
- 그대로 서야 하는 앞 증분 TC(epic-20261220): 002(동의 전 gtag 0)·003(센서 비전송·오락 안내)·004~007(물러서기·번들)·008·009(소리 동기)·011(시드 난수 0곳)·015(1판 문구 판 검사)·016(등급 그림)·017(일곱 단계 결과)·018(하루 3번)·019·020(무료 열기·결제 0). 하루 3번·동의·오락 안내·센서·상자 장면·물러서기·소리는 이 증분에서 동작이 그대로다(PRD N절, ADR-0075 N절).
- 기대값이 바뀌는 앞 증분 시험(ADR-0075 2.8 목록)은 S4a 가 기존 시험 변경 task 로 둔다. 이 계획의 TC 가 대신 판정하는 몫은 아래와 같다.
  - TC-epic-20261220-001 의 「第 NN 番」 번호 단언과 새 뽑기 등급 이름의 1판 표 → 이 계획 TC-006(「산가지 N번」, 2판 표). 그 TC 의 나머지(흔들기·뒤집힘·이벤트 매개변수)는 그대로 둔다.
  - TC-epic-20261220-012 의 새 결과 여덟 항목 차례·옛 이름·「第 NN 番」 → 시험 D1 에 넣는 기록이 1판이면 1판 기대 그대로 두고 번호 줄 단언만 「산가지 N번」 으로 바꾼다. 새 판 기대는 이 계획 TC-005·009 가 맡는다.
  - TC-epic-20261220-010 이 발급 경로 `drawSlipOutcome` 을 직접 부르면 `drawSlipOutcomeV2` 로 바꾼다. 등급 분포와 같은 요청 키 replay 기대는 그대로다.
  - `OMIKUJI_SLIP_COLUMNS` 열한 칸 기대 → 열셋(TC-016).
  - 뽑기 화면 제목·설명·입구 글의 「오미쿠지」 기대 → TC-001·002·003.
  - 궁합 공유 상자 골든 → TC-019.
- 앞 증분 TC-013·014(공유·본편 이벤트)는 1판 기록으로 돈다. 1판 결과 화면에서도 이벤트 조건이 같으므로 그대로 서야 한다. 2판 결과의 같은 이벤트는 TC-010·011 이 본다.

## 3. 2판 등급 표(PRD N절)

원본: product/epics/epic-20261220-i2/prd.md (git_blob 2b15347e007b803cbf0bae8298a451510f1e94c0)

| 등급 | 한자 | 이벤트 값 | 확률 |
|---|---|---|---|
| 대길 | 大吉 | `daikichi` | 10% |
| 길 | 吉 | `kichi` | 16% |
| 중길 | 中吉 | `chukichi` | 14% |
| 소길 | 小吉 | `shokichi` | 14% |
| 길흉상반 | 吉凶相半 | `hankichi` | 8% |
| 선흉후길 | 先凶後吉 | `suekichi` | 10% |
| 평 | 平 | `sueshokichi` | 8% |
| 소흉 | 小凶 | `shokyo` | 10% |
| 흉 | 凶 | `kyo` | 7% |
| 대흉 | 大凶 | `daikyo` | 3% |

## 4. 뽑기 화면 문구(UX-epic-20261220-i2-01 3절 일부)

원본: product/epics/epic-20261220-i2/ux/screens/UX-epic-20261220-i2-01.md (git_blob a92d6bb0748db553a408b4c4ddc7d56d6d0ad3b1)

| 자리 | 문구 |
|---|---|
| 문서 제목 | 흔들어 뽑는 오늘의 운세 \| 교차운세 |
| 첫 화면 입구 | 흔들어 뽑는 오늘의 운세도 하루 세 번 무료예요 |
| 제목 | 흔들어 뽑는 오늘의 운세 |
| 상자 대체 텍스트 | 황동 마개를 씌운 육각 나무 산통 |
| 막대 번호 | 산가지 17번 |

막대 번호의 실제 값은 「산가지 <아라비아 숫자>번」 꼴이며 「第」·「番」·한자 숫자를 쓰지 않는다.
