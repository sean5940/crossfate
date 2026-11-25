# TASK-0a 설계 사본

TASK-0a(스텁·공용 값·확인 기록) 워커가 읽는다. 인용(`> `)은 원문 그대로이고 S4a 주는 따로 적는다. 다른 task 의 설계 사본은 `context/TASK-0d.md`(TC 원문), `context/TASK-1.md` 다.

| 원본(Product) | git_blob |
|---|---|
| decisions/adr/0048-save-gap-structure.md | 4a466de3b9ed13b3ea1db9d8c2784659038b2926 |
| decisions/uxdr/0040-save-gap-and-signoffs.md | 60ee65d24dfdfdf3993ffafc62da85c250085645 |
| epics/omikuji-draw-i6/prd.md | d6e52dadf37b10d40053a1365ead43785d72c4ef |
| epics/omikuji-draw-i6/test-plan.md | 72c7f76cc88f498245f9e123860f676215ad664f |
| epics/omikuji-draw-i6/ux/keys.md | dc0c4cfd0434e8886d2bcda743546563b78c4e1b |

## 1. ADR-0048 6절 공개 API 시그니처(원문)

원본: `decisions/adr/0048-save-gap-structure.md` 6절

```text
apps/web/components/omikuji/ux-key.ts
  export type OmikujiI6Screen = '02'
  export function uxKeyI6(screen: OmikujiI6Screen, element: 'save_note'): string   // 'ux.omikuji_draw_i6.02.save_note'
  // MOVED_UX_KEYS 는 바뀌지 않는다(save_note 는 새 요소 Key 라 옛 문자열이 없다)

apps/web/components/omikuji/save-gap.ts   // 순수. 새 파일
  export const SAVE_GAP_PX = 8                          // 버튼 아래 ~ 안내 위(비었을 때), 문단 앞뒤(찼을 때)
  export const SAVE_NOTE_MARGIN_CLASS = 'mt-2'          // 저장 안내의 위 여백 클래스(늘)
  export function saveStatusMarginClass(hasMessage: boolean): string   // hasMessage ? 'mt-2' : ''. 음수 여백 클래스를 내지 않는다

apps/web/components/omikuji/OmikujiSaveButton.tsx   // 'use client'. 바뀌는 것만. 머지본이 저장 영역을 다른 파일에서 짜면 그 파일(N절 확인 항목 1)
  // 저장 영역 컨테이너: 세 자식 사이 space-y-*·gap-* 없음. -mt-* 클래스 없음
  // 저장 상태 문단: <p data-ux-key={uxKeyI5('02','save_status')} aria-live="polite" className={saveStatusMarginClass(hasMessage)}>
  //   늘 DOM 에 있음. role 칸 없음. 비면 자식 0개. 찼을 때만 아이콘(aria-hidden)+문구
  // 저장 안내: <p data-ux-key={uxKeyI6('02','save_note')} className={SAVE_NOTE_MARGIN_CLASS + ' …앞 증분 글자 크기·색'}>

apps/web/scripts/qa/save-gap-check.ts   // Playwright(개발 의존성). 새 파일. 운영 번들·CI 밖
  // 인자: 결과 화면 주소 또는 픽스처 지정(first-view-check.ts 와 같은 방식)
  // 출력: 폭(375·390·1280)마다 한 줄 `width=<n> gap=<px> overflow=<true|false>`. 위반이 있으면 종료 코드 1
  export function gapBetween(upperBottom: number, lowerTop: number): number   // 순수. lowerTop − upperBottom
  export function saveGapVerdict(rows: readonly { width: number; gap: number; overflow: boolean }[]): { ok: boolean; violations: string[] }
    // ok 는 모든 행이 |gap − SAVE_GAP_PX| ≤ 1 이고 overflow 가 false. 위반은 폭별 한 줄

// 시험(비인수, 필수 게이트)
apps/web/server/omikuji/__tests__/omikuji-i6.test.ts
  it: 'omikuji save gap classes add no negative margin'   // saveStatusMarginClass(true|false)·SAVE_NOTE_MARGIN_CLASS 가 -mt-* 를 내지 않고 비면 '' 찬 값이 'mt-2', 컴포넌트 소스에 -mt-·space-y-·gap- 가 저장 영역 안에 없음
  it: 'omikuji save gap verdict judges widths'            // saveGapVerdict: 8·9·7 은 통과, 6·10 과 overflow true 는 위반, 폭마다 한 줄
```

## 2. 심볼별 상태와 채울 task

| 심볼 | 파일 | TASK-0a | 채우는 task |
|---|---|---|---|
| `OmikujiI6Screen`·`uxKeyI6` | `ux-key.ts` | 실제로 채운다(순수 함수 한 줄, `ux.omikuji_draw_i6.02.save_note`) | 없음 |
| `SAVE_GAP_PX`·`SAVE_NOTE_MARGIN_CLASS`·`saveStatusMarginClass` | `save-gap.ts`(새 파일) | 실제로 채운다 | 없음 |
| `gapBetween` | `scripts/qa/save-gap-check.ts`(새 파일) | 스텁(0 을 돌려준다) | TASK-1 이 `lowerTop − upperBottom` 으로 채운다 |
| `saveGapVerdict` | 같은 파일 | 스텁(`{ ok: true, violations: [] }`) | TASK-1 이 실제 판정으로 채운다 |
| 측정 본체(Playwright) | 같은 파일 | 두지 않는다 | TASK-1 |
| `OmikujiSaveButton.tsx` 구조 변경 | 컴포넌트 | 바꾸지 않는다 | TASK-1 |
| 필수 게이트 시험 둘 | `server/omikuji/__tests__/omikuji-i6.test.ts` | 두지 않는다 | TASK-1 |

TASK-0a 가 새로 두는 시험은 `apps/web/test-support/__tests__/omikuji-i6-exports.test.ts` 하나다(`uxKeyI6`·`save-gap.ts` 값·두 함수 export). 불러 들이는 것만으로 브라우저·서버가 뜨지 않아야 한다(실행 본체는 이 task 에 없다).

## 3. 첫 task 확인 항목(ADR-0048 N절 원문)

원본: `decisions/adr/0048-save-gap-structure.md` N절

> 첫 task 확인 항목(Source 를 읽지 못해 가정으로 둔 것. 확인해 이 절에 적는다):
> 1. 저장 영역을 짜는 파일(`OmikujiSaveButton.tsx` 인지 `OmikujiResultActions.tsx` 인지)과 세 자식 사이 간격이 부모 `space-y-*`·`gap-*` 에서 오는지 자식 여백에서 오는지, `-mt-2` 가 걸린 곳.
> 2. 저장 버튼·저장 상태 문단의 코드 Key 문자열(`ux.epic_20261119.02.save_image`, `ux.omikuji_draw_i5.02.save_status` 와 같은지), 저장 안내에 지금 Key 가 달려 있는지.
> 3. 결과 화면을 측정 스크립트가 여는 방법(`first-view-check.ts` 픽스처 유무), Playwright 가 저장소 개발 의존성에 있는지.
> 4. 앞 증분 시험 가운데 저장 영역 여백 클래스(`-mt-2`)를 글자로 단언하는 것이 있는지.
> 5. `stubGtag()` 와 `unlock()` 의 `WeakSet` 처리가 머지본에 있는지(앞 증분 시험 이름 `omikuji sound unlock is silent and runs once` 가 돈다).
> 6. main 의 CIC-0002 리포트 단계(`ultra-acceptance-report` 업로드) 유무.

S4a 가 Source(epic/omikuji-draw-i6 worktree)에서 본 값(워커가 다시 확인해 다른 값이면 다른 값을 적는다):

1. 저장 영역은 `apps/web/components/omikuji/OmikujiSaveButton.tsx` 한 파일이다. 컨테이너 `<div aria-busy className="flex flex-col gap-2">` 가 부모 간격 8px 을 주고, 자식 순서가 「버튼 → 저장 안내(`copy.saveNote`) → 저장 상태 문단」 이다. ADR 이 정한 순서(버튼 → 문단 → 안내)와 반대다. `-mt-2 min-h-0` 는 문단 `className`(statusText 가 null 일 때)에 걸려 있다. 저장 영역을 `OmikujiResultActions.tsx` 가 부르는지는 워커가 확인한다.
2. 코드 Key: 버튼 `uxKeyI4("02", "save_image")`(=`ux.omikuji_draw_i4.02.save_image`), 문단 `uxKeyI5("02", "save_status")`(=`ux.omikuji_draw_i5.02.save_status`). `ux.epic_20261119.02.*` Key 는 컴포넌트에 달려 있지 않다(ux-key.ts 에 `EPIC_20261119_KEYS` 목록은 있다). 저장 안내 `<p>` 에는 Key 가 없다. 테스트 계획 1절 후보 목록이 둘 다 받는다.
3. 결과 화면 픽스처: `apps/web/scripts/qa/first-view-check.ts`(P1·P2 결과·초대 화면용, 뽑기 결과 아님)와 `seed-fixtures.ts` 가 있다. 뽑기 결과 화면(`/omikuji/result/<날짜>/<회차>`)을 여는 픽스처는 없어 보인다. 워커가 `createOmikujiTestWorld` 로 기록을 만들어 결과 주소를 여는 길을 정해 `impl/TASK-0a.md` 에 적는다. Playwright 는 루트 개발 의존성이다(epic-20261104 TASK-6 기록).
4. `-mt-2` 글자 단언: 없다(`test/`·`integration_test/`·`apps/web` 의 `.ts`·`.tsx` 에서 `-mt-2`·`min-h-0` 는 `OmikujiSaveButton.tsx` 86행 한 곳뿐).
5. `stubGtag()` 는 없다(인수 시험은 ADR-0024 `installGtagProbe` 를 쓴다). `unlock()` 의 `WeakSet` 처리는 앞 증분 TASK-2 가 머지했다고 PRD N절이 적었다. 워커가 `sound.ts` 에서 확인한다.
6. `.github/workflows/ci.yml` 에 CIC-0002 job 과 `ultra-acceptance-report` 업로드 단계가 있다(`if: always()`, `if-no-files-found: ignore`). 워크플로를 바꾸지 않는다.

## 4. S4a 주

- 확인 항목 1 의 순서 차이(안내가 문단 앞)는 TASK-1 이 바꾼다. TASK-0a 는 구조를 바꾸지 않는다.
- `saveGapVerdict` 스텁이 항상 통과라 TC-002 의 위반 경우·빈 배열 경우가 assertion 으로 red 가 된다. `gapBetween` 스텁이 0 이라 `gapBetween(100, 108)` 이 8 이 아니어서 red 다.
