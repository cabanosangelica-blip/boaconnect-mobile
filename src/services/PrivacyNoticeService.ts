import { api } from "@/api/client";
import { URLS } from "@/config/urls";

import type {
    PrivacyNoticeResponse,
    AcceptPrivacyNoticePayload,
    AcceptPrivacyNoticeResponse,
} from "@/types/privacyNotice";

export const PrivacyNoticeService = {

    async getActiveNotice(): Promise<PrivacyNoticeResponse> {
        const response = await api.get<PrivacyNoticeResponse>(
            URLS.privacyNotice.show
        );

        return response.data;
    },

    async acceptNotice(
        payload: AcceptPrivacyNoticePayload
    ): Promise<AcceptPrivacyNoticeResponse> {
        const response = await api.post<AcceptPrivacyNoticeResponse>(
            URLS.privacyNotice.accept,
            payload
        );

        return response.data;
    },

};