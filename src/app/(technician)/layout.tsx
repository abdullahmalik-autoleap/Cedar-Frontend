import { TechShell } from "@/features/technician";
import { LocationProvider } from "@/shared/providers/location-provider";
import { SocketProvider } from "@/shared/providers/socket-provider";

export default function TechnicianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LocationProvider>
      <SocketProvider>
        <TechShell>{children}</TechShell>
      </SocketProvider>
    </LocationProvider>
  );
}
