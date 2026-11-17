/**
 * 결과 화면 화선지 판의 붓글씨 글꼴이다 (ADR-0035 2.7). 결과 화면 쪽 모듈에서만 불러온다.
 *
 * 옵션은 리터럴로 둬야 빌드가 글꼴을 내려받는다. 이 글꼴이 고를 수 있는 조각 이름은 `latin` 뿐이라
 * `subsets` 를 비우고 미리 받기를 끈다.
 */
import { Nanum_Brush_Script } from "next/font/google";

export const OMIKUJI_BRUSH_FONT = Nanum_Brush_Script({ weight: "400", display: "swap", preload: false });
