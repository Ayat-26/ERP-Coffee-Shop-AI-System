export interface PriceList {
  price_list_id: number;
  price_list_name: string;
  currency_code: string;
  is_default: boolean;
}

export interface PriceListsResponse {
  status: string;
  message: string;
  data: {
    items: PriceList[];
  };
}