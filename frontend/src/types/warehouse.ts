export interface Warehouse {
  warehouse_id: number;
  company_id: number;
  branch_id: number;
  warehouse_code: string;
  warehouse_name: string;
  warehouse_type: string;
  is_active: boolean;
}

export interface WarehousesResponse {
  status: "success";
  message: string;
  data: {
    items: Warehouse[];
  };
}