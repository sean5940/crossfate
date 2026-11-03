import { uxKeyGL } from "@/components/global-launch/ux-key";
import { LoadingScreen } from "@/components/LoadingScreen";

/** 초대 링크를 열 때 초대한 사람의 결과를 불러오는 동안 보여준다. */
export default function Loading() {
  return <LoadingScreen variant="invite" uxKey={uxKeyGL("03", "page_loading")} />;
}
