export interface ConcernCatalogRecord {
  _id: string;
  name: string;
  nameEn?: string;
  nameFr?: string;
  type: string;
  sortPosition?: number;
  active?: boolean;
  linkedItems?: ConcernLinkedItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ConcernLinkedItem {
  _id: string;
  itemId: string;
  itemType: string;
  name: string;
  quantity?: number;
}

export interface UpsertConcernCatalogRequest {
  name: string;
  nameEn?: string;
  nameFr?: string;
  type: string;
  active?: boolean;
  linkedItems?: ConcernLinkedItem[];
}

export interface ConcernatorSuggestion {
  _id: string;
  name: string;
  confidence: number;
  source: string;
  services?: ConcernatorSuggestionService[];
}

export interface ConcernatorSuggestionService {
  serviceId: string;
  serviceName: string;
  laborHours?: number;
}

export interface CustomerConcern {
  _id: string;
  orderId: string;
  name: string;
  type: string;
  status: string;
  services?: CustomerConcernServiceLine[];
  notes?: string;
}

export interface CustomerConcernServiceLine {
  _id: string;
  serviceId: string;
  serviceName: string;
  status: string;
  amount?: number;
  items?: CustomerConcernServiceItem[];
}

export interface CustomerConcernServiceItem {
  _id: string;
  name: string;
  type: string;
  quantity: number;
  price: number;
}

export interface PostOrderConcernBody {
  name: string;
  type: string;
  notes?: string;
  services?: PostOrderConcernServiceBody[];
}

export interface PostOrderConcernServiceBody {
  serviceId?: string;
  serviceName: string;
  items?: PostOrderConcernServiceItemBody[];
}

export interface PostOrderConcernServiceItemBody {
  itemId: string;
  name: string;
  type: string;
  quantity: number;
  price: number;
}

export interface PostOrderConcernRecord {
  _id: string;
  orderId: string;
  name: string;
  type: string;
  status: string;
}
