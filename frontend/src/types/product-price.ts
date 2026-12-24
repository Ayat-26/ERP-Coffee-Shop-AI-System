
export interface ProductPriceList {
  price_list_id: number;
  price_list_name: string;
  currency_code: string;
}

export interface ProductPriceVariant {
  variant_id: number;
  product_id: number;
  variant_name: string;
  sku: string | null;
  barcode: string | null;
  product?: {
    product_id: number;
    product_name: string;
    product_code: string;
  };
}

export interface ProductPrice {
  product_price_id: number;
  price_list_id: number;
  variant_id: number;
  unit_price: string | number;
  price_list?: ProductPriceList;
  variant?: ProductPriceVariant;
}

export interface ProductPricePayload {
  price_list_id: number;
  variant_id: number;
  unit_price: number;
}

export interface ProductPriceUpdatePayload {
  price_list_id?: number;
  variant_id?: number;
  unit_price?: number;
}

export interface ProductPricePagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ProductPricesData {
  items: ProductPrice[];
  pagination: ProductPricePagination;
}

export interface ProductPricesResponse {
  status: string;
  message: string;
  data: ProductPricesData;
}

export interface ProductPriceResponse {
  status: string;
  message: string;
  data: ProductPrice;
}

export interface ProductPriceDeleteResponse {
  status: string;
  message: string;
}

export interface ProductPriceFilters {
  price_list_id?: number;
  variant_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
}
