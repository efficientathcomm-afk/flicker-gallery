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

export default async function handler(req, res) {
  const apiKey = (process.env.FLICKR_API_KEY || "").trim();
  const apiSecret = (process.env.FLICKR_API_SECRET || "").trim();
  const oauthToken = (process.env.FLICKR_OAUTH_TOKEN || "").trim();
  const oauthTokenSecret = (process.env.FLICKR_OAUTH_TOKEN_SECRET || "").trim();
  const userId = (process.env.FLICKR_USER_ID || "").trim();

  if (!apiKey || !userId) {
    return res.status(500).json({ error: "Missing FLICKR_API_KEY or FLICKR_USER_ID" });
  }

  const hasOAuth = Boolean(apiSecret && oauthToken && oauthTokenSecret);

  const {
    album = "",
    page = "1",
    perPage = "200",
  } = req.query;

  const isAlbum = Boolean(album && album !== "all");

  const method = isAlbum
    ? "flickr.photosets.getPhotos"
    : hasOAuth
      ? "flickr.people.getPhotos"
      : "flickr.people.getPublicPhotos";

  const params = {
    method,
    user_id: hasOAuth && !isAlbum ? "me" : userId,
    format: "json",
    nojsoncallback: "1",
    page: String(page),
    per_page: String(Math.min(Number(perPage) || 200, 500)),
    extras: "date_taken,tags,license,url_m,url_l,url_o,o_dims,description,owner_name,views",
    ...(isAlbum ? { photoset_id: String(album) } : {}),
  };

  if (hasOAuth) {
    params.oauth_consumer_key = apiKey;
    params.oauth_token = oauthToken;
    params.oauth_signature_method = "HMAC-SHA1";
    params.oauth_timestamp = String(Math.floor(Date.now() / 1000));
    params.oauth_nonce = crypto.randomBytes(16).toString("hex");
    params.oauth_version = "1.0";
    params.oauth_signature = signOAuth1({
      method: "GET",
      url: FLICKR_REST_URL,
      params,
      consumerSecret: apiSecret,
      tokenSecret: oauthTokenSecret,
    });
  } else {
    params.api_key = apiKey;
  }

  try {
    const queryString = new URLSearchParams(params).toString();
    const response = await fetch(`${FLICKR_REST_URL}?${queryString}`);
    const data = await response.json();

    if (data.stat === "ok") {
      res.setHeader(
        "Cache-Control",
        hasOAuth ? "private, max-age=60" : "s-maxage=120, stale-while-revalidate=300"
      );
    } else {
      res.setHeader("Cache-Control", "no-store");
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch photos", details: err.message });
  }
}
