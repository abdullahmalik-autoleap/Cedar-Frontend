// ── Notifications ──────────────────────────────────────────────

export interface TechNotification {
  _id: string;
  shopId?: string;
  moduleName?: string;
  moduleId?: string;
  entityTypeId?: string;
  entityType?: string;
  entityAction?: "assigned" | "unassigned" | "updated" | string;
  actionBy?: string;
  eventDateTime?: string;
  appLogType?: string;
  audibleNotification?: boolean;
  title?: string;
  titleFR?: string;
  text?: string;
  textFR?: string;
  heading?: string;
  isCritical?: boolean;
  isPrimary?: boolean;
  isActionTaken?: boolean;
  isSeen?: boolean;
  isFromTech?: boolean;
  isAlert?: boolean;
  isDismissed?: boolean;
  priority?: string;
  tech?: { name: string; techId: string };
  forTech?: boolean;
  data?: {
    notificationEventName?: string;
    notificationEmployeeId?: string;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface TechNotificationListResponse {
  records: TechNotification[];
  metaData?: {
    totalRecords: number;
  };
}

export interface UnreadNotificationResponse {
  unreadCount: number;
}

export interface UnreadAlert {
  _id: string;
  isArchived: boolean;
  shopId: string;
  moduleName: string;
  moduleId: string;
  entityTypeId: string;
  appLogCode: string;
  entityType: string;
  entityAction: string;
  actionBy: string;
  eventDateTime: string;
  appLogType: "alert";
  audibleNotification: boolean;
  title: string;
  titleFR: string;
  text: string;
  textFR: string;
  heading: string;
  isCritical: boolean;
  isPrimary: boolean;
  isActionTaken: boolean;
  isSeen: boolean;
  isFromTech: boolean;
  isAlert: boolean;
  isFromOnBoarding: boolean;
  tech: { name?: string; techId: string };
  forTech: boolean;
  isDismissed: boolean;
  dismissedBy: string[];
  priority: "normal" | "urgent";
  appAction: { isArchived: boolean };
  createdBy: string;
  isInActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UnreadAlertsResponse {
  unreadAlerts: UnreadAlert[];
}
