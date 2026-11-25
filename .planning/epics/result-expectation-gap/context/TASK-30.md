# TASK-30 설계 사본 — `FoldedSectionList` 의 입력 꼴(ADR-0016 6절)과 옛 `sections` 갈래

이 파일은 2026-11-25 S4a 재진입(PRD 재승인 뒤)에서 둔 사본이다. TASK-30(엔지니어, `tested-by` TC-004·005)이 따른다. 워커는 Product 를 읽지 못하므로 여기 옮겼다.

## 1. 입력 sha256 (입력 매니페스트 created 2026-11-25T13:35:52+0900)

| Product 경로 | git blob | sha256 |
|---|---|---|
| decisions/adr/0016-result-page-assembly.md | 0eb2a33e2006ceb68f4d030b106bdd4fa6995921 | 9a8da3b2c7cb7164a9ee9d93dc05fa7dbb14446c8edf64a4ef005af73593d930 |
| epics/result-expectation-gap/test-plan.md | 4afad8a1316573adc84cdbfc415f5fb1e8bd5b7d | c71fb9e05beb24ab17a5f61a966d154996804a83d196b44b1d45c2efad08bfef |

## 2. ADR-0016 원문

6절 `FoldedSectionList.tsx` 블록:

```text
apps/web/components/result-layout/FoldedSectionList.tsx   // 'use client'. sectionKey·initiallyOpen·groups 는 ADR-0029 6절이 더한 칸이고 epic root 코드에 있다
  export interface FoldedSectionProps { id: string; title: string; body: React.ReactNode; sectionKey: ResultSectionKey; initiallyOpen: boolean }   // body 는 서버가 만든 노드. 문장 구획이면 문장마다 data-ux-key=section_sentence
  export interface FoldedSectionGroupProps { id: ResultSectionGroupId; heading: string; sections: readonly FoldedSectionProps[] }
  export interface FoldedSectionListProps { groups: readonly FoldedSectionGroupProps[] }
  export function FoldedSectionList(props: FoldedSectionListProps): JSX.Element
    // Key: section_list(컨테이너) > 묶음(ADR-0029 의 section_group·section_group_heading) > 구획마다 section_toggle(button, aria-expanded, aria-controls, 높이 48px 이상) + section_body(div, id, 접힘 동안 hidden)
    // 처음 렌더(서버 HTML 포함): initiallyOpen 이 true 인 구획은 section_toggle 이 aria-expanded="true" 이고 section_body 에 hidden 이 없다. false 인 구획은 aria-expanded="false" 와 hidden (REQ-result-expectation-gap-003)
    // 펼침 상태는 구획마다 useState 이고 초깃값이 initiallyOpen 이다. 제목을 누르면 그 구획만 뒤집힌다. 처음 펼친 구획도 같다(REQ-result-expectation-gap-004). fetch·router·server action 을 부르지 않는다
    // 2026-11-21 까지의 판은 FoldedSectionListProps { sections } 이고 처음은 모두 접힘이었다. sections → groups 는 ADR-0029 2.9 가 필수 칸으로 바꿨다
```

2절 「처음 펼침」 「지금 코드」 항목의 끝 두 문장:

> S4a 첫 task 가 epic root 의 `initiallyOpenSectionKeys` 와 `FoldedSectionList` 가 위 항목들대로인지(특히 서버 렌더 HTML 의 `hidden`·`aria-expanded`, 성격 설명 구획이 없을 때 펼친 구획 0개, 처음 펼친 구획의 접기·다시 펼치기) 확인해 N절에 적는다. 어긋난 줄이 있으면 그 줄만 고치는 task 를 둔다.

2절 「처음 펼침」 의 마크업·누름 항목 원문은 `context/TASK-29.md` 4.1 에 있다.

## 3. TC 원문

TC-result-expectation-gap-004·005 의 전체 원문은 `context/TASK-29.md` 2.4·2.5 다(같은 테스트 계획 blob). 두 TC 는 `FoldedSectionList` 를 `groups` 로만 부른다.

## 4. S4a 가 Source 에서 본 것 (작업 트리 `epic/result-expectation-gap`, HEAD `b0700865`, 2026-11-25)

- `apps/web/components/result-layout/FoldedSectionList.tsx` 가 6절과 어긋난 곳은 옛 입력 갈래 하나다.
  - 41~44행: 주석 두 줄, `const legacySections = (props as { sections?: readonly FoldedSectionProps[] }).sections;`, `const allSections = legacySections ?? props.groups.flatMap(...)`.
  - 104~110행: `if (legacySections !== undefined) { return (<div data-ux-key=…section_list… className="divide-y …">{legacySections.map(renderSection)}</div>); }`.
- 그 갈래를 타는 호출은 `test/acceptance/result-expectation-gap/folded-sections.test.tsx` 62·87행 둘뿐이고 TASK-29 가 `groups` 로 옮긴다. 운영 호출(`ResultBody.tsx` 174행)과 단위 시험(`__tests__/FoldedSectionList.test.tsx`)은 `groups` 다.
- 걷은 뒤 남는 몸체: `allSections` 는 `props.groups.flatMap((group) => group.sections)`, 반환은 112행부터의 묶음 렌더 하나다. `renderSection`·`toggle`·상태·이벤트 줄은 바꾸지 않는다.

## N. Notes

- 이 task 는 처음 펼침 동작을 바꾸지 않는다. 동작은 이미 ADR 대로다(`context/TASK-29.md` 5절 표).
