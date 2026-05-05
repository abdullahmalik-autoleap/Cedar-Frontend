import { ModeSwitcher } from "@/features/technician";
import { DashboardShell } from "@/shared/components/layout/dashboard-shell";
import { LocationProvider } from "@/shared/providers/location-provider";
import { SocketProvider } from "@/shared/providers/socket-provider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LocationProvider>
      <SocketProvider>
        <DashboardShell modeSwitcherSlot={<ModeSwitcher />}>{children}</DashboardShell>
      </SocketProvider>
    </LocationProvider>
  );
}
