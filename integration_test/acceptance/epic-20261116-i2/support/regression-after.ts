/**
 * TC-001·005·006·007 이 부르는 `currentSubtypeRegression(renderer)` 의 렌더러와 기준 환경 값을 앞 에픽 도움에서 그대로 쓴다.
 * 이 에픽이 바꾼 규칙은 렌더러가 아니라 `currentSubtypeRegression` 안(`selectReactionItemsFor`·`typePageSentences`)에 있다.
 * `afterRegression()` 은 파일마다 한 번만 부른다. 이 모듈 안에서는 단언하지 않는다.
 */

export { afterRegression, enableBaseRenderEnv, regressionRenderer } from "../../epic-20261116/support/regression-after";
