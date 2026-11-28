import { ResultLoadingFrameHeader } from "@/components/result-layout/ResultLoadingFrameHeader";
import { ResultLoadingIndicator } from "@/components/result-layout/ResultLoadingIndicator";
import { ResultPageFrame } from "@/components/result-layout/ResultPageFrame";

/**
 * 공유 링크로 결과를 바로 열 때 계산이 끝날 때까지 보여준다. 두 단인지 아직 모르므로 한 단 틀에 둔다.
 * 머리 칸 맨 앞에 결과 화면과 같은 꼴의 서비스 이름 줄을 둔다(ADR-0054 2.3). 틀 Key 는 결과 화면 요소라 넘기지 않는다.
 */
export default function Loading() {
  return (
    <ResultPageFrame layout="single" header={<ResultLoadingFrameHeader />} pageEnd={null}>
      <ResultLoadingIndicator />
    </ResultPageFrame>
  );
}
