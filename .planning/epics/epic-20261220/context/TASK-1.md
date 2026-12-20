# TASK-1 정본 사본

워커는 Product 를 읽지 못한다. TC 본문 원문은 context/TASK-0d.md 2절에 있다(같은 git_blob). 이 파일은 tested-by TC 목록과 ADR 해당 절을 싣는다. 시그니처는 context/TASK-0a.md 1절이다.

## 1. tested-by TC

원본: product/epics/epic-20261220/test-plan.md (git_blob e1d2c54cbfbad06d67c279a1206bd578a499eb4c).

| TC | oracle | 제목 |
|---|---|---|
| TC-epic-20261220-010 | integration | 1만 번 발급 등급 분포가 확률표와 맞고 같은 요청 키는 같은 결과 |
| TC-epic-20261220-011 | integration | 발급 코드와 뽑기 화면 번들에 시드 난수 0곳 |
| TC-epic-20261220-012 | integration | 열 등급 결과 화면의 번호·이름·그림·시조·여덟 항목·본편 길 순서 |
| TC-epic-20261220-013 | integration | 새 판 결과 화면 저장·공유와 공유 이벤트 |
| TC-epic-20261220-014 | integration | 흉 계열에도 본편 길과 본편 이벤트 |
| TC-epic-20261220-015 | widget | 문구 풀 칸마다 3줄 이상, 흉·건강 기준표 |
| TC-epic-20261220-016 | widget | 등급마다 SVG 2장 이상, 등급끼리 같은 파일 없음 |
| TC-epic-20261220-017 | integration | 옛 일곱 단계 기록 결과 주소와 기록 값 불변 |
| TC-epic-20261220-018 | integration(baseline: green) | 옛 기록 셋이면 네 번째 막힘 |
| TC-epic-20261220-019 | integration | 구매 기록 없어도 유료 내용 전부, 가격·구매·결제 0 |
| TC-epic-20261220-020 | integration | 결제 주소 직접 열기 307, 결제 요청·모듈·구매 이벤트 0 |

TC-011 의 시드 난수 검사 중 장면 청크 몫은 TASK-2 가 장면을 들인 뒤에도 0곳이어야 한다. 이 task 는 발급 코드와 지금 청크에서 0 을 만든다.

## 2. ADR-0069 2.3 발급과 저장

원본: product/decisions/adr/0069-omikuji-hex-box-slips-free-open.md (git_blob edb1ef8f1c648f53b8c77b74b261d79aa517a5e2). 표 DDL 은 context/TASK-0a.md 2절.

- 발급 `issueSlip` 은 ADR-0035 의 insert-select 한 문장 꼴을 따른다.
  - 회차 = 같은 토큰·KST 날짜의 `omikuji_draws` 행 수 + `omikuji_slips` 행 수 + 1. 합이 3 이상이면 넣지 않는다.
  - 동시 요청이 같은 회차를 잡으면 `unique (draw_token, kst_day, draw_index)` 가 막고 다시 읽는다.
- 같은 요청 키: 넣기 전에 두 표에서 (토큰, 요청 키)를 찾는다. 있으면 처음 행을 그대로 돌려준다(`replay: true`). 다시 뽑지 않는다.
- 난수는 `cryptoRandom`(`crypto.getRandomValues`)과 거절 표본 `uniformInt` 만 쓴다.
  - 등급: `OMIKUJI_SLIP_GRADE_WEIGHTS`(합 10,000) 위의 `uniformInt(random, 10000)`.
  - 막대 번호: 등급과 따로 `uniformInt(random, 100) + 1`.
  - 시조·그림 번호: 그 등급 목록 길이로 각각.
  - 여덟 항목: 항목마다 그 등급·항목 칸 길이로 따로.
- 확률표(만분율): 대길 1000, 길 1600, 중길 1400, 소길 1400, 반길 800, 말길 1000, 말소길 800, 소흉 1000, 흉 700, 대흉 300.
- 시드 난수: 운영 소스에 `createSeededRandom`·`mulberry32`·`xorshift` 0곳, 운영 `/omikuji` 청크에도 0곳.
- 응답: 200 응답에 선택 칸 `stickNo?: number` 만 더한다. 새 뽑기와 그 replay 에는 늘 있고 옛 기록 replay 에는 없다. 등급·문구는 응답에 싣지 않는다.
- `DrawStore` 에 `issueSlip`·`findSlipByDay`·`findSlipByRequestKey` 를 더하고 130일 지우기 `purgeIssuedBefore` 는 두 표 모두. D1·파일·메모리 세 구현이 같은 규칙이다.
- 공유 ID: `omikuji_draw_shares` 에 새 뽑기 `draw_id` 도 넣는다. `findByShareId` 는 `omikuji_slips` 먼저, 없으면 `omikuji_draws`. 새 등급 공유 페이지 미리보기는 공통 그림 한 장(TASK-0a 확인 5의 기존 그림).

## 3. ADR-0069 2.5 문구 풀과 등급 그림

- 모듈 `content/omikuji/slips.ko.ts`. 등급 열 값·한국어·한자, 항목 여덟 키 순서 `wish`·`waiting`·`lost`·`travel`·`business`·`study`·`love`·`health`(소원·기다리는 사람·잃은 물건·여행·장사·학업·연애·건강).
- 문구: 80칸마다 3줄 이상, 같은 칸 중복 0. 시조: 등급마다 3편 이상(초장·중장·종장). 그림: 등급마다 SVG 2장 이상, 두 등급이 같은 파일 쓰지 않음.
- 문구와 시조는 새로 짓고 신사 원문을 옮기지 않는다. 흉 계열 문구는 겁주지 않고 할 일로 끝낸다. 건강 문구에 병명 판정·약 이름·치료 권유 0.
- 기준표를 `HYUNG_SLIP_FORBIDDEN_TERMS`·`HEALTH_FORBIDDEN_TERMS` 로 옮긴다(표는 context/TASK-0d.md 3절).
- `validateOmikujiSlips(pool)` 이 위반 목록을 낸다. 필수 게이트 단위 시험이 위반 0 과 양성 대조를 본다.
- 그림은 Claude 가 짠 SVG, 파일 `public/omikuji/art/<grade>-<n>.svg`. Recraft·Lottie 쓰지 않음. `<img>` 로 싣고 대체 텍스트는 그림 항목의 `alt`.
- 그림 결(UXDR-0064 2절, git_blob bcc4e5a332bf496d59332a7e12abba4164b3e0a2): 채움 없는 1.5~2px 먹선, 구름 말림 꼴. 새 색·서체 없음.

## 4. ADR-0069 2.6 결과 화면 두 판

- `loadResultView` 는 (토큰, 날짜, 회차)로 `omikuji_slips` 를 먼저 찾는다. 있으면 쪽지 판: 번호 줄 → 등급 이름(한국어와 한자) → 그림 → 시조 세 줄 → 여덟 항목 → 오락 안내 → 본편 길.
- 없으면 `omikuji_draws` 를 찾아 옛 판(옛 문구 풀 `OMIKUJI_VERSES_KO`·옛 수묵화·옛 흉 규칙). 이 읽기 길은 쓰기 문장을 부르지 않는다.
- 새 판의 흉 계열도 본편 길을 둔다. 옛 흉 규칙은 옛 판에만.
- 결과 화면 noindex 그대로. 뽑기 화면 제목·설명·주소는 바꾸지 않는다.

결과 화면 문구와 배치의 정본은 UX-epic-20261220-02 (git_blob 1d68c30e6c90a2421adad3e1dc89ea336e9b6005): 종이 영역은 card 바탕 한 장(반경 16, 1px line), 항목 줄은 두 단(항목 이름 폭 88, gold-soft 14px 600, 풀이 16/1.8), 주 행동은 본편 길 「생년월일로 교차운세 보기」 하나(gold). 번호 줄은 「第 N 番」. 저장·공유·다시 뽑기는 테두리 버튼. 본편 길 안내 「생년월일을 넣으면 사주, 서양 점성술, 수비학, 태국 점성술 네 가지 풀이를 겹친 내 운세를 볼 수 있어요. 모든 풀이를 결제 없이 볼 수 있어요.」

## 5. ADR-0069 2.8 무료 열기

- `FREE_OPEN = true` 상수 하나(TASK-0a 스텁은 false). 유료 자리를 그리는 모든 서버 판정이 맨 앞에서 본다. 순서 「무료 열기 → 확정 구매 → 광고 열기 → 광고 모드 제안 → 지금 그대로」.
- 무료 열기면 가격·구매 버튼·결제 링크·붙박이 구매 바·블러 미리보기를 그리지 않는다. 유료 자리 목록은 TASK-0a 가 확정한 `impl/TASK-0a.md` 목록이다.
- 결제 화면 주소를 직접 열면 그 상품 리포트 주소로 307, 정할 수 없으면 첫 화면. 결제 시작 서버 함수는 구매 기록을 만들기 전에 `free_open` 결과 코드로 거절한다.
- 클라이언트 번들에서 `@portone/browser-sdk` import 0곳(사용처를 렌더 길에서 뗀다).
- 웹훅·환불 스크립트·구매 기록 표는 그대로 둔다.
- 무료 열기 화면은 열람 시각 저장 API(ADR-0001)를 부르지 않는다.
- 배포 전 구매자도 같은 본문. 광고 모드 스위치는 건드리지 않는다. 약관·환불 문구는 바꾸지 않는다.
- 리포트 화면 정본 UX-epic-20261220-03 (git_blob 0916b27307f238db2db64f86d7b34ed930b6bab0): 무료 안내 「모든 풀이를 결제 없이 볼 수 있어요.」(`ux.epic_20261220.03.free_note`), 글자 링크 「흔들어 오늘의 운세 뽑기」(`.03.omikuji_link`), 오류 「상세 풀이를 불러오지 못했어요.」(`.03.load_error`)와 「다시 불러오기」(`.03.reload_button`). 절은 모두 펼침, 채움 버튼 없음.

## 6. ADR-0069 7절 CI 체크

CIC-0001(필수) 다섯 명령은 context/TASK-0a.md 5절. CIC-0002(비필수) `corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json`.
