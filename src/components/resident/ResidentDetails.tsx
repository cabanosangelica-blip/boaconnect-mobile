import React from "react";
import {
    ScrollView,
    Text,
    View,
} from "react-native";

import type { Resident } from "@/types/resident";

interface ResidentDetailsProps {
    resident: Resident;
}

function InfoRow({
    label,
    value,
}: {
    label: string;
    value?: string | number | boolean | null;
}) {
    const displayValue =
        value === null || value === undefined || value === ""
            ? "n.a."
            : typeof value === "boolean"
                ? value ? "Yes" : "No"
                : String(value);

    return (
        <View className="border-b border-gray-100 py-3">
            <Text className="text-xs text-gray-500">
                {label}
            </Text>

            <Text className="mt-1 text-sm font-medium text-gray-900">
                {displayValue}
            </Text>
        </View>
    );
}

function Section({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <View className="mb-4 rounded-2xl border border-gray-200 bg-white p-4">
            <Text className="mb-1 text-base font-bold text-green-800">
                {title}
            </Text>

            {children}
        </View>
    );
}

export function ResidentDetails({
    resident,
}: ResidentDetailsProps) {
    const household =
        resident.household ??
        resident.household_registration?.requested_household;

    const motherName = [
        resident.mother_fname,
        resident.mother_midname,
        resident.mother_lname,
    ].filter(Boolean).join(" ");

    const address = [
        resident.house_no,
        resident.street_name,
        resident.subdivision,
        resident.sitio_purok,
        resident.barangay_name,
        resident.city_name,
        resident.province_name,
    ].filter(Boolean).join(", ");

    return (
        <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
                paddingHorizontal: 20,
                paddingTop: 16,
                paddingBottom: 32,
            }}
        >
            {/* Personal Information */}
            <Section title="Personal Information">
                <InfoRow label="Full Name" value={resident.full_name} />
                <InfoRow label="Type of Resident" value={resident.type_of_resident_name} />
                <InfoRow label="Date of Birth" value={resident.date_of_birth} />
                <InfoRow label="Age" value={resident.age} />
                <InfoRow label="Place of Birth" value={resident.place_of_birth} />
                <InfoRow label="Sex" value={resident.sex} />
                <InfoRow label="Gender" value={resident.gender_name} />
                <InfoRow label="Other Gender" value={resident.gender_other} />
                <InfoRow label="Civil Status" value={resident.civil_status_name} />
                <InfoRow label="Pregnant Woman" value={resident.pregnant_woman} />
                <InfoRow label="PhilSys Card Number" value={resident.philsys_card_no} />
            </Section>

            {/* Contact Information */}
            <Section title="Contact Information">
                <InfoRow label="Email Address" value={resident.email_address} />
                <InfoRow label="Mobile Number" value={resident.mobile_no} />
                <InfoRow label="Telephone Number" value={resident.tel_no} />
            </Section>

            {/* Address Information */}
            <Section title="Address Information">
                <InfoRow label="Complete Address" value={address} />
                <InfoRow label="Region" value={resident.region_name} />
                <InfoRow label="Province" value={resident.province_name} />
                <InfoRow label="City / Municipality" value={resident.city_name} />
                <InfoRow label="Barangay" value={resident.barangay_name} />
                <InfoRow label="Sitio / Purok" value={resident.sitio_purok} />
                <InfoRow label="House Number" value={resident.house_no} />
                <InfoRow label="Street" value={resident.street_name} />
                <InfoRow label="Subdivision" value={resident.subdivision} />
                <InfoRow label="ZIP Code" value={resident.zip_code} />
            </Section>

            {/* Other Personal Information */}
            <Section title="Other Personal Information">
                <InfoRow label="Highest Educational Attainment" value={resident.highest_educ_attainment_name} />
                <InfoRow label="Profession / Occupation" value={resident.profession_occupation} />
                <InfoRow label="Blood Type" value={resident.blood_type} />
                <InfoRow label="Height" value={resident.height ? `${resident.height} cm` : null} />
                <InfoRow label="Weight" value={resident.weight ? `${resident.weight} kg` : null} />
                <InfoRow label="Complexion" value={resident.complexion_name} />
                <InfoRow label="Nationality" value={resident.nationality_name} />
                <InfoRow label="Ethnicity" value={resident.ethnicity_name} />
                <InfoRow label="Religion" value={resident.religion_name} />
                <InfoRow label="Other Religion" value={resident.religion_other} />
            </Section>

            {/* Voter Information */}
            <Section title="Voter Information">
                <InfoRow label="Registered Voter" value={resident.registered_voter} />
                <InfoRow label="Resident Voter" value={resident.resident_voter} />
                <InfoRow label="Last Voted Year" value={resident.last_voted_yr} />
            </Section>

            {/* Mother's Maiden Name */}
            <Section title="Mother's Maiden Name">
                <InfoRow label="Mother's Name" value={motherName} />
                <InfoRow
                    label="Resident's Name Upon Birth"
                    value={resident.res_mother_upon_birth}
                />
            </Section>

            {/* Government Assistance */}
            <Section title="Government Assistance">
                <InfoRow
                    label="Government Assistance Program"
                    value={resident.govt_asst_progam_name}
                />
                <InfoRow
                    label="Other Program"
                    value={resident.govt_asst_progam_other}
                />
            </Section>

            {/* Resident Sectors */}
            <Section title="Resident Sectors">
                {resident.sectors?.length ? (
                    resident.sectors.map((sector) => (
                        <View
                            key={sector.sector_id}
                            className="flex-row items-center justify-between border-b border-gray-100 py-3"
                        >
                            <Text className="flex-1 text-sm font-medium text-gray-900">
                                {sector.sector_name}
                            </Text>

                            <Text className="ml-3 text-xs font-semibold text-green-700">
                                {sector.registered ? "Registered" : ""}
                            </Text>
                        </View>
                    ))
                ) : (
                    <Text className="py-3 text-sm text-gray-500">
                        No sectors recorded.
                    </Text>
                )}
            </Section>

            {/* Personal Income Information */}
            <Section title="Personal Income Information">
                <InfoRow
                    label="Source of Income"
                    value={resident.source_of_income_name}
                />
                <InfoRow
                    label="Other Source of Income"
                    value={resident.source_of_income_other}
                />
                <InfoRow
                    label="Monthly Income"
                    value={
                        resident.monthly_income != null
                            ? `₱${Number(resident.monthly_income).toLocaleString("en-PH")}`
                            : null
                    }
                />
            </Section>
        </ScrollView>
    );
}
