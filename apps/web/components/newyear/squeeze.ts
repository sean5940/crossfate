/** 낮은 휴대폰에서 신년 화면의 머리가 줄어드는 셈이다. 신년 운세·토정비결·가족 띠의 입력 화면과 신년 결과가 함께 쓴다. */

/**
 * 낮은 휴대폰에서 줄일 만큼이다. 화면이 760 보다 낮은 만큼, 많아도 72 까지다. 입력 화면이 감싼 칸에 걸고 머리 그림과 여백이 이 값에서 제 몫을 뺀다.
 * 쿠키 안내가 뜬 첫 방문에도 첫 입력칸이 보이게 하려는 것이다. 주소창이 접힐 때 화면이 출렁이지 않게 `svh` 로 잰다.
 */
export const NEWYEAR_SQUEEZE = "max-[1100px]:supports-[height:1svh]:[--newyear-squeeze:clamp(0px,calc(760px-100svh),72px)]";

/** 줄일 만큼에서 제 몫을 빼는 폼 조각의 위 여백과 줄 간격이다. */
export const SQUEEZED_FORM = {
  piece: "pt-[calc(28px-var(--newyear-squeeze,0px)*.11)]",
  form: "gap-[calc(16px-var(--newyear-squeeze,0px)*.055)]",
};
