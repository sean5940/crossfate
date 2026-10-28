// 서버 컴포넌트. 이스케이프는 serializeJsonLd 가 이미 했으므로 받은 글을 그대로 낸다.

export function JsonLdScript(props: { json: string }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: props.json }} />;
}
