import { AdminRequestDetailsClient } from "@/features/dashboard/components/admin-request-details-client";

export default async function RequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminRequestDetailsClient id={id} />;
}
