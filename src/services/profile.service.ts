import { api } from "@/api/client";

export interface UpdatePasswordPayload {
    current_password: string;
    password: string;
    password_confirmation: string;
}

interface ApiResponse {
    success: boolean;
    message: string;
    data: null;
}

export const profileService = {
    updatePassword: async (payload: UpdatePasswordPayload) => {
        const response = await api.put<ApiResponse>(
            "/profile/password",
            payload
        );

        return response.data;
    },
};
