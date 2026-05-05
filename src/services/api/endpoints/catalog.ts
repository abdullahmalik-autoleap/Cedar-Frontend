/* eslint-disable @typescript-eslint/no-explicit-any */
type StubFn = (...args: any[]) => Promise<any>;
/* eslint-enable @typescript-eslint/no-explicit-any */

const noop = async (): Promise<never> => {
  throw new Error("API endpoint stub: not implemented");
};

export interface CityResult {
  city: string;
  state: string;
  country: string;
  zip?: string;
}

export interface CatalogPartLookItem {
  _id: string;
  name: string;
  partNumber?: string;
  type: string;
  price?: number;
}

export interface SalesCodeGroup {
  _id: string;
  name: string;
  items: SalesCodeItem[];
}

export interface SalesCodeItem {
  _id: string;
  name: string;
  code: string;
}

export const postCatalogSuppliersList: StubFn = noop;
export const getSupplierReferenceList: StubFn = noop;
export const postCreateSupplier: StubFn = noop;
export const putUpdateSupplier: StubFn = noop;
export const getCitiesSearch: StubFn = noop;
