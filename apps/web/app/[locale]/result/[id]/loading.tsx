import { uxKeyGL } from "@/components/global-launch/ux-key";
import { LoadingScreen } from "@/components/LoadingScreen";

/** 공유 링크로 결과를 바로 열 때 계산이 끝날 때까지 보여준다. */
export default function Loading() {
  return <LoadingScreen variant="reading" uxKey={uxKeyGL("02", "page_loading")} />;
}
