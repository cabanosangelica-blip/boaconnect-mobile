import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

import { ResidentRegistrationForm } from "@/components/resident-registration/ResidentRegistrationForm";
import householdService from "@/services/household.service";

import {
    initialResidentRegistrationForm,
    mapResidentToRegistrationForm,
    type ResidentRegistrationFormData,
} from "@/utils/residentRegistrationForm";

import type { StoreHouseholdMemberPayload } from "@/types/registration";
import type { Resident } from "@/types/resident";
import type { AppStackScreenProps } from "@/navigation/AppNavigator";

type Props = AppStackScreenProps<"AddHouseholdMember">;

export function AddHouseholdMemberScreen({ route }: Props) {
    const navigation = useNavigation<any>();

    const residentId = route.params?.residentId;
    const isEditing = !!residentId;

    const [loading, setLoading] = useState(false);
    const [loadingDetails, setLoadingDetails] = useState(isEditing);
    const [initialValues, setInitialValues] =
        useState<ResidentRegistrationFormData>(
            initialResidentRegistrationForm
        );

    const loadMemberDetails = useCallback(async () => {
        if (!residentId) return;

        try {
            setLoadingDetails(true);

            const response =
                await householdService.getMemberDetails(residentId);

            if (!response.data?.success || !response.data?.data) {
                throw new Error(
                    response.data?.message ||
                    "Unable to load household member details."
                );
            }

            const resident = response.data.data as Resident;

            if (resident.household_registration?.status !== "pending") {
                Alert.alert(
                    "Unable to Edit",
                    "Only household members awaiting Secretary verification can be edited.",
                    [{ text: "OK", onPress: () => navigation.goBack() }]
                );
                return;
            }

            setInitialValues(mapResidentToRegistrationForm(resident));
        } catch (error: any) {
            console.error("Load household member error:", error);

            Alert.alert(
                "Unable to Load Member",
                error?.response?.data?.message ||
                    error?.message ||
                    "Unable to load household member details.",
                [{ text: "OK", onPress: () => navigation.goBack() }]
            );
        } finally {
            setLoadingDetails(false);
        }
    }, [residentId, navigation]);

    useEffect(() => {
        if (isEditing) {
            loadMemberDetails();
        }
    }, [isEditing, loadMemberDetails]);

    const handleSubmit = async (
        form: ResidentRegistrationFormData
    ) => {
        setLoading(true);

        try {
            const {
                region_id,
                province_id,
                city_id,
                barangay_id,
                sitio_purok_id,
                sitio_purok,
                house_no,
                street_name,
                subdivision,
                zip_code,
                requested_household_no,
                household_details,
                ...memberData
            } = form;

            const payload: StoreHouseholdMemberPayload = memberData;

            const response = isEditing
                ? await householdService.updateMember(
                      residentId!,
                      payload
                  )
                : await householdService.addMember(payload);

            if (!response.data?.success) {
                throw new Error(
                    response.data?.message ||
                        `Unable to ${isEditing ? "update" : "add"} household member.`
                );
            }

            Alert.alert(
                isEditing ? "Member Updated" : "Member Submitted",
                isEditing
                    ? "The household member's information has been updated successfully."
                    : "The family member has been submitted successfully. Their household membership will remain pending until verified by the Barangay Secretary.",
                [
                    {
                        text: "OK",
                        onPress: () => navigation.goBack(),
                    },
                ]
            );
        } catch (error: any) {
            Alert.alert(
                isEditing ? "Update Failed" : "Submission Failed",
                error?.response?.data?.message ||
                    error?.message ||
                    `Unable to ${isEditing ? "update" : "submit"} household member.`
            );
        } finally {
            setLoading(false);
        }
    };

    if (loadingDetails) {
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
                <ActivityIndicator size="large" color="#166534" />

                <Text className="mt-3 text-gray-500">
                    Loading household member details...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView edges={["left", "right", "bottom"]} className="flex-1 bg-gray-50">
            <View className="bg-green-800 px-5 py-5">
                <Text className="text-xl font-bold text-white">
                    {isEditing ? "Edit Family Member" : "Add Family Member"}
                </Text>

                <Text className="mt-1 text-sm leading-5 text-green-100">
                    {isEditing
                        ? "Update the personal information of this household member while awaiting verification."
                        : "Provide the personal information of your family member. Their household membership will remain pending until verified by the Barangay Secretary."}
                </Text>
            </View>

            <View className="flex-1">
                <ResidentRegistrationForm
                    initialValues={initialValues}
                    mode="household-member"
                    loading={loading}
                    submitLabel={
                        isEditing
                            ? "Save Changes"
                            : "Submit Family Member"
                    }
                    onSubmit={handleSubmit}
                    footer={
                        <View className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <Text className="font-semibold text-amber-800">
                                Secretary Verification Required
                            </Text>

                            <Text className="mt-1 text-sm leading-5 text-amber-700">
                                {isEditing
                                    ? "Changes will be saved to the pending household member's profile. The Barangay Secretary will still need to verify the household membership."
                                    : "This family member will remain pending until the Barangay Secretary verifies the submitted information."}
                            </Text>
                        </View>
                    }
                />
            </View>
        </SafeAreaView>
    );
}
