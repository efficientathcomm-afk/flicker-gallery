export default async function handler(req, res) {
  const apiKey = process.env.FLICKR_API_KEY;
  const userId = process.env.FLICKR_USER_ID;

  if (!apiKey || !userId) {
    return res.status(500).json({ error: "Missing FLICKR_API_KEY or FLICKR_USER_ID" });
  }

  const params = new URLSearchParams({
    method: "flickr.photosets.getList",
    api_key: apiKey,
    user_id: userId,
    format: "json",
    nojsoncallback: "1",
    per_page: "500",
    primary_photo_extras: "url_sq,url_m",
  });

  try {
    const response = await fetch(`https://api.flickr.com/services/rest/?${params}`);
    const data = await response.json();
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch albums", details: err.message });
  }
}
