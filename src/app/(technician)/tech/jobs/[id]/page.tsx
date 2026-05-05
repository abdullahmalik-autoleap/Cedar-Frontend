"use client"; // Client: uses route params via useParams

import { use } from "react";

import { JobDetail } from "@/features/technician";

export default function TechJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <JobDetail estimateId={id} />;
}
