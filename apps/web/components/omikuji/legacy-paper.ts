/** 결과·공유 화면이 함께 쓰는 화선지 판, 단계 낙관, 먹선 그림 바탕의 모양이다. */

import { patchClass } from "@/components/ui/Patch";

/** 조각 묶음 밖에 혼자 놓이는 판이라 솔기를 스스로 두른다. */
export const LEGACY_PAPER_CLASS = `${patchClass("kr-saemosi")} overflow-hidden border-2`;

/** 먹선 그림은 색이 짙은 먹색으로 고정돼 있다. 어두운 판에서 선이 묻히지 않게 밝은 모시 바탕을 깐다. */
export const INK_ART_GROUND_CLASS = "dark:bg-(--kr-mosi)";

/** 그림 위에 겹쳐 찍는 낙관이다. 바탕이 두 판에서 모두 밝아 홍화 색을 그대로 쓴다. */
export const LEGACY_SEAL_ON_ART_CLASS =
  "flex size-12 items-center justify-center rounded-[2px] border-2 border-(--kr-hongwha) text-(--kr-hongwha) " +
  "font-[family-name:var(--kr-font-serif)] text-[16px] leading-none font-bold";

/** 판 위에 바로 찍는 낙관이다. 어두운 판에서는 분홍 자개 색으로 바꾼다. */
export const LEGACY_SEAL_CLASS = `${LEGACY_SEAL_ON_ART_CLASS} dark:border-(--kr-jagae-pink) dark:text-(--kr-jagae-pink)`;
