import { ScreenLoadingIndicator } from "@/components/common/ScreenLoadingIndicator";

/** 초대 링크를 열 때 초대한 사람의 결과를 불러오는 동안 보여준다. */
export default function Loading() {
  return <ScreenLoadingIndicator screen="invite" />;
}
