/** 서버가 그리는 날짜 도구 표가 함께 쓰는 모양이다. */
import { KR_CAPTION } from "@/components/newyear/kr-ui";

export const TABLE = "w-full border-separate border-spacing-[2px] bg-(--kr-seam-line)";
export const TABLE_HEAD = `${KR_CAPTION} bg-(--kr-yeonchija) px-2 py-2 font-bold max-[359px]:px-1 dark:bg-(--kr-jjok-night)`;
export const TABLE_CELL = "bg-(--kr-saemosi) px-2 py-2.5 max-[359px]:px-1 dark:bg-(--kr-ottchil-raised)";
