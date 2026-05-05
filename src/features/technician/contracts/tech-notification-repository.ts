import type {
  TechNotificationListResponse,
  UnreadAlertsResponse,
  UnreadNotificationResponse,
} from "../types";

interface RequestScope {
  companyId?: string | null;
  shopId?: string | null;
}

/**
 * Data operations for technician notifications and real-time alerts.
 */
export interface TechNotificationRepository {
  getNotifications(
    limit: number,
    skip: number,
    scope?: RequestScope
  ): Promise<TechNotificationListResponse>;

  getUnreadCount(scope?: RequestScope): Promise<UnreadNotificationResponse>;

  getUnreadAlerts(
    techId: string,
    scope?: RequestScope
  ): Promise<UnreadAlertsResponse>;

  markRead(
    ids: string[],
    techId: string,
    scope?: RequestScope
  ): Promise<unknown>;

  markAllRead(scope?: RequestScope): Promise<unknown>;
}
