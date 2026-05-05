"use client"; // Client: uses route params via useParams

import { use } from "react";

import { ServiceDetailPage } from "@/features/technician";

export default function TechServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string; serviceId: string }>;
}) {
  const { id, serviceId } = use(params);
  return <ServiceDetailPage estimateId={id} serviceId={serviceId} />;
}
