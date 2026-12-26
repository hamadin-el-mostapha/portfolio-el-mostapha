import { readContent } from "@/lib/content";
import { isAuthenticated } from "@/lib/auth";
import AdminClient from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Admin — Portfolio Hamadin El Mostapha" };

export default async function AdminPage() {
  const [content, authed] = await Promise.all([readContent(), isAuthenticated()]);
  return <AdminClient initialContent={content} initialAuthed={authed} />;
}
