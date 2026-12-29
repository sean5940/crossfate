/** 제사 쪽들이 함께 쓰는 표 칸의 모양이다. 브라우저 부품이 `parts.tsx` 의 출처 글까지 싣지 않게 따로 둔다. */
import { KR_CAPTION } from "@/components/newyear/kr-ui";

export const HEAD_CELL = `${KR_CAPTION} border-b-2 border-(--kr-text) py-2 pr-3 text-left align-bottom font-bold max-[359px]:pr-1.5 max-[359px]:last:pr-0`;
export const CELL = "border-b border-(--kr-seam-line) py-3 pr-3 text-left align-top max-[359px]:pr-1.5 max-[359px]:last:pr-0";
