export interface Branch {
  branch_id: number;
  company_id: number;
  branch_code: string;
  branch_name: string;
  city: string | null;
}

export interface BranchesResponse {
  status: "success";
  message: string;
  data: {
    items: Branch[];
  };
}