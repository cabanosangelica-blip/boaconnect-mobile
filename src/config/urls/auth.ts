export const auth = {

    login: "/auth/resident/login",

    logout: "/logout",

    me: "/me",

    sendVerification: "/auth/verification/send",

    verifyVerification: "/auth/verification/verify",

    residentMatch: "/auth/resident/match",

    residentLink: "/auth/resident/link",

    register: "/auth/resident/register",

    resubmit: "/auth/resident/resubmit",

    residentContactUpdateRequest: "/auth/resident/contact-update-request",

} as const;