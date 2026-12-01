import { api } from "@/api/client";
import type { ResidentHousehold } from "@/types/resident";
import type { StoreHouseholdMemberPayload } from "@/types/registration";

export interface HouseholdMember {
    id: number;
    full_name: string;
    relationship_to_hh_head_name: string;
    is_household_head: boolean;
    registration_status: "pending" | "approved" | "rejected" | null;
    is_authorized_member: boolean;
    has_account: boolean;
}

export interface HouseholdResponse {
    household: ResidentHousehold;
    members: HouseholdMember[];
}

const householdService = {
    getMembers() {
        return api.get("/my-household/members");
    },

    getMemberDetails(residentId: number) {
        return api.get(`/my-household/members/${residentId}`);
    },

    addMember(payload: StoreHouseholdMemberPayload) {
        return api.post("/my-household/members", payload);
    },

    updateMember(
        residentId: number,
        payload: StoreHouseholdMemberPayload
    ) {
        return api.put(
            `/my-household/members/${residentId}`,
            payload
        );
    },

    assignAuthorizedMember(residentId: number) {
        return api.put("/my-household/authorized-member", {
            resident_id: residentId,
        });
    },

    revokeAuthorizedMember() {
        return api.delete("/my-household/authorized-member");
    },
};

export default householdService;