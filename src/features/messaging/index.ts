/**
 * Messaging feature — two-way SMS between service advisors and customers.
 *
 * Public API:
 * - MessagingScreen: the full-page screen component
 * - useOpenCount: unread conversation count for the sidebar badge
 * - useUnreadCount: unread-conversation badge count with richer fallback logic
 * - useCustomerSearch: search customers by name/phone for new conversation dialog
 */
export { MessagingScreen } from "./components/messaging-screen";
export { useOpenCount } from "./hooks/use-open-count";
export { useUnreadCount } from "./hooks/use-unread-count";
export { useCustomerSearch } from "./hooks/use-customer-search";
