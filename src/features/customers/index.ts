/**
 * Customers feature: list, filters, export, create, and customer detail tabs.
 * Public API — import from `@/features/customers` only from outside the feature when possible.
 */
export { CustomersListScreen } from "./components/customers-list-screen";
export { CustomerDetailScreen } from "./components/customer-detail-screen";
export { CreateCustomerSlideover } from "./components/create-customer-slideover";
export type { CreateCustomerFormValues } from "./lib/create-customer-schema";
export type { CustomerDetailTabId } from "./hooks/use-customer-detail";
export {
  toCustomerSummaryViewModel,
  type CustomerSummaryViewModel,
} from "./view-models/customer-summary-view-model";
