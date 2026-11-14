# context TASK-27 — 「이 결과 지우기」 Key 의 ADR 절·화면 명세 줄

S4b 워커는 Product 저장소를 읽지 못한다. 아래는 2026-11-14 S3 재실행(이번 실행) 판의 원문 사본이다. TC-001 원문은 `context/TASK-26.md` 2절이다.

## 1. 출처

| 원본 경로(Product) | git_blob | 실린 곳 |
|---|---|---|
| decisions/adr/0029-result-order-checkout-page-legal-edition-events.md | ffd3357d28f0623caa5edaa64a29613c6ab90d6c | 2.1 결과 본문 밖 뒤쪽 문단, 6절 `NextActions` 뒤 주석(아래 2절) |
| epics/epic-20261104/ux/screens/UX-epic-20261104-03.md | 5af5dcf08005b0e2e3ede180412c4a95c62669d1 | default 절 지우기 줄, creator-end 절(아래 3절) |
| epics/epic-20261104/ux/keys.md | b42aace737f22457d8c106326c79afc60dcc1a9f | `03.delete_result` 행(`context/TASK-26.md` 4절) |

## 2. ADR-0029 원문

2.1 「결과 본문 밖 뒤쪽」 앞부분: 「`result_body` 다음에 다음 행동 덩어리 `ux.epic_20261104.03.next_actions`(첫 자식 「궁합 보러 가기」 `match_button` → 지금 결과 공유 상자 → 지금 그룹 자리), 그 다음 지금 「이 결과 지우기」(`ux.epic_20261104.03.delete_result`)가 결과 본문 밖 맨 끝이다. 지우기 요소는 기존 요소에 Key 만 처음 단다. 보이는 조건(그 결과를 소유한 브라우저)·지우는 동작·확인 단계·글 「이 결과 지우기」 는 지금 그대로이고 주 버튼 꼴을 쓰지 않는다(UX-epic-20261104-03 creator-end). 다른 브라우저에서 지금 보이지 않으면 그대로 렌더 트리에 없다.」

6절 `NextActions` 뒤 주석:

```text
// 기존 「이 결과 지우기」 컴포넌트(경로는 TASK-0a 가 N절에 적는다): export·props 그대로. 지우기 조작 요소에 data-ux-key ux.epic_20261104.03.delete_result 를 단다
//   자리는 next_actions 다음 형제, result_body 밖 맨 끝. 보이는 조건·동작·확인 단계·글 그대로. 주 버튼 클래스를 쓰지 않는다
```

S4a 주: 「export·props 그대로」 는 기존 호출을 바꾸지 말라는 뜻으로 읽었다. 같은 컴포넌트를 궁합 화면이 쓰므로 화면 03 Key 를 결과 화면에만 달려면 선택 prop 하나가 필요할 수 있다(task 2절). 기존 prop 셋과 궁합 화면 호출은 바꾸지 않는다.

## 3. UX-epic-20261104-03 원문

default 절:

> - 이 결과 지우기 `delete_result`: 다음 행동 덩어리 뒤, 결과 본문 밖 맨 끝이다. 보이는 조건(지금 그 결과를 소유한 브라우저)과 지우는 동작·확인 단계는 지금 그대로다. 주 버튼 꼴을 쓰지 않는다(creator-end).

creator-end 절:

> 결과를 만든 브라우저의 아래쪽이다(REQ-epic-20261104-001, AC-epic-20261104-001 의 끝 세 덩어리).
>
> - 접힌 구획 목록 다음이 반응 항목 묶음(`ux.result_expectation_gap.03.reaction_list`)이다. 묶음 안 모양은 result-expectation-gap·e2-e3-54-23 그대로다.
> - 그다음이 다음 행동 `next_actions`(「궁합 보러 가기」 → 결과 공유 상자 → 그룹 자리)이고 shared 와 같은 꼴이다.
> - 맨 끝이 「이 결과 지우기」 `delete_result` 다. 위 덩어리와 line 한 줄로 떨어뜨린 낮은 강조의 글자 조작(muted 14px 600 밑줄, 누르는 자리 44px)으로 그렸다. 실제 꼴·확인 단계는 지금 그대로이고 이 시안은 자리와 순서를 보인다.
> - 다음 행동 덩어리가 화면에 들어와 고정 구매 막대는 숨어 있다.

S4a 주: 시안의 꼴(14px 600·line 한 줄)은 「실제 꼴은 지금 그대로」 라 이 task 에서 바꾸지 않는다.

## 4. S4a 가 본 Source 값(epic root, 2026-11-15)

- `apps/web/components/DeleteReading.tsx`: `"use client"`, props `{ readingId, locale, t }`, `<details className="mt-10"><summary …>{t.summary}</summary><form …>…</form></details>`.
- `apps/web/app/[locale]/result/[id]/page.tsx` 440~449줄: `nextActions`(또는 `StartSlot` 으로 감싼 것) 다음 `{owner && <DeleteReading readingId={id} locale={locale} t={ui.deleteReading} />}`. `result_body` 는 423~438줄 래퍼 안이다.
- `apps/web/app/[locale]/match/[id]/page.tsx` 221줄: `{ownId && <DeleteReading readingId={ownId} locale={locale} t={ui.deleteReading} />}`.
- `apps/web/i18n/ko/ui.json` `deleteReading.summary` = 「이 결과 지우기」.
- 앞 에픽 렌더 골든(`**/__golden__/**`)에 「이 결과 지우기」 요소가 든 파일은 없다(처리방침 글 골든 둘만 그 낱말을 담는다). 이 변경으로 다시 뽑을 스냅숏은 없을 것으로 본다.
