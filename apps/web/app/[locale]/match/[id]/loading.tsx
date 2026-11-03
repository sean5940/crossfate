import { uxKeyGL } from "@/components/global-launch/ux-key";
import { LoadingScreen } from "@/components/LoadingScreen";

/** 궁합 링크를 바로 열 때 계산이 끝날 때까지 보여준다. */
export default function Loading() {
  return <LoadingScreen variant="match" uxKey={uxKeyGL("03", "page_loading")} />;
}
