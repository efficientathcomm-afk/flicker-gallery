import crypto from "node:crypto";

const FLICKR_REST_URL = "https://api.flickr.com/services/rest/";

function rfc3986Encode(str) {
  return encodeURIComponent(String(str)).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function signOAuth1({ method, url, params, consumerSecret, tokenSecret }) {
  const normalizedParams = Object.keys(params)
    .sort()
    .map((k) => `${rfc3986Encode(k)}=${rfc3986Encode(params[k])}`)
    .join("&");

  const baseString = [
    method.toUpperCase(),
    rfc3986Encode(url),
    rfc3986Encode(normalizedParams),
  ].join("&");

  const signingKey = `${rfc3986Encode(consumerSecret)}&${rfc3986Encode(tokenSecret)}`;
  return crypto.createHmac("sha1", signingKey).update(baseString).digest("base64");
}

function formatFlickrTags(tags) {
  if (!Array.isArray(tags)) return "";
  return tags
    .map((t) => String(t || "").trim())
    .filter(Boolean)
    .map((t) => (/\s/.test(t) ? `"${t.replace(/"/g, "")}"` : t))
    .join(" ");
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const apiKey = (process.env.FLICKR_API_KEY || "").trim();
  const apiSecret = (process.env.FLICKR_API_SECRET || "").trim();
  const oauthToken = (process.env.FLICKR_OAUTH_TOKEN || "").trim();
  const oauthTokenSecret = (process.env.FLICKR_OAUTH_TOKEN_SECRET || "").trim();

  const missing = [];
  if (!apiKey) missing.push("FLICKR_API_KEY");
  if (!apiSecret) missing.push("FLICKR_API_SECRET");
  if (!oauthToken) missing.push("FLICKR_OAUTH_TOKEN");
  if (!oauthTokenSecret) missing.push("FLICKR_OAUTH_TOKEN_SECRET");

  if (missing.length > 0) {
    return res.status(500).json({
      error: `Missing Flickr OAuth environment variable(s): ${missing.join(", ")}`,
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON body." });
    }
  }

  const photoId = String(body?.photoId || "").trim();
  const tags = Array.isArray(body?.tags) ? body.tags : null;

  if (!photoId || !tags) {
    return res.status(400).json({
      error: "Request body must include photoId (string) and tags (array).",
    });
  }

  const formattedTags = formatFlickrTags(tags);

  const oauthParams = {
    method: "flickr.photos.setTags",
    format: "json",
    nojsoncallback: "1",
    photo_id: photoId,
    tags: formattedTags,
    oauth_consumer_key: apiKey,
    oauth_token: oauthToken,
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_nonce: crypto.randomBytes(16).toString("hex"),
    oauth_version: "1.0",
  };

  oauthParams.oauth_signature = signOAuth1({
    method: "POST",
    url: FLICKR_REST_URL,
    params: oauthParams,
    consumerSecret: apiSecret,
    tokenSecret: oauthTokenSecret,
  });

  const formBody = new URLSearchParams(oauthParams);

  try {
    const flickrRes = await fetch(FLICKR_REST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formBody.toString(),
    });

    const data = await flickrRes.json();

    if (data.stat !== "ok") {
      return res.status(400).json({
        error: data.message || "Flickr rejected the tag update.",
        code: data.code,
        stat: data.stat,
      });
    }

    return res.status(200).json({
      stat: "ok",
      photoId,
      tags,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Failed to save tags to Flickr.",
      details: err.message,
    });
  }
}
