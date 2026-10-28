<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-10-28
last-reviewed: 2026-10-28
status: done
epic-key: seo-geo-aeo
task-id: TASK-0m
deps: [TASK-0a, TASK-0b, TASK-0c, TASK-0d]
kind: gate
owner_function: null
risk: low
input-docs:
  - .planning/epics/seo-geo-aeo/brief.md
related: []
supersedes: null
superseded-by: null
evidence: gate-seo-geo-aeo-TASK-0m
---

# TASK-0m: 웨이브 2 진입 웨이브(스텁·인수 테스트)가 epic root 에 머지된 것을 확인하는 머지 게이트

## 1. 목적

- 연결되는 brief 능력 (Capability): 하네스 ADR-0009(ai-config `docs/adr`) 2.3 의 머지 게이트. Product ADR-0009(공개 페이지 등록표)와 다른 문서다. 웨이브 2 진입 웨이브가 epic root `epic/seo-geo-aeo` 에 들어간 뒤에만 웨이브 2 구현 task(TASK-6·7·8·9)가 열린다.
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 웨이브 2 구현 task 워커가 새 스텁과 고친 인수 테스트가 모두 든 epic root 에서 시작한다.

## 2. 범위

- 영향 모듈·디렉토리 (추정): 없음. 워커가 claim 하지 않고 L0 가 머지를 확인해 done 을 쓴다.
- 명시적 제외 (non-goals): 코드·문서 변경.
- 건드리면 회귀 나는 것 (이미 맞게 도는 코드·설정): 없음.

## 3. 의존성

- 선행 task: TASK-0a, TASK-0b, TASK-0c, TASK-0d(0c·0d 는 웨이브 1 에서 done 이고 웨이브 2 에서 바뀌지 않았다)
- 외부 자원·결정: 진입 웨이브 PR 머지(사람 또는 L0)

## 4. 검증 기준

- [ ] V1 [static]: 웨이브 2 의 TASK-0a·0b PR 이 `epic/seo-geo-aeo` 에 머지됐고 각 머지 커밋이 `git merge-base --is-ancestor <머지 커밋> origin/epic/seo-geo-aeo` 로 참이다. TASK-0c·0d 는 웨이브 1 머지 커밋으로 같은 확인이 참이다.
- [ ] V2 [static]: `origin/epic/seo-geo-aeo` 끝 커밋의 CIC-0001 이 green 이고 CIC-0002 실행에 `ultra-acceptance-report` artifact 가 있으며 그 보고에서 TC-seo-geo-aeo-010·015 가 통과한다.

## N. Notes

- 웨이브 2 재계획(2026-10-28): S3 재승인으로 이 게이트를 다시 열었다. 웨이브 1 게이트 기록은 `gate-seo-geo-aeo-TASK-0m` 이다.
