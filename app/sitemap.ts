import type { MetadataRoute } from "next";
import { SITE_URL } from "@/utils/site";

// Only public pages worth finding; /recover is not indexed.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, { url: `${SITE_URL}/login` }, { url: `${SITE_URL}/signup` }];
}
