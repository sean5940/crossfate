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
~/.ai-config/rust-bin/aic-task-index-sync sync ad-mode-global-redo     # 세 컬럼을 task에 맞춘다
~/.ai-config/rust-bin/aic-task-index-sync verify ad-mode-global-redo   # 어긋난 셀 0건이어야 한다
```

| Task | 제목 | 상태 | 의존성 | 검증 항목 수 |
|---|---|---|---|---|
| [TASK-0a](./TASK-0a.md) | ADR-0061 6절 심볼 자리와 시험 대역(광고 동의·prepare 드라이버·새 메시지 칸) | done | _N/A_ | 6 |
| [TASK-0d](./TASK-0d.md) | 인수 시험 TC-001~008 작성과 앞 에픽 인수 시험의 미리 준비 꼴 고침 | done | TASK-0a | 6 |
| [TASK-0m](./TASK-0m.md) | 진입 웨이브 머지 게이트 | done | TASK-0a, TASK-0d | 2 |
| [TASK-1](./TASK-1.md) | 광고 미리 준비, 까닭별 대체 안내, 중간 이탈과 다시 보기, 이벤트 자리 옮김 | done | TASK-0m | 7 |
| [TASK-2](./TASK-2.md) | TASK-1 을 막은 QA 소유 시험을 테스트 계획대로 고친다(시험 수정) | done | _N/A_ | 3 |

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

TASK-2 는 S4b 하네스가 TASK-1 의 `needs_test_fix` 로 만든 시험 수정 task 다. TASK-1 PR 가지에서 갈라져 그 가지로 머지됐다.

```
TASK-0a
  ↓
TASK-0d
  ↓
TASK-0m
  ↓
TASK-1  ←  TASK-2 (TASK-1 PR 가지로 머지)
```

## N. Notes

- 2026-12-02 S4a 엔지니어 반복 1(앞 실행). 직전 findings 없음.
- 구현 task 는 TASK-1 하나다(ADR-0067). 패널·리듀서·드라이버·메시지가 한 흐름이라 나누면 영향 경로가 겹친다.
- TASK-0b 를 두지 않는다. 이 저장소에서 `test/acceptance/`·`integration_test/acceptance/` 는 QA 소유(Product `pipeline.yaml` `owns.qa.source`)라 엔지니어 TASK-0a 가 쓰면 `foreign_owned` 로 막힌다. 앞 에픽(ad-open-global, svg-css-8-280ms)처럼 QA task TASK-0d 가 TASK-0a 뒤에서 인수 시험을 쓰고 `authors` 를 모두 가진다. 테스트 계획이 「TASK-0b」 라 부르는 자리가 TASK-0d 다.
- TASK-0c 를 두지 않는다. `.github/workflows/ci.yml` 에 CIC-0001·CIC-0002 job 이 이미 있다(ADR-0003 7절). CIC-0001 테스트 명령이 `corepack pnpm test --exclude '**/acceptance/**'` 로 인수 시험을 뺀다(plan-infra-05·07).
- 드레인 설정: 작업 디렉토리 루트 `ultra.config.json` 은 Source 루트 정본(`/Users/green5940/Source/crossfate/ultra.config.json`)으로 이어진 심볼릭 링크라 고치지 않았다. 이 세션은 `--restricted` 라 그 파일을 열지 못한다. ADR-0061 7절은 그 파일의 gates 다섯 명령이 CIC-0001 과 글자까지 같다고 적었다.
- 웹 venture 기본 task(SEO·지표 동의 배너·바닥 법적 링크)를 두지 않는다. `release.json` 의 `target` 이 `none` 이다(plan-infra-08 해당 없음). 지표 이벤트 TC 는 TC-006·007 로 인수 시험에 들어 있다(plan-qa-06).
- 외부 도구: 새 도구 없음. 등록부의 Cloudflare(Workers·Pages·도메인)·Cloudflare D1·GA4 줄 그대로다.
- 2026-12-02 S4a 재계획(새 S3 승인 뒤) 엔지니어 반복 1. 직전 findings 없음(입력 사본에 findings 디렉터리가 없다).
  - 새 S3 승인 묶음에서 바뀐 것은 셋이다. ADR-0061 은 N절 기록만 늘었고 2절·6절·7절 결정과 시그니처가 같다(blob ecc2342b → 2f17ff44). 테스트 계획은 두 문장이 늘었다(blob 42ce510b → 2881f1e3). 1절 「패널 렌더」 의 감싸개째 렌더와 `adConsent` 칸, 5절의 「위 넷 밖 앞 에픽 시험은 준비 기다림 줄만 더한다」 다. release.json 은 `adr` 가 `ADR-0061` 로 고쳐졌다.
  - 두 문장은 TASK-0a·TASK-0d 의 구현 발견(Product discoveries.md)을 계획에 옮긴 것이다. 머지된 인수 시험이 이미 그 꼴이다. TC·AC 대응·oracle·baseline 은 그대로라 새 task 가 필요 없다.
  - 모든 task 가 done 이다(TASK-1 evidence `verify-ad-mode-global-redo-TASK-1-d27a1212864f`). task 본문은 박제라 고치지 않았다. 이 INDEX 는 상태 열과 TASK-2 행을 task 파일에 맞췄다.
  - context/TASK-0a·0d·1.md 의 원본 blob 을 새 승인본으로 바꿨다. 바뀐 두 문장은 context/TASK-0d.md 2절·5절 사본에 더했다. release.json blob 도 7facc377 로 고쳤다.
- 상류 확인 요청(S3 고칠 거리, 막지는 않는다):
  1. 테스트 계획 5절 「고치지 않는 것」 에 TC-ad-open-global-005·006 이 남아 있다. 그러나 ADR-0061 2.2 의 첫 phase 가 `preparing` 이라 두 TC 의 SSR `watch_button` 단언은 TASK-1 뒤 red 다. TASK-0d 가 기본 갈래로 고쳐 머지했다(context/TASK-0d.md 5절 S4a 더함). 5절 고칠 목록으로 옮기기를 권한다.
  2. ADR-0061 2.1 의 앞 에픽 TC 목록은 여전히 002·003·007 이다. `failNotFinished` 를 읽는 것은 004 이고 009 도 바뀐다(테스트 계획 N절 확인 요청 1과 같다).
- 2026-12-02 S4a 재계획(공유 DESIGN.md 변경으로 다시 돈 S3 승인 뒤) 엔지니어 반복 1. 직전 findings 없음(입력 사본에 findings 디렉터리가 없다).
  - 바뀐 상류 blob: ADR-0061 2f17ff44 → f895378c, 테스트 계획 2881f1e3 → 6a0b9da2, UXDR-0056 → 17d18233, UX-01 → b349bd80, UX-02 → 17c13cb3. PRD·analytics-spec·keys.md·release.json 은 그대로다.
  - ADR-0061 은 N절에 재실행 줄과 형제 에픽 ADR-0062 줄만 늘었다. 2.1~2.7·6절 시그니처·7절 CI 체크가 앞 승인본과 같다. 테스트 계획은 N절에 재실행 줄과 확인 요청 7 만 늘었다. TC 여덟의 문장·AC 대응·oracle·baseline·observes 가 같다. 두 화면 명세는 N절만 늘었고 3절 문구·4절 Key 가 context/TASK-0a.md 4·5절과 글자까지 같다.
  - 그래서 새 task 를 두지 않는다. 모든 task 가 done 이고 본문은 박제라 고치지 않았다. context/TASK-0a·0d·1.md 의 원본 blob 표와 사본 머리 blob 만 새 승인본으로 바꿨다.
  - 테스트 계획 확인 요청 7(ADR-0062 의 `null` → `no_consent`)은 이 에픽 task 몫이 아니다. ad-open-global-i2-redo 가 늦게 머지되면 그 에픽 task 가 「패널 렌더」 기본 `consent` 를 `'granted'` 로 바꾼다고 계획이 적었다. 이 에픽 인수 시험은 그대로다.
  - 드레인 설정: 루트 `ultra.config.json` 은 Source 루트 정본으로 이어진 심볼릭 링크라 그대로 두었다.
  - 위 상류 확인 요청 1·2 는 새 승인본에도 남아 있다(ADR-0061 2.1 목록 002·003·007, 테스트 계획 5절 「고치지 않는 것」 의 005·006).
- 테스트 계획 N절 엔지니어 확인 요청 2~6 의 답은 context/TASK-0a.md 6절과 impl/TASK-0a.md 「판정 요약」 에 있다.
