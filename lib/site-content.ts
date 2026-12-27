import { getPageData } from "./db-pages";
import { getContent } from "./content";

// Header, footer and sidebar content shared by every page is edited on the Home page.
export const getSiteContent = async () => getContent("home", (await getPageData("home"))?.content);
