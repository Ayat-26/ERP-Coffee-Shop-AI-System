export interface WorkShiftBranch {
  branch_id: number;
  branch_name: string;
  branch_code: string;
}

export interface WorkShift {
  work_shift_id: number;
  branch_id: number;
  shift_name: string;
  start_time: string;
  end_time: string;
  break_minutes: number;
  is_active: boolean;
  employee_schedules_count: number;
  branch: WorkShiftBranch;
}

export interface WorkShiftStats {
  total: number;
  active: number;
  inactive: number;
}

export interface WorkShiftPagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface WorkShiftsData {
  items: WorkShift[];
  pagination: WorkShiftPagination;
  stats: WorkShiftStats;
}

export interface WorkShiftsResponse {
  status: "success";
  message: string;
  data: WorkShiftsData;
}

export interface WorkShiftResponse {
  status: "success";
  message: string;
  data: WorkShift;
}

export interface WorkShiftPayload {
  branch_id: number;
  shift_name: string;
  start_time: string;
  end_time: string;
  break_minutes: number;
  is_active: boolean;
}

export interface WorkShiftFilters {
  search: string;
  branch_id: string;
  status: string;
  page: number;
  per_page: number;
}

export interface WorkShiftDeleteResponse {
  status: "success";
  message: string;
}