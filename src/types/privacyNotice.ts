export type PrivacyNotice = {
    version: string;
    title: string;
    content: string;
    effective_at: string | null;
};

export type PrivacyNoticeResponse = {
    success: boolean;
    message: string;
    data: PrivacyNotice;
    meta: Record<string, unknown>;
};

export type AcceptPrivacyNoticePayload = {
    recipient: string;
    channel: "email" | "sms";
    accepted: boolean;
};

export type AcceptPrivacyNoticeResponse = {
    success: boolean;
    message: string;
    data: {
        acceptance_token: string;
        notice_version: string;
        accepted_at: string;
    };
    meta: Record<string, unknown>;
};