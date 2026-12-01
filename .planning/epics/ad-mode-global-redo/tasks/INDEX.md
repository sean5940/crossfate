<!-- template: task-index/v1.0 -->
---
doc-type: task-index
template-version: task-index/v1.0
created: 2026-12-02
last-reviewed: 2026-12-02
status: active
epic-key: ad-mode-global-redo
input-docs:
  - .planning/epics/ad-mode-global-redo/brief.md
related: []
supersedes: null
superseded-by: null
---

# ad-mode-global-redo — Task Index

## 1. 개요

광고 모드의 광고 열기 패널이 마운트 때 광고 동의를 읽고 광고를 미리 준비한다(ADR-0061). 광고 없음 세 까닭(no_fill·unsupported·no_consent)과 중간 이탈을 서로 다른 안내·다음 행동으로 보인다. 지표 이벤트 자리를 판정 지표 정의에 맞춘다. 결제 모드는 바꾸지 않는다.

- brief: [brief.md](../brief.md)
- 리뷰: _N/A_

## 2. Task 목록

상태·의존성·검증 항목 수는 각 `tasks/TASK-N.md`에서 파생된다. 표를 손으로 고치지 말고 task 파일을 고친 뒤 아래를 돌린다.

```bash
python3 ~/.ai-config/scripts/task_index_sync.py sync ad-mode-global-redo     # 세 컬럼을 task에 맞춘다
python3 ~/.ai-config/scripts/task_index_sync.py verify ad-mode-global-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0061 6절 심볼 자리와 시험 대역(광고 동의·prepare 드라이버·새 메시지 칸) | todo | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~008 작성과 앞 에픽 인수 시험의 미리 준비 꼴 고침 | todo | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | todo | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 광고 미리 준비, 까닭별 대체 안내, 중간 이탈과 다시 보기, 이벤트 자리 옮김 | todo | TASK-0m | 7 |

### TC 배정

| TC | oracle | 작성(authors) | 검증(tested-by) |
|---|---|---|---|
| TC-ad-mode-global-redo-001 | widget | TASK-0d | TASK-1 |
| TC-ad-mode-global-redo-002 | widget | TASK-0d | TASK-1 |
| TC-ad-mode-global-redo-003 | widget | TASK-0d | TASK-1 |
| TC-ad-mode-global-redo-004 | widget | TASK-0d | TASK-1 |
| TC-ad-mode-global-redo-005 | widget | TASK-0d | TASK-1 |
| TC-ad-mode-global-redo-006 | widget(EVT-04·01) | TASK-0d | TASK-1 |
| TC-ad-mode-global-redo-007 | widget(EVT-02·03) | TASK-0d | TASK-1 |
| TC-ad-mode-global-redo-008 | integration, baseline: green | TASK-0d | TASK-1 |

### AC 덮기

| AC | TC | task V |
|---|---|---|
| AC-ad-mode-global-redo-001 | TC-001 | TASK-1 V2 |
| AC-ad-mode-global-redo-002 | TC-002 | TASK-1 V2 |
| AC-ad-mode-global-redo-003 | TC-003 | TASK-1 V2 |
| AC-ad-mode-global-redo-004 | TC-004 | TASK-1 V2 |
| AC-ad-mode-global-redo-005 | TC-005 | TASK-1 V2 |
| AC-ad-mode-global-redo-006 | TC-006 | TASK-1 V2 |
| AC-ad-mode-global-redo-007 | TC-007 | TASK-1 V2 |
| AC-ad-mode-global-redo-008 | TC-008 | TASK-1 V2, TASK-0d V3 |

## 3. 실행 순서

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1
```

## N. Notes

- 2026-12-02 S4a 엔지니어 반복 1. 직전 findings 없음(입력 사본에 findings 디렉터리가 없다).
- 구현 task 는 TASK-1 하나다(ADR-0067). 패널·리듀서·드라이버·메시지가 한 흐름이라 나누면 영향 경로가 겹친다.
- TASK-0b 를 두지 않는다. 이 저장소에서 `test/acceptance/`·`integration_test/acceptance/` 는 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 TASK-0a 가 쓰면 `foreign_owned` 로 막힌다. 앞 에픽(ad-open-global, svg-css-8-280ms)처럼 QA task TASK-0d 가 TASK-0a 뒤에서 인수 시험을 쓰고 `authors` 를 모두 가진다. 테스트 계획이 「TASK-0b」 라 부르는 자리가 TASK-0d 다.
- TASK-0c 를 두지 않는다. `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 job 이 이미 있다(ADR-0003 7절). CIC-0001 테스트 명령이 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 시험을 뺀다(plan-infra-05·07).
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 고치지 않았다(이 세션은 `--restricted` 라 열지도 못했다). ADR-0061 7절은 입력 `settings/local-gates.json` 의 gates 다섯 명령이 CIC-0001 과 글자까지 같다고 적었다.
- 웹 venture 기본 task(SEO·지표 동의 배너·바닥 법적 링크)를 두지 않는다. `release.json` 의 `target` 이 `none` 이다(plan-infra-08 해당 없음). 지표 이벤트 TC 는 TC-006·007 로 인수 시험에 들어 있다(plan-qa-06).
- 외부 도구: 새 도구 없음. 등록부의 Cloudflare(Workers·Pages·도메인)·Cloudflare D1·GA4 줄 그대로다.
- 상류 확인 요청(S3 고칠 거리, 막지는 않는다):
  1. 테스트 계획 5절 회귀 목록에 TC-ad-open-global-005(`task3-screens.test.ts` 414행)와 006(473행)이 빠졌다. 둘 다 광고 모드 SSR 의 `watch_button` 을 단언하는데 ADR-0061 2.2 의 첫 phase 가 `preparing` 이라 TASK-1 뒤 red 가 된다. TASK-0d 가 기본 갈래로 고친다. CR 로 5절에 더하기를 권한다.
  2. ADR-0061 2.1 은 고칠 앞 에픽 TC 를 002·003·007 로 적었다. `failNotFinished` 를 읽는 것은 004 다(테스트 계획 N절 확인 요청 1과 같다).
  3. `release.json` 의 `adr` 칸이 임시 ID `ADR-9001` 이다. 번호를 받은 ADR-0061 로 고쳐야 한다.
- 테스트 계획 N절 엔지니어 확인 요청 2~6 의 답은 context/TASK-0a.md 6절에 적었고 TASK-0a 가 구현 문서에 옮긴다.
