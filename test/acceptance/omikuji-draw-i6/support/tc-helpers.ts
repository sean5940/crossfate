/**
 * TC 여럿이 함께 쓰는 jsdom 도우미를 앞 증분 도우미에서 다시 내보낸다. jsdom 시험에서만 부른다.
 * - `holdToBlob`: 캔버스 `toBlob` 의 답을 시험이 정할 때까지 미룬다(TC-001 의 「만드는 중」).
 * - `drawViaPanel`·`one`·`soundFiles`·`countPath`·`issueRequests`·`soundFetches`·`SHAKE_AMP`·`SHAKE_NEED`: 뽑기 패널과 소리·요청 세기(TC-004~008).
 */

export { holdToBlob, type HeldToBlob, type ToBlobMode } from "../../omikuji-draw-i5/support/tc123";
export {
  SHAKE_AMP,
  SHAKE_NEED,
  countPath,
  drawViaPanel,
  issueRequests,
  one,
  soundFetches,
  soundFiles,
  type DrawViaPanelInput,
} from "../../omikuji-draw-i5/support/tc4to9";
