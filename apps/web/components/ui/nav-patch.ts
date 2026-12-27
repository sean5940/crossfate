/** 메뉴에서 고른 항목의 조각이다. 서버와 브라우저가 함께 읽어서 다른 것을 들여오지 않는다. */

/** 밝은 판은 두 천을 이은 조각보, 어두운 판은 자개 한 조각이다. 좁은 폭에서 아이콘 뒤에 깐다. */
export const ACTIVE_PATCH =
  "bg-[linear-gradient(90deg,var(--kr-yeonjjok)_0_66%,var(--kr-seam-day)_66%_68%,var(--kr-yeonchija)_68%)] " +
  "dark:bg-none dark:bg-(--kr-jagae) dark:text-(--kr-ottchil) dark:border-b dark:border-(--kr-jagae-deep)";

/**
 * 폭 840 부터 링크 전체에 까는 같은 조각이다. `ACTIVE_PATCH` 와 함께 고친다.
 * Tailwind 가 글자 그대로 있는 클래스만 만들어 접두를 이어 붙이지 않는다. `pt-px` 는 아래 선 때문에 글이 밀리지 않게 한다.
 */
export const ACTIVE_PATCH_WIDE =
  "min-[840px]:bg-[linear-gradient(90deg,var(--kr-yeonjjok)_0_66%,var(--kr-seam-day)_66%_68%,var(--kr-yeonchija)_68%)] " +
  "min-[840px]:dark:bg-none min-[840px]:dark:bg-(--kr-jagae) min-[840px]:dark:text-(--kr-ottchil) " +
  "min-[840px]:dark:border-b min-[840px]:dark:border-(--kr-jagae-deep) min-[840px]:dark:pt-px";
