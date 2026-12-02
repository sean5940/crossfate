"use client";

/**
 * 감싼 요소가 처음 기준 비율 이상 보일 때 이벤트를 한 번 보낸다(ADR-0027 6절).
 * 감싸는 DOM 요소를 새로 만들지 않고 자식 요소에 ref 를 합쳐 단다. 그래서 자식은 ref 를 받는 HTML 요소(`<p>` 등)여야 한다.
 * 컴포넌트를 자식으로 넘기면 DOM 노드를 얻지 못해 관찰하지 않는다.
 * 자식 요소는 클라이언트 컴포넌트 안에서 만들어야 한다. 서버 컴포넌트가 만든 요소는 서버 렌더에서 아직 풀리지 않은 요소로 와서
 * props 를 읽을 수 없다. 그런 자식은 던지지 않고 그대로 그리며 관찰하지 않는다.
 */
import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type JSX,
  type ReactElement,
  type Ref,
} from "react";

import { trackEvent } from "@/lib/analytics/client";
import type { AnalyticsEventName, AnalyticsEventParamMap } from "@/lib/analytics/events";

export const TIMING_VIEW_THRESHOLD = 0.5;

export interface TrackOnFirstViewProps<E extends AnalyticsEventName> {
  event: E;
  params: AnalyticsEventParamMap[E];
  /** 빼면 TIMING_VIEW_THRESHOLD 를 쓴다. */
  threshold?: number;
  children: ReactElement;
  /** false 면 관찰하지 않고 children 만 그린다. 빼면 true 다(ADR-0061 2.5). */
  enabled?: boolean;
  /** 이벤트를 보낸 직후 부른다. */
  onTracked?: () => void;
}

/** 자식이 원래 가진 ref 에도 노드를 넘기고 떼어 낼 때 부를 함수를 돌려준다. */
function attachChildRef(ref: Ref<Element> | undefined, element: Element): () => void {
  if (typeof ref === "function") {
    const cleanup = ref(element);
    return typeof cleanup === "function" ? cleanup : () => ref(null);
  }
  if (ref) {
    ref.current = element;
    return () => {
      ref.current = null;
    };
  }
  return () => {};
}

export function TrackOnFirstView<E extends AnalyticsEventName>(props: TrackOnFirstViewProps<E>): JSX.Element {
  const latest = useRef(props);
  const sent = useRef(false);
  // 렌더 중에 ref 를 함수로 넘기면 react-hooks 린트 오류라서 노드를 상태로 둔다. 노드가 붙어 다시 렌더된 뒤에 관찰을 시작한다.
  const [node, setNode] = useState<Element | null>(null);
  const threshold = props.threshold ?? TIMING_VIEW_THRESHOLD;
  const enabled = props.enabled ?? true;
  const child: unknown = props.children;
  const observable = isValidElement<{ ref?: Ref<Element> }>(child);
  const childRefProp = observable ? child.props.ref : undefined;

  useEffect(() => {
    latest.current = props;
  });

  const attachNode = useCallback(
    (element: Element) => {
      setNode(element);
      const detachChild = attachChildRef(childRefProp, element);
      return () => {
        setNode(null);
        detachChild();
      };
    },
    [childRefProp],
  );

  useEffect(() => {
    if (!enabled || node === null || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (sent.current) return;
        if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= threshold)) return;
        sent.current = true;
        observer.disconnect();
        const { event, params, onTracked } = latest.current;
        trackEvent(event, params);
        onTracked?.();
      },
      { threshold },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, node, threshold]);

  if (!observable) return props.children;
  return cloneElement(child, { ref: attachNode });
}
