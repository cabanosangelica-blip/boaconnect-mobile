import { useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

import { useAuth } from "@/hooks/useAuth";

import { ResidentRegistrationForm } from "@/components/resident-registration/ResidentRegistrationForm";

import { residentProfileService } from "@/services/resident-profile.service";

import { mapResidentToRegistrationForm } from "@/utils/residentRegistrationForm";

import type { ResidentRegistrationFormData } from "@/utils/residentRegistrationForm";

export function ResidentProfileScreen() {
    const navigation = useNavigation<any>();

    const { resident, restore } = useAuth();

    const [saving, setSaving] = useState(false);

    const initialValues = useMemo(
        () => resident
            ? mapResidentToRegistrationForm(resident)
            : null,
        [resident]
    );

    const handleSubmit = async (
        form: ResidentRegistrationFormData
    ) => {
        if (!resident) {
            Alert.alert(
                "Profile Unavailable",
                "Your resident information could not be loaded."
            );
            return;
        }

        setSaving(true);

        try {
            const response = await residentProfileService.update(form);

            if (!response.success) {
                throw new Error(
                    response.message || "Unable to update your profile."
                );
            }

            // Refresh the authenticated resident information.
            await restore();

            // Return to the ProfileScreen.
            navigation.goBack();

            Alert.alert(
                "Profile Updated",
                response.message ||
                    "Your profile information has been updated successfully."
            );

        } catch (error: any) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Something went wrong while updating your profile.";

            Alert.alert("Update Failed", message);
        } finally {
            setSaving(false);
        }
    };

    if (!resident || !initialValues) {
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
                <ActivityIndicator size="large" color="#166534" />

                <Text className="mt-3 text-gray-500">
                    Loading your profile...
                </Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            edges={["left", "right", "bottom"]}
            className="flex-1 bg-gray-50"
        >
            <View className="px-5 pb-3 pt-4">
                <Text className="text-xl font-bold text-green-800">
                    Edit Personal Information
                </Text>

                <Text className="mt-1 text-sm text-gray-500">
                    Keep your resident information up to date.
                </Text>

                <Text className="mt-2 text-xs text-gray-500">
                    Your registered email address cannot be changed here.
                    Contact the Barangay office if you need to update it.
                </Text>
            </View>

            <View className="flex-1">
                <ResidentRegistrationForm
                    mode="profile"
                    initialValues={initialValues}
                    emailEditable={false}
                    loading={saving}
                    submitLabel="Save Changes"
                    onSubmit={handleSubmit}
                />
            </View>
        </SafeAreaView>
    );
}
