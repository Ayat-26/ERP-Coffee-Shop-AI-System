
export interface User {
  user_id: number;
  company_id: number;
  employee_id: number | null;
  username: string;
  email: string | null;
  is_active: boolean;
  mfa_enabled: boolean;
  last_login_at?: string | null;
}

export interface LoginCredentials {
  identifier: string;
  password: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  user: User;
}

export interface ApiResponse {
  status: string;
  message: string;
}
