import React, { useCallback, useState } from "react";

import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    BuildingOffice2Icon,
    CalendarDaysIcon,
    UserCircleIcon,
} from "react-native-heroicons/outline";

import { useFocusEffect } from "@react-navigation/native";

import barangayOfficialService from "@/services/barangay-official.service";

import type {
    BarangayOfficial,
} from "@/types/barangay-official";

export function BarangayOfficialsScreen() {

    const [officials, setOfficials] =
        useState<BarangayOfficial[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const loadOfficials = useCallback(
        async (isRefresh = false) => {

            try {
                if (isRefresh) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                setError(null);

                const response =
                    await barangayOfficialService.myBarangay();

                setOfficials(response.data.data ?? []);

            } catch (err) {

                console.error(
                    "Failed to load barangay officials:",
                    err
                );

                setError(
                    "Unable to load barangay officials. Please try again."
                );

            } finally {
                setLoading(false);
                setRefreshing(false);
            }

        },
        []
    );

    useFocusEffect(
        useCallback(() => {
            loadOfficials();
        }, [loadOfficials])
    );

    return (
        <SafeAreaView className="flex-1 bg-gray-100">

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => loadOfficials(true)}
                        colors={["#166534"]}
                    />
                }
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 20,
                    paddingBottom: 32,
                }}
            >

                {/* Header */}
                <View className="mb-6">

                    <View className="flex-row items-center">

                        <View className="h-12 w-12 items-center justify-center rounded-xl bg-green-100">
                            <BuildingOffice2Icon
                                size={27}
                                color="#166534"
                            />
                        </View>

                        <View className="ml-3 flex-1">

                            <Text className="text-xl font-bold text-gray-900">
                                Barangay Officials
                            </Text>

                            <Text className="mt-1 text-xs text-gray-500">
                                Meet the officials serving your barangay
                            </Text>

                        </View>

                    </View>

                    {!loading && !error && (
                        <View className="mt-4 rounded-xl border border-green-100 bg-green-50 px-4 py-3">

                            <Text className="text-sm font-semibold text-green-800">
                                {officials.length} {officials.length === 1
                                    ? "Active Official"
                                    : "Active Officials"}
                            </Text>

                        </View>
                    )}

                </View>

                {/* Loading */}
                {loading ? (

                    <View className="items-center rounded-2xl bg-white py-12">

                        <ActivityIndicator
                            size="large"
                            color="#166534"
                        />

                        <Text className="mt-3 text-sm text-gray-500">
                            Loading barangay officials...
                        </Text>

                    </View>

                ) : error ? (

                    /* Error */
                    <View className="items-center rounded-2xl border border-red-100 bg-white px-5 py-10">

                        <Text className="text-base font-bold text-gray-900">
                            Something went wrong
                        </Text>

                        <Text className="mt-2 text-center text-sm text-gray-500">
                            {error}
                        </Text>

                    </View>

                ) : officials.length === 0 ? (

                    /* Empty State */
                    <View className="items-center rounded-2xl border border-gray-200 bg-white px-5 py-12">

                        <View className="h-16 w-16 items-center justify-center rounded-full bg-green-50">

                            <BuildingOffice2Icon
                                size={32}
                                color="#166534"
                            />

                        </View>

                        <Text className="mt-4 text-base font-bold text-gray-900">
                            No Officials Available
                        </Text>

                        <Text className="mt-2 text-center text-sm leading-6 text-gray-500">
                            There are currently no active barangay officials listed.
                        </Text>

                    </View>

                ) : (

                    /* Officials List */
                    officials.map((official) => (

                        <OfficialCard
                            key={official.id}
                            official={official}
                        />

                    ))

                )}

            </ScrollView>

        </SafeAreaView>
    );
}

type OfficialCardProps = {
    official: BarangayOfficial;
};

function OfficialCard({
    official,
}: OfficialCardProps) {

    return (

        <View className="mb-4 overflow-hidden rounded-2xl border border-gray-200 bg-white">

            {/* Position */}
            <View className="bg-green-800 px-4 py-3">

                <Text className="text-xs font-semibold uppercase tracking-wide text-green-100">
                    Official Position
                </Text>

                <Text className="mt-1 text-base font-bold text-white">
                    {official.position_name ?? official.position?.name ?? "Barangay Official"}
                </Text>

            </View>

            {/* Official Details */}
            <View className="p-4">

                <View className="flex-row items-center">

                    <View className="h-12 w-12 items-center justify-center rounded-full bg-green-50">

                        <UserCircleIcon
                            size={34}
                            color="#166534"
                        />

                    </View>

                    <View className="ml-3 flex-1">

                        <Text className="text-base font-bold text-gray-900">
                            {official.resident_name ?? official.resident?.full_name ?? "Name unavailable"}
                        </Text>

                        <Text className="mt-1 text-xs text-gray-500">
                            {official.barangay_name ?? official.barangay?.name ?? "Barangay"}
                        </Text>

                    </View>

                </View>

                {/* Term */}
                <View className="mt-4 border-t border-gray-100 pt-4">

                    <View className="flex-row items-center">

                        <CalendarDaysIcon
                            size={18}
                            color="#6B7280"
                        />

                        <Text className="ml-2 text-xs font-semibold text-gray-600">
                            Term of Office
                        </Text>

                    </View>

                    <Text className="mt-2 text-sm text-gray-800">

                        {official.term_start_label ?? official.term_start ?? "Not specified"}

                        {"  -  "}

                        {official.term_end_label ?? official.term_end ?? "Present"}

                    </Text>

                </View>

            </View>

        </View>

    );
}
