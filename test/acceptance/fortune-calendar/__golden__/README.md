골든 TC-fortune-calendar-025 커밋 e21b5e2 / TC-fortune-calendar-050 커밋 3ff54c4 / 렌더 기준 epic root 1a5b83f. 다시 쓰려면 `corepack pnpm test <시험 파일> -u` 로 돌린다.
epic-20261104 TASK-12: 결과 골든 아홉 개(`result-r-x.closed`·`match-m-fc-x.closed`·비한국어 일곱 로캘 `*.result`)를 TASK-4 가지(`feat/epic-20261104-TASK-4`) 위에서 `-u` 로 다시 뽑았다. 바뀐 것은 해요체·운영자 검토 83건 판으로 고친 한국어 문장뿐이다(비한국어 판도 ko 로 그리는 결과 본문·출생 시각 안내 칸).
epic-20261104 TASK-5 앞 에픽 인수 시험 이전: `match-m-fc-x.closed`·`result-r-x.closed`·`en.match`·`en.result` 넷을 TASK-5 머지(08de1663) 뒤 렌더로 `-u` 로 다시 뽑았다. 바뀐 것은 궁합 머리 눈썹 제거·보내기 상자·잠긴 궁합 배치(ADR-0029 2.8)와 결과 배치(ADR-0029 2.1)뿐이고 본문 글은 그대로다. 나머지 일곱 로캘 골든 열넷은 그대로 두었다. 새 판이 그 로캘에 한국어 문구를 그리는 것이 승인 문서에 없어서 apps/web 수리를 기다린다.
영어 유형 목록 열기(PR #1139): 메뉴에 유형 목록 칸이 하나 늘어 `en.*` 와 영어 메뉴를 쓰는 `ar.*`·`id.*`·`zh-hans.*` 를 `-u` 로 다시 뽑았다. `ja.result` 는 출처 줄 이름 세 개가 바뀌었다.
번체·태국어·베트남어 결과 문장과 유형 화면(feat/result-type-locales-3): `zh-hant.*`·`th.*`·`vi.*` 를 `-u` 로 다시 뽑았다. 결과의 성격·재물·시기 문장이 세부형 문장으로 바뀌고 근거 보기에 출처 줄이 붙었고 메뉴에 유형 목록이 더해졌다. `th.result` 의 올해 요약은 한 줄이 세 줄이 됐다.
번체 중국어·태국어·베트남어 산통(PR #1142): 메뉴에 산통 칸이 하나 늘어 `zh-hant.*`·`th.*`·`vi.*` 를 `-u` 로 다시 뽑았다.
