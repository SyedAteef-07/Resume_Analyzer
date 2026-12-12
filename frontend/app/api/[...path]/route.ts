// Allow the 5 MiB resume plus multipart headers and the 12,000 character job description.
const maxUploadBytes = 6 * 1024 * 1024 + 128 * 1024;

async function forward(request: Request, { params }: RouteContext<"/api/[...path]">) {
  const { path } = await params;
  const endpoint = path.join("/");
  const uploading = request.method === "POST" && endpoint === "resume/upload";
  const reading = request.method === "GET" &&
    (endpoint === "health" || endpoint === "analyses" || /^analyses\/\d{1,10}$/.test(endpoint));
  if (!uploading && !reading) {
    return Response.json({ success: false, message: "Endpoint not found." }, { status: 404 });
  }

  const headers = new Headers({ accept: "application/json" });
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  let tooLarge = false;

  try {
    const init: RequestInit & { duplex?: "half" } = {
      method: request.method, headers, cache: "no-store", redirect: "error",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(45000)]),
    };
    if (uploading) {
      const origin = request.headers.get("origin");
      if (origin && new URL(origin).host !== request.headers.get("host")) {
        return Response.json({ success: false, message: "Invalid request origin." }, { status: 403 });
      }
      headers.set("content-type", request.headers.get("content-type") || "");
      let size = 0;
      init.body = request.body?.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          size += chunk.byteLength;
          if (size > maxUploadBytes) {
            tooLarge = true;
            controller.error(new Error("Upload too large"));
          } else {
            controller.enqueue(chunk);
          }
        },
      }));
      if (init.body) init.duplex = "half";
    }

    const upstream = await fetch(new URL(`/api/${endpoint}`, process.env.BACKEND_URL || "http://127.0.0.1:5000"), init);
    const responseHeaders = new Headers({ "cache-control": "no-store" });
    const contentType = upstream.headers.get("content-type");
    if (contentType) responseHeaders.set("content-type", contentType);
    for (const value of upstream.headers.getSetCookie()) responseHeaders.append("set-cookie", value);
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return Response.json({
      success: false,
      message: tooLarge ? "The upload exceeds the file limit." : "The analysis service is unavailable. Try again shortly.",
    }, { status: tooLarge ? 413 : 502, headers: { "cache-control": "no-store" } });
  }
}

export { forward as GET, forward as POST };
