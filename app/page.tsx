import { readContent } from "@/lib/content";
import PortfolioClient from "@/components/PortfolioClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await readContent();
  return <PortfolioClient content={content} />;
}
