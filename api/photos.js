export default async function handler(req, res) {
  const apiKey = (process.env.FLICKR_API_KEY || "").trim();
  const userId = (process.env.FLICKR_USER_ID || "").trim();

  if (!apiKey || !userId) {
    return res.status(500).json({ error: "Missing FLICKR_API_KEY or FLICKR_USER_ID" });
  }

  const {
    album = "",
    page = "1",
    perPage = "200",
  } = req.query;

  const isAlbum = Boolean(album && album !== "all");

  const params = new URLSearchParams({
    method: isAlbum ? "flickr.photosets.getPhotos" : "flickr.people.getPublicPhotos",
    api_key: apiKey,
    user_id: userId,
    format: "json",
    nojsoncallback: "1",
    page: String(page),
    per_page: String(Math.min(Number(perPage) || 200, 500)),
    extras: "date_taken,tags,license,url_m,url_l,url_o,o_dims,description,owner_name,views",
    ...(isAlbum ? { photoset_id: String(album) } : {}),
  });

  try {
    const response = await fetch(`https://api.flickr.com/services/rest/?${params}`);
    const data = await response.json();

    if (data.stat === "ok") {
      res.setHeader("Cache-Control", "s-maxage=120, stale-while-revalidate=300");
    } else {
      res.setHeader("Cache-Control", "no-store");
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch photos", details: err.message });
  }
}
