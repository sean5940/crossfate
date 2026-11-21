import { ScreenLoadingIndicator } from "@/components/common/ScreenLoadingIndicator";

/** 궁합 링크를 바로 열 때 궁합을 불러오는 동안 보여준다. */
export default function Loading() {
  return <ScreenLoadingIndicator screen="match" />;
}
