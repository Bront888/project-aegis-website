export type Role = 'patient' | 'pharmacist' | 'courier' | 'admin';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | null;

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone_number: string;
  role: Role;
  date_of_birth?: string | null;
  residential_address?: string | null;
  profile_picture?: string | null;
  verification_status?: VerificationStatus;
  rejection_reason?: string | null;
}

export interface LoginResult extends User {
  access_token?: string | null;
  refresh_token?: string | null;
  requires_2fa?: boolean | null;
  mfa_setup_required?: boolean | null;
}
