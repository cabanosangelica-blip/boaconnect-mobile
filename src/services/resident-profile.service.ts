import { api } from "@/api/client";
import type { ResidentRegistrationFormData } from "@/utils/residentRegistrationForm";

const PROFILE_FIELDS: (keyof ResidentRegistrationFormData)[] = [
    "type_of_resident",
    "philsys_card_no",
    "last_name",
    "first_name",
    "middle_name",
    "ext_name",
    "date_of_birth",
    "place_of_birth",
    "res_mother_upon_birth",
    "sex",
    "gender",
    "gender_other",
    "civil_status",
    "pregnant_woman",
    "highest_educ_attainment",
    "profession_occupation",

    "mobile_no",
    "tel_no",

    "region_id",
    "province_id",
    "city_id",
    "barangay_id",
    "sitio_purok_id",
    "sitio_purok",
    "house_no",
    "street_name",
    "subdivision",
    "zip_code",

    "blood_type",
    "height",
    "weight",
    "complexion",
    "nationality",
    "registered_voter",
    "resident_voter",
    "last_voted_yr",
    "ethnicity_id",
    "religion",
    "religion_other",

    "mother_fname",
    "mother_midname",
    "mother_lname",

    "govt_asst_progam",
    "govt_asst_progam_other",

    "sectors",

    "source_of_income",
    "source_of_income_other",
    "monthly_income",
];

export const residentProfileService = {
    async update(form: ResidentRegistrationFormData) {
        const payload = Object.fromEntries(
            PROFILE_FIELDS.map((field) => [field, form[field]])
        );

        const response = await api.put(
            "/auth/resident/profile",
            payload
        );

        return response.data;
    },
};