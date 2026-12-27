/**
 * 링크를 눌러 옮겨 간 주소를 적는다. jsdom 은 링크를 따라가지 않고 시험에는 앱 라우터도 없다.
 * 화면이 막지 않은 보통 누름이면 브라우저나 라우터가 그 주소로 옮긴다. 새 탭으로 여는 누름은 적지 않는다.
 * 적은 누름은 여기서 멈춘다. 그대로 두면 jsdom 이 이동을 구현하지 않았다는 오류를 찍는다.
 */
export function recordLinkMoves(moved: (href: string) => void): () => void {
  const follow = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    const opensElsewhere = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (link === null || event.defaultPrevented || opensElsewhere) return;
    event.preventDefault();
    moved(link.getAttribute("href") ?? "");
  };
  window.addEventListener("click", follow);
  return () => window.removeEventListener("click", follow);
}
