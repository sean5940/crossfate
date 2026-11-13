import { ScreenLoadingIndicator } from "@/components/common/ScreenLoadingIndicator";

/** 궁합에서 깊은 궁합 결제 화면으로 넘어갈 때 결제 화면 데이터를 불러오는 동안 보여준다. */
export default function Loading() {
  return <ScreenLoadingIndicator screen="checkout" />;
}
