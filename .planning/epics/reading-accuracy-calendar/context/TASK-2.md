# TASK-2 정본 사본

워커는 Product 저장소를 읽지 못한다. TASK-2 가 따르는 원문 사본이다. 바뀐 값의 기준은 `context/TASK-0d.md`(기대값 표)와 `context/TASK-1.md`(결정)다.

| 사본 | 원본 경로(Product) | git_blob |
|---|---|---|
| 테스트 계획 | epics/reading-accuracy-calendar/test-plan.md | 363f9fa03c7a73711c740fbd659a57e2e6849741 |
| ADR | decisions/adr/0080-birth-clock-lunar-ut-thai-sources.md | 3c3d065c912920e76106dd7d91787adcdcc4c1fb |
| release.json | epics/reading-accuracy-calendar/release.json | 0a805d5318811f3c5fff50d132f2c61ff46f9fbf |

## 1. 테스트 계획 5절 사본(회귀 보존)

- ADR-0033 절입·기둥 시험과 `pillar-golden.json`: 연주·월주는 출생 순간의 한국 표준시로 정해 바뀔 수 있다. 골든 행 처리는 ADR-0080 2.8 끝 문단대로다(경계 표 기준과 같으면 기대값을 경계 표 값으로, 보정 없는 만세력 기준이면 그 행을 빼고 시험 계획 N절에 남긴다). 그 밖의 행이 바뀌면 회귀다.
- ADR-0071·0072 만세력·택일·토정비결·띠 시험: 음력이 한 벌이라 함께 바뀐다. 바뀐 기대값은 음력 기준값(`fixtures/kasi-lunar-months.json`)과 같아야 하고 기준값에 없는 달이 바뀌면 회귀다.
- ADR-0073 재생성·덤프 시험과 앞 증분 인수 시험(TC-reading-accuracy-fix-*): 유형 자료는 재생성으로 바뀌고 기대값은 재생성이 받는다. 바꾸기 전 덤프를 견주는 앞 증분 TC 는 그 에픽 덤프를 그대로 쓴다. 태국 요일 경계(TC-reading-accuracy-fix-006·007)는 이 에픽이 바꾸지 않아 green 이어야 한다.
- ADR-0032 유형 페이지·sitemap 시험: 주소 목록이 그대로라 green 이어야 한다.
- 앞 에픽 이벤트 시험(epic-20261116-i4·result-expectation-gap-2): 이벤트 이름·매개변수·세는 시점이 그대로라 green 이어야 한다.
- ADR-0019 문체 검사·ADR-0075 한국어 문구 판: 기준 문구 한국어 글도 이 검사를 통과해야 한다. 검사를 끄지 않는다.

## 2. tested-by TC

TC-reading-accuracy-calendar-007·011·012·013. 원문은 `context/TASK-0d.md` 4절이다. 이 task 가 앞 에픽 시험·골든을 고친 뒤에도 재생성 결정성(011·012)과 주소 목록(007), 내부 경로 import 0(013)이 유지되는지 본다.

## 3. release.json 사본

```json
{
  "target": "cloudflare-workers",
  "build": {"command": "corepack pnpm --filter @crossfate/web release:build", "output_dir": "apps/web/.open-next", "cwd": "."},
  "smoke": [
    {"path": "/", "tc": "TC-reading-accuracy-calendar-007", "expect_text": "교차운세"},
    {"path": "/type/%EA%B5%AC%EB%A6%84%EC%9D%84-%EB%94%9B%EB%8A%94-%EB%A7%A4", "tc": "TC-reading-accuracy-calendar-007", "expect_text": "구름을 딛는 매"}
  ],
  "analytics": {"provider": "ga4", "measurement_env": "GA4_MEASUREMENT_ID"},
  "db_migrations": []
}
```
