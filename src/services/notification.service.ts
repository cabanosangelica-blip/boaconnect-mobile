import { api } from "@/api/client";

export interface AppNotification {
    id: string;
    type: string;
    data: {
        title?: string;
        message?: string;
        category?: string;
        event?: string;
        action_url?: string | null;
        reference?: {
            type?: string;
            id?: number;
            request_no?: string;
        };
        rejection_reason?: string | null;
    };
    read_at: string | null;
    is_read: boolean;
    created_at: string;
}

export interface NotificationPagination {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    meta?: NotificationPagination;
}

export interface NotificationListResponse
    extends ApiResponse<AppNotification[]> {
    meta: NotificationPagination;
}

export interface UnreadCountResponse
    extends ApiResponse<{ count: number }> {}

const endpoint = "/notifications";

export const notificationService = {
    index: async (page = 1, perPage = 15) => {
        const response = await api.get<NotificationListResponse>(
            endpoint,
            {
                params: {
                    page,
                    per_page: perPage,
                },
            }
        );

        return response.data;
    },

    unreadCount: async () => {
        const response = await api.get<UnreadCountResponse>(
            `${endpoint}/unread-count`
        );

        return response.data.data.count;
    },

    markAsRead: async (id: string) => {
        const response = await api.patch(
            `${endpoint}/${id}/read`
        );

        return response.data;
    },

    markAllAsRead: async () => {
        const response = await api.patch(
            `${endpoint}/read-all`
        );

        return response.data;
    },

    destroy: async (id: string) => {
        const response = await api.delete(
            `${endpoint}/${id}`
        );

        return response.data;
    },
};
