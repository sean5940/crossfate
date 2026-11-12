/**
 * 결과 화면의 추적 컴포넌트 둘을 서버 렌더 HTML 에서 읽히는 요소로 바꾸는 대체 모듈이다 (TC-020·021·024).
 *
 * - `ResultViewTracker` 는 `<i data-probe="result-view" data-type-key={typeKey} />` 를 그린다.
 * - `TrackOnFirstView` 는 `<div data-probe="first-view" data-event={event} data-params={JSON.stringify(params)}>{children}</div>` 를 그린다.
 *
 * `vi.mock` 팩토리가 시험 파일 변수를 못 보므로 팩토리 안에서 이 모듈을 동적 import 해 아래 값을 펼친다.
 * 원래 모듈의 다른 export(`TIMING_VIEW_THRESHOLD` 등)는 팩토리가 `importOriginal` 로 함께 펼친다.
 * React 는 apps/web 의 사본을 쓴다. 서버 렌더가 쓰는 React 와 같아야 요소가 그려진다.
 */

import type { ReactNode } from "react";

import { React } from "../../open-to-unlock/support/web-modules";

export const resultViewTrackerProbeModule = {
  ResultViewTracker: (props: { typeKey: string }) => React.createElement("i", { "data-probe": "result-view", "data-type-key": props.typeKey }),
};

export const trackOnFirstViewProbeModule = {
  TrackOnFirstView: (props: { event: string; params: unknown; children: ReactNode }) =>
    React.createElement("div", { "data-probe": "first-view", "data-event": props.event, "data-params": JSON.stringify(props.params) }, props.children),
};
