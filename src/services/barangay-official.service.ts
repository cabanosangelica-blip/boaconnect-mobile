import { api } from "@/api/client";

import type {
    BarangayOfficial,
} from "@/types/barangay-official";

const barangayOfficialService = {

    myBarangay() {

        return api.get<{
            data: BarangayOfficial[];
            message: string;
        }>(
            "/barangay-officials/my-barangay"
        );

    },

};

export default barangayOfficialService;