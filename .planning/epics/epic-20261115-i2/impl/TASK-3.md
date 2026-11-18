# impl/TASK-3 — TASK-1 을 막은 앞 에픽 결과 화면 골든 다시 뽑기(시험 수정)

## 판정 요약

- 지금 판정할 것: 다시 뽑은 골든에는 묶음 div·출처 줄 말고 하나가 더 들어 있다. 묶음을 품은 구획 본문 div 의 간격 클래스가 `space-y-2 pb-4` 에서 `flex flex-col gap-2 pb-4` 로 바뀌었다. 묶음 div 가 `class="contents"` 라 `space-y-2`(형제 선택자 여백)가 묶음 안 문장에 닿지 않아 TASK-1 이 바꾼 것으로 읽힌다. 화면 간격은 같다고 보고 골든에 그대로 담았다. 테스트 계획 5절의 「묶음 `div` 와 근거 보기 출처 줄 밖이 그대로」 를 글자 그대로 읽으면 이 클래스 한 개가 그 밖이다. 이 차이를 TASK-1 몫으로 받아들일지는 TASK-1 검증이 정한다.
- 시험 단언은 바꾸지 않았다. 골든 열 개를 TASK-1 가지 렌더로 다시 뽑고 시험 셋의 머리 주석에 골든 대체 기록을 한 단락씩 더했다(앞선 골든 대체와 같은 꼴).
- `integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051)는 고치지 않았다. 같은 골든을 읽어 골든을 다시 뽑자 통과했다.
- 미결 사안: 없음.

## 1. 확인한 사실

- 테스트 계획 원문(`context/TASK-0d.md` 5절 「테스트 계획 5절 회귀 보존 (사본)」 75행): 「유료 안내 자리 골든 등 결과 화면 HTML 시험은 묶음 `div` 와 근거 보기 출처 줄 밖이 그대로라 기대값을 고치지 않고 green 이어야 한다.」 <!-- style-exempt: 원문 인용 -->
- 원 task 명세(`tasks/TASK-1.md` N절 「렌더 스냅숏」 63행): 묶음 `div`(`contents`)와 접힌 근거 보기 안 출처 줄 때문에 앞 에픽 결과 화면 렌더 골든(`test/acceptance/fortune-calendar/__golden__/*.result.html`, `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` 등)이 깨질 수 있고 QA 소유면 시험 수정으로 넘긴다.
- 화면 근거: brief 「UX 요지」 의 UXDR-0026(묶음 요소 셋, 테두리·바탕·여백을 더하지 않는다)·UXDR-0032(근거 보기 안 출처 줄).
- 다시 뽑기 전 네 시험은 모두 red 였다. TC-025·050·010 은 결과 골든 스냅숏 불일치, TC-051 은 로캘 여덟 × (다)·(라) 16건 「골든과 다르다」.

## 2. 파일

| 파일 | 바꿈 | 이유 |
|---|---|---|
| `test/acceptance/fortune-calendar/__golden__/result-r-x.closed.html` | 다시 뽑음 | TC-fortune-calendar-025 |
| `test/acceptance/fortune-calendar/__golden__/{en,ja,zh-hant,zh-hans,th,vi,id,ar}.result.html` | 다시 뽑음 | TC-fortune-calendar-050·051 |
| `test/acceptance/seo-geo-aeo/__golden__/private-result.ko.html` | 다시 뽑음 | TC-seo-geo-aeo-010 |
| `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx` | 머리 주석 | 골든 대체 기록 |
| `test/acceptance/fortune-calendar/golden-non-korean.test.tsx` | 머리 주석 | 골든 대체 기록 |
| `test/acceptance/seo-geo-aeo/golden-private.test.ts` | 머리 주석 | 골든 대체 기록 |

궁합 골든(`*.match.html`, `match-m-fc-x.closed.html`, `private-match.ko.html`)과 초대 골든은 다시 뽑아도 바뀌지 않았다.

## 3. Batch

- batch 1(하나): 위 표 전부. 바꾼 파일이 시험 경로뿐이라 이 세션이 직접 했다.

## 4. 검증 매핑

- V1: 아래 6절 「계획 원문 대조」 줄.
- V2: 게이트 래퍼 `--only` 네 시험과 전체 게이트.
- V3: `git diff --stat origin/feat/epic-20261115-i2-TASK-1` 가 2절 표와 이 문서뿐인지 본다.

## 5. 남은 위험

- 다시 뽑은 골든은 TASK-1 가지 렌더를 그대로 담는다. TASK-1 이 이후 묶음·출처 줄 꼴을 바꾸면 골든을 다시 뽑아야 한다.
- ja·zh-hant·zh-hans·th·vi·id·ar 결과 골든에는 출처 줄이 없고 en 과 ko 에만 있다. TASK-1 렌더가 그 로캘에 출처 줄을 그리지 않은 것을 그대로 담았다. 맞는 동작인지는 이 task 가 판정하지 않는다.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 1 | V1 계획 원문 대조: 골든 열 개 → `context/TASK-0d.md` 75행(결과 화면 HTML 시험은 묶음 div 와 근거 보기 출처 줄 밖이 그대로)과 `tasks/TASK-1.md` 63행(렌더 스냅숏). 시험 단언 줄은 바꾸지 않았고 머리 주석만 더했다. 차이 대조: `git diff --word-diff=porcelain --word-diff-regex='<[^>]*>\|[^<]+'` 결과에서 제거 토큰 30개가 모두 `<div class="space-y-2 pb-4">`(파일당 3), 추가 토큰 63개 가운데 60개가 `<div class="flex flex-col gap-2 pb-4"><div data-ux-key="ux.epic_20261115_i2.01.(personality_traits\|wealth_text\|business_text)" class="contents">` 와 `</div>`(파일당 6), 3개가 `source_note` div 만으로 된 줄(en·result-r-x.closed·private-result.ko)이다. 그 밖의 차이 0. V2: `bash ~/.ai-config/scripts/ultra/gate_verify.sh --base origin/feat/epic-20261115-i2-TASK-1 --only <네 시험>` → `GATE_PARTIAL_RESULT=green checks=1 files=4`. 전체 게이트 `GATE_VERIFY_RESULT=green checks=5`. V3: 6절 아래 커밋 뒤 diff 범위 확인 | skip: 시험 경로 골든과 주석만 바꿨다 | 다시 뽑기 전 같은 네 시험이 red(스냅숏 불일치 3, TC-051 「골든과 다르다」 16건)인 것을 먼저 봤다 | 테스트: `test/acceptance/fortune-calendar/golden-closed-phase.test.tsx`(TC-fortune-calendar-025)·`test/acceptance/fortune-calendar/golden-non-korean.test.tsx`(TC-fortune-calendar-050)·`integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts`(TC-fortune-calendar-051)·`test/acceptance/seo-geo-aeo/golden-private.test.ts`(TC-seo-geo-aeo-010) ← V2 — 새 케이스 0(골든만 바꿈)<br>테스트 이름: 바뀐 것 없음<br>케이스 판단: 시험 수정 task 라 새 TC 를 쓰지 않는다<br>주석 문체: 직역·의인화·자리 0건 |
