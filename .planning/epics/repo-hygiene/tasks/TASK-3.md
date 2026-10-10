<!-- template: task/v1.0 -->
---
doc-type: task
template-version: task/v1.0
created: 2026-09-27
last-reviewed: 2026-09-27
status: done
epic-key: repo-hygiene
task-id: TASK-3
deps: [TASK-1]
input-docs:
  - .planning/epics/repo-hygiene/brief.md
related:
  - docs/architecture.md
  - docs/adr/0000-template.md
supersedes: null
superseded-by: null
issue: 17
---

# TASK-3: 핵심 결정을 docs/adr 로 옮기고 supabase 잔재를 지운다

## 1. 목적

- 연결되는 brief 능력 (Capability): C4, C5
- 끝나면 사용자가 무엇을 할 수 있어야 하는가: 에이전트와 운영자는 "왜 이렇게 했나"를 `docs/adr/` 에서 찾는다. 설계 스펙이 시점 박제라는 것이 문서에 적혀 있어 지금 코드와 다른 곳을 고치려 들지 않는다.

## 2. 범위

- 영향 모듈·디렉토리 (추정):
  - `docs/adr/0001-*.md` 부터 brief Q2 권고 범위의 결정마다 한 파일. 템플릿은 `docs/adr/0000-template.md` 와 `~/.ai-config/templates/outputs/adr.md.tmpl`. 근거 커밋 해시를 적는다.
  - `docs/architecture.md` 5절은 ADR 링크 목록으로 바꾸고 ADR·스펙·supabase TBD 를 닫는다.
  - `docs/superpowers/specs/2026-09-06-crossfate-design.md` frontmatter 에 시점 박제임을 표시한다(본문은 고치지 않는다).
  - AGENTS.md 「핵심 결정」 절의 ADR TBD.
  - `supabase/.temp/` 두 파일 삭제.
- 명시적 제외 (non-goals): 새 결정 만들기, 설계 스펙 본문 수정, conventions.md 의 머지 정책·커버리지·파일 크기 TBD.
- 건드리면 회귀 나는 것: AGENTS.md 가 가리키는 문서 경로(`docs/architecture.md` 5번 섹션).

## 3. 의존성

- 선행 task: TASK-1(둘 다 AGENTS.md·architecture.md 의 TBD 줄을 고친다. 병렬 worktree 충돌을 막으려고 순서를 둔다)
- 외부 자원·결정: brief Q2(옮길 결정 범위). 권고 범위와 다르게 하려면 착수 전에 사용자에게 묻는다.

## 4. 검증 기준

- [ ] V1: `docs/adr/` 에 권고 범위의 결정 수만큼 ADR 파일이 있고 각 파일이 상태·맥락·결정·결과·근거 커밋 칸을 채웠다. architecture.md 5절이 그 파일들로 연결된다.
- [ ] V2: `git ls-files supabase` 출력이 비어 있다.
- [ ] V3: AGENTS.md 와 architecture.md 에서 `grep -n "TBD"` 로 ADR·설계 스펙·supabase 관련 줄이 더는 나오지 않는다.

## N. Notes

_N/A_
