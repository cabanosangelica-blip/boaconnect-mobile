import { useCallback, useEffect, useState } from "react";

import {
    ActivityIndicator,
    Pressable,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import type { Resident } from "@/types/resident";

import householdService from "@/services/household.service";

import { ResidentDetails } from "@/components/resident/ResidentDetails";

import type { AppStackScreenProps } from "@/navigation/AppNavigator";

type Props = AppStackScreenProps<"HouseholdMemberDetails">;

export function HouseholdMemberDetailsScreen({
    route,
}: Props) {
    const { residentId } = route.params;
    const navigation = useNavigation<any>();

    const [resident, setResident] = useState<Resident | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadDetails = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const response =
                await householdService.getMemberDetails(residentId);

            if (!response.data?.success || !response.data?.data) {
                throw new Error(
                    response.data?.message ||
                    "Unable to retrieve household member details."
                );
            }

            setResident(response.data.data as Resident);

        } catch (err: any) {
            console.error(
                "Failed to load household member details:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load household member details."
            );

        } finally {
            setLoading(false);
        }
    }, [residentId]);

    useFocusEffect(
        useCallback(() => {
            loadDetails();
        }, [loadDetails])
    );

    if (loading) {
        return (
            <SafeAreaView
                edges={["left", "right", "bottom"]}
                className="flex-1 items-center justify-center bg-gray-50"
            >
                <ActivityIndicator
                    size="large"
                    color="#166534"
                />

                <Text className="mt-3 text-sm text-gray-500">
                    Loading resident information...
                </Text>
            </SafeAreaView>
        );
    }

    if (error || !resident) {
        return (
            <SafeAreaView
                edges={["left", "right", "bottom"]}
                className="flex-1 items-center justify-center bg-gray-50 px-6"
            >
                <Text className="text-lg font-bold text-gray-900">
                    Unable to Load Details
                </Text>

                <Text className="mt-2 text-center text-sm text-gray-500">
                    {error || "Resident information is unavailable."}
                </Text>

                <Pressable
                    onPress={loadDetails}
                    className="mt-5 rounded-xl bg-green-800 px-6 py-3 active:bg-green-900"
                >
                    <Text className="font-semibold text-white">
                        Try Again
                    </Text>
                </Pressable>
            </SafeAreaView>
        );
    }

    const canEdit =
        resident.household_registration?.status === "pending";

    return (
        <SafeAreaView
            edges={["left", "right", "bottom"]}
            className="flex-1 bg-gray-50"
        >
            <View className="border-b border-gray-200 bg-white px-5 py-4">
                <Text className="text-lg font-bold text-gray-900">
                    {resident.full_name}
                </Text>

                <Text className="mt-1 text-xs text-gray-500">
                    {resident.relationship_to_hh_head_name ||
                        "Household Member"}
                </Text>

                {canEdit && (
                    <View className="mt-3 flex-row items-center justify-between">
                        <View className="rounded-full bg-yellow-100 px-3 py-1">
                            <Text className="text-xs font-semibold text-yellow-800">
                                Awaiting Secretary Verification
                            </Text>
                        </View>

                        <Pressable
                            onPress={() =>
                                navigation.navigate("AddHouseholdMember", {
                                    residentId: resident.id,
                                })
                            }
                            className="flex-row items-center rounded-lg bg-green-800 px-4 py-2 active:bg-green-900"
                        >
                            <Text className="mr-2 text-sm font-semibold text-white">
                                ✎
                            </Text>

                            <Text className="text-sm font-semibold text-white">
                                Edit
                            </Text>
                        </Pressable>
                    </View>
                )}

                {resident.household_registration?.status === "rejected" && (
                    <View className="mt-3 self-start rounded-full bg-red-100 px-3 py-1">
                        <Text className="text-xs font-semibold text-red-700">
                            Registration Rejected
                        </Text>
                    </View>
                )}
            </View>

            <ResidentDetails resident={resident} />
        </SafeAreaView>
    );
}
