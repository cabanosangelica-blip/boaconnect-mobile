
import { api } from "@/api/client";

export interface Announcement {
    id: number;
    barangay_id: number | null;

    barangay?: {
        id: number;
        barangay: string;
    } | null;

    title: string;
    content: string;

    image_filename: string | null;
    has_image: boolean;
    image_url: string | null;

    attachment_filename: string | null;
    has_attachment: boolean;
    attachment_url: string | null;

    status: "draft" | "published" | "archived";

    published_at: string | null;
    published_at_label: string;

    created_by: number;
    creator?: {
        id: number;
        name: string;
    } | null;

    published_by: number | null;
    publisher?: {
        id: number;
        name: string;
    } | null;

    created_at: string;
    created_at_label: string;
    updated_at: string;
}

export interface AnnouncementPagination {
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
    meta?: AnnouncementPagination;
}

export interface AnnouncementListResponse
    extends ApiResponse<Announcement[]> {
    meta: AnnouncementPagination;
}

const endpoint = "/resident/announcements";

export const announcementService = {
    index: async (page = 1, perPage = 10) => {
        const response = await api.get<AnnouncementListResponse>(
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

    show: async (id: number) => {
        const response = await api.get<ApiResponse<Announcement>>(
            `${endpoint}/${id}`
        );

        return response.data;
    },

    viewImage: async (id: number) => {
        const response = await api.get(
            `${endpoint}/${id}/image`,
            {
                responseType: "arraybuffer",
            }
        );

        return response;
    },

    viewAttachment: async (id: number) => {
        const response = await api.get(
            `${endpoint}/${id}/attachment`,
            {
                responseType: "arraybuffer",
            }
        );

        return response;
    },
};
