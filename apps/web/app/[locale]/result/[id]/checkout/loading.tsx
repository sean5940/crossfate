import { ScreenLoadingIndicator } from "@/components/common/ScreenLoadingIndicator";

/** 결과에서 리포트 결제 화면으로 넘어갈 때 결제 화면 데이터를 불러오는 동안 보여준다. */
export default function Loading() {
  return <ScreenLoadingIndicator screen="checkout" />;
}
