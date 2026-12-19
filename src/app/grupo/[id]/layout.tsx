import { GroupProvider } from "@/components/group-context";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Tu intercambio",
  robots: { index: false, follow: false },
};
export default async function GroupLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <GroupProvider groupId={id}>{children}</GroupProvider>;
}
