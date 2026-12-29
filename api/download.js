export default async function handler(req, res) {
  const { url, title = "photo" } = req.query;

  if (!url) {
    return res.status(400).json({ error: "Missing url parameter" });
  }

  // Allowlist Flickr image domains so this endpoint cannot be abused as an open proxy
  let parsed;
  try {
    parsed = new URL(String(url));
  } catch {
    return res.status(400).json({ error: "Invalid url" });
  }

  if (!parsed.hostname.endsWith("staticflickr.com")) {
    return res.status(403).json({ error: "Only staticflickr.com URLs are allowed" });
  }

  const safeTitle = String(title)
    .replace(/[\u0000-\u001f\\/:*?"<>|]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[. ]+|[. ]+$/g, "") || "flickr-photo";

  try {
    const imgRes = await fetch(parsed.toString());
    if (!imgRes.ok) {
      return res.status(imgRes.status).json({ error: "Upstream image fetch failed" });
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const ext = contentType.includes("png") ? "png" : "jpg";
    const buffer = Buffer.from(await imgRes.arrayBuffer());

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${safeTitle}.${ext}"`);
    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(500).json({ error: "Download failed", details: err.message });
  }
}
