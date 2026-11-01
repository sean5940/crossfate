import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { serializeJsonLd } from "@/server/seo/json-ld";

import { JsonLdScript } from "../JsonLdScript";

describe("JsonLdScript", () => {
  it("받은 JSON 글을 application/ld+json script 하나로 그대로 낸다", () => {
    const json = serializeJsonLd({ "@type": "WebPage", name: "a</script>b" });
    const html = renderToStaticMarkup(<JsonLdScript json={json} />);

    expect(html).toBe(`<script type="application/ld+json">${json}</script>`);
    expect(html.match(/<script/g)).toHaveLength(1);
  });
});
