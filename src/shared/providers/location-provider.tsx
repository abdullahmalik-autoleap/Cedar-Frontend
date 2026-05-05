"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";

interface Shop {
  _id: string;
  name: string;
  companyId?: string;
}

interface ShopAppSettings {
  isDotNumberReqOnInv: boolean;
  isServiceNotesExternal: boolean;
  addDefaultServicesOnRo: boolean;
  defaultCannedServiceIds: string[];
}

interface LocationContextValue {
  shops: Shop[];
  selectedShopId: string | null;
  selectedCompanyId: string | null;
  companyScopeUsesShopIdFallback: boolean;
  shopAppSettings: ShopAppSettings;
  selectShop: (shopId: string | null) => void;
  markLocationSwitchComplete: () => void;
  loading: boolean;
  switching: boolean;
  userFullName: string | null;
  userInitials: string | null;
}

const DEFAULT_APP_SETTINGS: ShopAppSettings = {
  isDotNumberReqOnInv: false,
  isServiceNotesExternal: false,
  addDefaultServicesOnRo: false,
  defaultCannedServiceIds: [],
};

const MOCK_SHOPS: Shop[] = [
  { _id: "shop-1", name: "Main Street Auto", companyId: "company-1" },
  { _id: "shop-2", name: "Downtown Location", companyId: "company-1" },
];

const LocationContext = createContext<LocationContextValue>({
  shops: [],
  selectedShopId: null,
  selectedCompanyId: null,
  companyScopeUsesShopIdFallback: false,
  shopAppSettings: DEFAULT_APP_SETTINGS,
  selectShop: () => {},
  markLocationSwitchComplete: () => {},
  loading: false,
  switching: false,
  userFullName: null,
  userInitials: null,
});

export function LocationProvider({ children }: { children: ReactNode }) {
  const [selectedShopId, setSelectedShopId] = useState<string | null>(MOCK_SHOPS[0]?._id ?? null);
  const [switching, setSwitching] = useState(false);

  const selectedCompanyId = useMemo(() => {
    const shop = MOCK_SHOPS.find((s) => s._id === selectedShopId);
    return shop?.companyId ?? null;
  }, [selectedShopId]);

  const markLocationSwitchComplete = useCallback(() => {
    setSwitching(false);
  }, []);

  const selectShop = useCallback((shopId: string | null) => {
    setSwitching(true);
    setSelectedShopId(shopId);
    setTimeout(() => setSwitching(false), 300);
  }, []);

  return (
    <LocationContext.Provider
      value={{
        shops: MOCK_SHOPS,
        selectedShopId,
        selectedCompanyId,
        companyScopeUsesShopIdFallback: false,
        shopAppSettings: DEFAULT_APP_SETTINGS,
        selectShop,
        markLocationSwitchComplete,
        loading: false,
        switching,
        userFullName: "Template User",
        userInitials: "TU",
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  return useContext(LocationContext);
}
