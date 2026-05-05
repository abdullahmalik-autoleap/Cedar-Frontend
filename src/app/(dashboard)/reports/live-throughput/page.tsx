import { redirect } from "next/navigation";

export default function LiveThroughputReportPage() {
  redirect("/work-board?view=throughput");
}
