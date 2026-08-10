let body = JSON.parse($response.body);
const typeSet = new Set([
  "small_cover_v2",
  "large_cover_single_v9",
  "large_cover_v1",
]);
const data = body.data || {};
if (Array.isArray(data.items)) {
  data.items = data.items.filter(
    (item) =>
      !item.banner_item &&
      !item.ad_info &&
      item.card_goto === "av" &&
      typeSet.has(item.card_type)
  );
  data.items.forEach((item) => {
    if (item.goto === "vertical_av") {
      item.goto = "av";
    }
    if (typeof item.uri === "string") {
      item.uri = item.uri.replace("bilibili://story/", "bilibili://video/");
    }
  });
}
body.data = data;
$done({ body: JSON.stringify(body) });
