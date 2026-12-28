export default async function handler(req, res) {
  const apiKey = process.env.86fb91af105164f168484e7fa5961364;
  const userId = process.env.gettysburgathletics;

  if (!apiKey || !userId) {
    return res.status(500).json({ error: "Missing FLICKR_API_KEY or FLICKR_USER_ID" });
  }

  const {
    q = "",
    tags = "",
    album = "",
    minDate = "",
    maxDate = "",
    page = "1",
    perPage = "60",
  } = req.query;

  const isAlbum = Boolean(album);

  const params = new URLSearchParams({
    method: isAlbum ? "flickr.photosets.getPhotos" : "flickr.photos.search",
    api_key: apiKey,
    user_id: userId,
    format: "json",
    nojsoncallback: "1",
    page: String(page),
    per_page: String(perPage),
    extras: "date_taken,tags,license,url_m,url_l,url_o,o_dims,description,owner_name",
    ...(isAlbum ? { photoset_id: String(album) } : {}),
    ...(!isAlbum && q ? { text: String(q) } : {}),
    ...(!isAlbum && tags ? { tags: String(tags), tag_mode: "all" } : {}),
    ...(!isAlbum && minDate ? { min_taken_date: String(minDate) } : {}),
    ...(!isAlbum && maxDate ? { max_taken_date: String(maxDate) } : {}),
  });

  try {
    const response = await fetch(`https://api.flickr.com/services/rest/?${params}`);
    const data = await response.json();
    res.setHeader("Cache-Control", "s-maxage=120, stale-while-revalidate=300");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch photos", details: err.message });
  }
}
