export interface BarangayOfficial {
    id: number;
    barangay_id: number;
    resident_id: number;
    official_position_id: number;

    resident_name: string | null;
    position_name: string | null;
    barangay_name: string | null;

    barangay?: {
        id: number;
        name: string;
    };

    resident?: {
        id: number;
        full_name: string;
    };

    position?: {
        id: number;
        name: string;
    };

    term_start: string | null;
    term_start_label: string | null;

    term_end: string | null;
    term_end_label: string | null;

    is_active: boolean;
    status: string;

    created_at: string | null;
    created_at_label: string | null;

    updated_at: string | null;
    updated_at_label: string | null;
}