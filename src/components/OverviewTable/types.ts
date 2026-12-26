export interface Account {
  id: number;
  name: string;
  snapshotPosition: number | null;
  snapshotVisible: boolean;
  [key: string]: unknown;
}

export interface Currency {
  id: number;
  code: string;
  name: string;
  snapshotPosition: number | null;
  snapshotVisible: boolean;
  [key: string]: unknown;
}

export interface Snapshot {
  id: number;
  accountId: number;
  currencyId: number;
  quantity: string;
  pricePerUnitUSD: string;
  snapshotDate: string;
  account: Account;
  currency: Currency;
}

export interface Prices {
  BTC: number;
  ETH: number;
  arsPerUsdt: number;
}

export interface OverviewTableProps {
  accounts: Account[];
  currencies: Currency[];
  isLoading: boolean;
}
