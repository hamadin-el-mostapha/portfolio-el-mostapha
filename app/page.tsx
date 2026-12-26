import { readContent } from "@/lib/content";
import PortfolioClient from "@/components/PortfolioClient";

export const revalidate = 60;

export default async function Home() {
  const content = await readContent();
  return <PortfolioClient content={content} />;
}
