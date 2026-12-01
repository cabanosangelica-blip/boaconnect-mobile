import type { Resident } from "./resident";
import type { User } from "./user";

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

export interface LoginResponse {
    success: boolean;
    message: string;

    data: {
        token: string;
        user: User;
        resident: Resident | null;
        barangay?: unknown;
    };
}

/*
|--------------------------------------------------------------------------
| Current User
|--------------------------------------------------------------------------
*/

export interface MeResponse {
    success: boolean;
    message: string;

    data: {
        user: User;
        resident: Resident | null;
        barangay?: unknown;
    };
}

/*
|--------------------------------------------------------------------------
| Verification
|--------------------------------------------------------------------------
*/

export interface VerificationResponse {
    success?: boolean;
    message: string;
    verification_token?: string;
    expires_at?: string;
    expires_in?: number;
    resend_after?: number;
}

/*
|--------------------------------------------------------------------------
| Resident Matching
|--------------------------------------------------------------------------
*/

export interface ResidentMatch {
    id: number;
    full_name: string;
    household_no: string | null;
    barangay: string | null;
}

export interface ResidentMatchResponse {
    success: boolean;
    message: string;
    result: ResidentMatchResult;
    resident: ResidentMatch | null;
    verification?: {
        id: number;
        recipient: string;
        channel: "email" | "sms";
    } | null;
    reason?: "multiple_matches" | "contact_mismatch" | null;
}

export type ResidentMatchResult =
    | "matched"
    | "not_found"
    | "invalid_token"
    | "token_expired"
    | "token_already_used"
    | "already_registered"
    | "for_verification";

export interface ResidentMatchPayload {
    verification_token: string;
    barangay_id: number;
    household_no: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    ext_name: string | null;
    date_of_birth: string;
    sex: "male" | "female";
}

export interface ResidentLinkPayload extends ResidentMatchPayload {
    password: string;
    password_confirmation: string;
}

export type ContactUpdateType = "email" | "mobile";

export interface ResidentContactUpdatePayload extends ResidentMatchPayload {
    contact_verification_token: string;
    contact_type: "email" | "mobile";
    requested_contact: string;
}

export interface ResidentContactUpdateResponse {
    success: boolean;
    message: string;
    request: {
        id: number;
        contact_type: "email" | "mobile";
        requested_contact: string;
        status: string;
        created_at: string;
    };
}

/*
|--------------------------------------------------------------------------
| Registration
|--------------------------------------------------------------------------
*/

export interface RegisterResponse {
    success: boolean;
    message: string;
    data?: {
        token: string;
        user: User;
        resident: Resident;
    };
}

/*
|--------------------------------------------------------------------------
| Generic API Message
|--------------------------------------------------------------------------
*/

export interface ApiMessageResponse {
    success: boolean;
    message: string;
}