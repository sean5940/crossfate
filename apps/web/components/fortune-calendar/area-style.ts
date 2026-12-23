import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";

/** 앞 내용과 솔기 선으로 나뉘는 영역이다. */
export const AREA_SPLIT_CLASS = "mt-8 border-t border-(--kr-seam-line) pt-8";

/** 한 조각 안에 이어지는 영역이다. 조각의 첫 영역에는 솔기 선을 두지 않는다. */
export const AREA_CLASS = `${AREA_SPLIT_CLASS} first-of-type:mt-0 first-of-type:border-t-0 first-of-type:pt-0`;

/** 영역 안에서 되풀이되는 한 칸(동료 한 사람, 풀이 한 절)이다. */
export const ROW_CLASS = "mt-4 border-t border-(--kr-seam-line) pt-4";

export const AREA_TITLE_CLASS = `${KR_BRAND} break-keep`;
export const ROW_TITLE_CLASS = "text-[16px] leading-[26px] font-bold break-keep";

/** 보낼 주소 줄이다. 좁은 화면이나 큰 글자에서는 잘라 내지 않고 줄을 바꾼다. */
export const LINK_LINE_CLASS = `${KR_LABEL} mt-1 block break-all font-bold! underline underline-offset-4`;
