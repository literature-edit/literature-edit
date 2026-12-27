import { getSiteContent } from "../lib/site-content";
import Header from "./Header";

export default async function Navbar() {
  const { header, contactDetails } = await getSiteContent();
  return <Header {...header} contact={contactDetails} />;
}
