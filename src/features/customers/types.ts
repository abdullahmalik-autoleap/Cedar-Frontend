/**
 * Customer feature types — local definitions replacing @/services/api/types
 * after the services layer was removed.
 */

export interface CustomerAddress {
  addLine1?: string;
  addLine2?: string;
  city?: string;
  state?: string;
  stateCode?: string;
  zip?: string;
  country?: string;
  streetNumber?: string;
  route?: string;
}

export interface CustomerTagEntry {
  _id?: string;
  categoryId?: string;
  name: string;
  color: string;
  colorhex?: string;
}

export interface CustomerDetail {
  _id: string;
  fullName?: string;
  fullNameQBO?: string;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  isActive: boolean;
  isFleetCustomer?: boolean;
  fleetNumber?: string;
  fleetCode?: string;
  chargeAccountEnable?: boolean;
  taxExempt?: boolean;
  taxExemptReasonId?: string;
  notes?: string;
  contactOnEmail?: boolean;
  contactOnPhone?: boolean;
  preferredLanguage?: string;
  preferredLocation?: string;
  externalId?: string;
  totalSales?: number;
  outstandingBalance?: number;
  roCount?: number;
  creditAmount?: number;
  address?: CustomerAddress;
  businessAddress?: CustomerAddress;
  tags?: CustomerTagEntry[];
  customerTags?: CustomerTagEntry[];
  billingType?: string;
  isMFCustomer?: boolean;
  MFC?: unknown;
  recentInvoice?: Record<string, unknown>;
  customerType?: {
    label: string;
    name: string;
    value: string;
    icon: string;
    placeholder: string;
  };
}

export interface Customer {
  _id: string;
  fullName?: string;
  fullNameQBO?: string;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  isActive: boolean;
  isFleetCustomer?: boolean;
  fleetNumber?: string;
  totalSales?: number;
  outstandingBalance?: number;
  roCount?: number;
  recentInvoice?: Record<string, unknown>;
  tags?: CustomerTagEntry[];
  createdAt?: string;
  lastVisit?: string;
  vehicleCount?: number;
}

export type CustomerListSortField =
  | "fullNameQBO"
  | "totalSales"
  | "roCount"
  | "recentInvoice"
  | "createdAt";

export interface CustomerContactInfoEntry {
  _id?: string;
  contactType?: string;
  contactSource?: string;
  label?: string;
  phoneLabel?: string;
  value?: string;
  isActive?: boolean;
  isPrimary?: boolean;
  isMarketingNotifEnabled?: boolean;
  isOperationalNotifEnabled?: boolean;
}

export interface CustomerContactRecord {
  _id: string;
  contactInfo: CustomerContactInfoEntry[];
}

export interface CustomerContactUpdateEntry {
  contactType: string;
  contactSource: string;
  label: string;
  value: string;
  isActive: boolean;
  isPrimary: boolean;
  isMarketingNotifEnabled: boolean;
  isOperationalNotifEnabled: boolean;
  _id?: string;
}

export interface CustomerContactsUpdatePayload {
  contacts: CustomerContactUpdateEntry[];
}

export interface CustomerUpdateTagEntry {
  categoryId: string;
  name: string;
  color: string;
}

export interface CustomerUpdateBody {
  _id: string;
  companyName: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  fullNameQBO: string;
  contactOnEmail: boolean;
  email: string;
  phone: string;
  contactOnPhone: boolean;
  address: CustomerAddress;
  businessAddress: { country: string };
  isActive: boolean;
  chargeAccountEnable: boolean;
  isFleetCustomer: boolean;
  tags: CustomerUpdateTagEntry[];
  taxExempt: boolean;
  taxExemptReasonId: string;
  externalId: string;
  preferredLocation?: string;
  preferredLanguage: string;
  fleetNumber: string;
}

export interface CustomerVehicleDetail {
  _id: string;
  year?: string;
  make?: string;
  model?: string;
  vin?: string;
  licensePlate?: string;
  mileage?: number;
  color?: string;
  isActive?: boolean;
  customerId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomerTagApi {
  _id: string;
  name: string;
  color: string;
  isSyncedWithQBO?: boolean;
  default?: boolean;
  type?: string;
}

export interface CustomerCreateTagSelection {
  _id: string;
  name: string;
  color: string;
  isSyncedWithQBO?: boolean;
  default?: boolean;
  type?: string;
}

export interface CustomerOnRecordTag {
  _id?: string;
  categoryId?: string;
  name: string;
  color: string;
  colorhex?: string;
}

export interface CustomerAddressDetailsResult {
  address1?: string;
  city?: string;
  state?: string;
  stateCode?: string;
  zip?: string;
  country?: string;
  streetNumber?: string;
  route?: string;
}

export interface CreateCustomerPayload {
  firstName: string;
  lastName: string;
  fullNameQBO: string;
  isActive: boolean;
  chargeAccountEnable: boolean;
  email: string;
  phone: string;
  notes: string;
  taxExempt: boolean;
  taxExemptReason: { qboId: string };
  taxExemptReasonId: string;
  contactOnEmail: boolean;
  contactOnPhone: boolean;
  address: CustomerAddress;
  businessAddress: CustomerAddress;
  emails: Array<{
    contactType: string;
    label: string;
    value: string;
    isActive: boolean;
    isPrimary: boolean;
    isMarketingNotifEnabled: boolean;
    isOperationalNotifEnabled: boolean;
  }>;
  phones: Array<{
    contactType: string;
    label: string;
    value: string;
    isActive: boolean;
    isPrimary: boolean;
    isMarketingNotifEnabled: boolean;
    isOperationalNotifEnabled: boolean;
  }>;
  tags: Array<{
    _id: string;
    name: string;
    color: string;
    isSyncedWithQBO: boolean;
    default: boolean;
    type: string;
    tagType: string;
  }>;
  customerType: {
    label: string;
    name: string;
    value: string;
    icon: string;
    placeholder: string;
  };
  companyName: string;
  isFleetCustomer: boolean;
  fleetNumber: string;
  isCreatedFromEstimate: boolean;
  preferredLanguage: string;
}

export interface CreateCustomerResponse {
  _id: string;
  ok?: boolean;
  error?: string;
}

export interface EstimateServiceLine {
  _id?: string;
  name?: string;
  description?: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice?: number;
}

export interface CustomerEstimate {
  _id: string;
  estimateNumber?: string;
  status?: string;
  createdAt?: string;
  totalAmount?: number;
  services?: EstimateServiceLine[];
  vehicleInfo?: {
    year?: string;
    make?: string;
    model?: string;
    vin?: string;
  };
}

export interface CreditMemoItem {
  _id: string;
  creditMemoNumber?: string;
  amount?: number;
  createdAt?: string;
  reason?: string;
}

export interface CreditMemoListResponse {
  data: CreditMemoItem[];
  totalCount: number;
}

export interface CustomerAppointmentListItem {
  _id: string;
  appointmentDate?: string;
  status?: string;
  vehicleInfo?: {
    year?: string;
    make?: string;
    model?: string;
  };
  services?: string[];
  notes?: string;
}

// MFC types
export interface MfcRequirement {
  code: string;
  display: string;
  requiredFlag?: boolean;
}

export interface MfcEmbedded {
  companyName?: string;
  vehicles?: unknown[];
  shippingDetails?: Record<string, unknown>;
  authorizerDetails?: Record<string, unknown>;
  contactDetails?: Record<string, unknown>;
  fleetSettings?: Record<string, unknown>;
  accountType?: string;
  requirements?: MfcRequirement[];
}

export interface MfcAddress {
  type?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  contactMethods?: {
    phone?: string;
    email?: string;
  };
}

export interface MfcSearchResult {
  _id: string;
  fleetName: string;
  fleetCode: string;
  accountType?: string;
  requirements?: MfcRequirement[];
  addresses: MfcAddress[];
}

export interface MfcContactEntry {
  contactType: string;
  contactSource?: string;
  isActive: boolean;
  isMarketingNotifEnabled: boolean;
  isOperationalNotifEnabled: boolean;
  isPrimary: boolean;
  label: string;
  type?: string;
  value: string;
}

export interface MfcConnectPayload {
  _id: string;
  MFC: unknown;
  address: Record<string, unknown>;
  businessAddress: Record<string, unknown>;
  fleetNumber: string;
  fleetCode: string;
  fullNameQBO: string;
  fullName: string;
  firstName: string;
  isFleetCustomer: boolean;
  isActive: boolean;
  customerType: {
    label: string;
    name: string;
    value: string;
    icon: string;
    placeholder: string;
  };
  emails: unknown[];
  phones: unknown[];
  isMFCustomer: boolean;
  billingType: string;
  isOrderDiscOverride: boolean;
  isShopSuppliesOverride: boolean;
  isLaborRateOverride: boolean;
  isPricingMatrixOverride: boolean;
  isTaxCodeOverride: boolean;
  feeOverrides: unknown[];
  customTaxCode: unknown;
  customLaborRate: unknown;
  customPartPricingMatrix: unknown;
  customTirePricingMatrix: unknown;
  customOrderDiscount: unknown;
  customShopSupplies: { value: string; type: string; cap: string };
  chargeAccountEnable: boolean;
}
