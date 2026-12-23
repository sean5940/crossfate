<!-- template: impl-plan/v1.3 -->
---
doc-type: impl-plan
template-version: impl-plan/v1.3
created: 2026-12-23
last-reviewed: 2026-12-23
status: draft
epic-key: manse-daily-taekil-i2
task-id: TASK-3
input-docs:
  - .planning/epics/manse-daily-taekil-i2/brief.md
  - .planning/epics/manse-daily-taekil-i2/tasks/TASK-3.md
  - .planning/epics/manse-daily-taekil-i2/context/TASK-2.md
related: []
supersedes: null
superseded-by: null
---

# Impl: TASK-3 만세력·일진·택일 쪽의 대체 언어 링크 기대값

## 판정 요약

- 고친 것: `test/acceptance/global-reach-10k/hreflang.test.ts` 의 x-default 구간 하나다.
- 까닭: 옛 시험은 모든 한국어 쪽에 x-default 를 요구했다. 이번 에픽은 만세력·일진·택일 쪽에 대체 언어 링크를 달지 않기로 정했다.
- 지금 판정할 것: 없음.

## 6. 자가검증 기록

| batch | V 대조 | graphify | revert-to-red | 테스트 |
|---|---|---|---|---|
| 시험 기대값 | V1·V2·V3 충족 | 해당 없음(제품 코드 변경 없음) | 고치기 전 1건 실패. 실패 줄은 `/manse`·`/iljin`·`/taekil` 셋뿐이었다 | `hreflang.test.ts` ← V2 |

### V1 바꾼 줄과 계획 원문

| 바꾼 줄 | 따른 원문 |
|---|---|
| 종류가 `date_tool` 인 쪽이 `/iljin`·`/manse`·`/taekil` 셋인지 본다 | `context/TASK-2.md` 38행(ADR-0081 2.8) 「종류 `date_tool` 을 더하고 `PAGE_KIND_LOCALES.date_tool` 은 `['ko']` 다」, 20행(2.1) 「공개 주소는 … `/manse`·`/iljin`·`/taekil` 이다」 |
| 그 세 쪽의 대체 언어 링크가 0개인지 본다 | `context/TASK-2.md` 124행(TC-manse-daily-taekil-i2-008) 「`<link rel="alternate" hreflang>` 이 0개다.」 |
| x-default 검사에서 `date_tool` 만 뺀다. 나머지 쪽의 기대값은 그대로다 | `context/TASK-2.md` 38행 「PRD 5절에 따라 hreflang 은 달지 않는다」, `global-reach-10k/context/TASK-0d.md` 153행 「한국어 판이 있는 페이지의 x-default href 는 접두어 없는 한국어 주소다」 |

### V2 실행 결과

- 명령: `~/.ai-config/rust-bin/aic-gate-verify run --base origin/feat/manse-daily-taekil-i2-TASK-2 --only test/acceptance/global-reach-10k/hreflang.test.ts`
- 고치기 전: `GATE_PARTIAL_RESULT=red checks=1 sha=d077f836 files=1`
- 고친 뒤: `GATE_PARTIAL_RESULT=green checks=1 sha=d077f836 files=1`

### V3 변경 파일

- 시험 파일 하나와 이 문서 하나다.

## N. Notes

- 가정: 앞 에픽 계획의 x-default 문장보다 이번 에픽의 새 결정이 세 쪽에서 앞선다. 계획 문서는 고치지 않았다.
- 「대체 언어 링크가 없는 쪽을 모두 뺀다」로 하지 않았다. 그러면 다른 쪽이 링크를 빠뜨려도 시험이 놓친다. 그래서 쪽 종류로 좁혔다.
