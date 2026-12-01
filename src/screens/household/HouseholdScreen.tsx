import React, { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Pressable,
    RefreshControl,
    ScrollView,
    Text,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    HomeIcon,
    UserCircleIcon,
    UserGroupIcon,
    ShieldCheckIcon,
    ClockIcon,
    CheckCircleIcon,
    PlusIcon,
} from "react-native-heroicons/outline";

import { useFocusEffect, useNavigation, } from "@react-navigation/native";

import { useAuth } from "@/hooks/useAuth";
import householdService from "@/services/household.service";

import type {
    HouseholdMember,
} from "@/services/household.service";
import type { ResidentHousehold } from "@/types/resident";

export function HouseholdScreen() {
    const navigation = useNavigation<any>();
    const { resident } = useAuth();

    const [members, setMembers] =
        useState<HouseholdMember[]>([]);

    const [household, setHousehold] =  useState<ResidentHousehold | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const loadMembers = useCallback(
        async (isRefresh = false) => {

            try {
                if (isRefresh) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                setError(null);

                const response = await householdService.getMembers();

                setHousehold(response.data.data.household ?? null);
                setMembers(response.data.data.members ?? []);

            } catch (err) {

                console.error(
                    "Failed to load household members:",
                    err
                );

                setError(
                    "Unable to load household members. Please try again."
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
            loadMembers();
        }, [loadMembers])
    );

    const pendingCount = members.filter(
        member => member.registration_status === "pending"
    ).length;

    const currentMember = members.find(
        member => member.id === resident?.id
    );

    const canAddMembers = !!currentMember && (
        currentMember.is_household_head ||
        currentMember.is_authorized_member
    );

    const isHouseholdHead =
        currentMember?.is_household_head === true;

    const currentAuthorizedMember = members.find(
        member => member.is_authorized_member
    );

    const eligibleMembers = members.filter(
        member =>
            !member.is_household_head &&
            member.has_account &&
            member.registration_status !== "pending" &&
            member.registration_status !== "rejected"
    );

    const handleAssignAuthorizedMember = (member: HouseholdMember) => {
        Alert.alert(
            "Assign Authorized Representative",
            `Are you sure you want to assign ${member.full_name} as your household's authorized representative?`,
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Assign",
                    onPress: async () => {
                        try {
                            const response =
                                await householdService.assignAuthorizedMember(member.id);

                            if (!response.data?.success) {
                                throw new Error(
                                    response.data?.message ||
                                    "Unable to assign authorized representative."
                                );
                            }

                            Alert.alert(
                                "Success",
                                `${member.full_name} has been assigned as the authorized representative.`
                            );

                            await loadMembers();
                        } catch (error: any) {
                            console.error(
                                "Failed to assign authorized representative:",
                                error
                            );

                            Alert.alert(
                                "Assignment Failed",
                                error.response?.data?.message ||
                                error.message ||
                                "Unable to assign authorized representative."
                            );
                        }
                    },
                },
            ]
        );
    };

    const handleRevokeAuthorizedMember = () => {
        if (!currentAuthorizedMember) return;

        Alert.alert(
            "Revoke Authorized Representative",
            `Are you sure you want to revoke ${currentAuthorizedMember.full_name}'s authorization?`,
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Revoke",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const response =
                                await householdService.revokeAuthorizedMember();

                            if (!response.data?.success) {
                                throw new Error(
                                    response.data?.message ||
                                    "Unable to revoke authorized representative."
                                );
                            }

                            Alert.alert(
                                "Success",
                                "The authorized representative has been revoked."
                            );

                            await loadMembers();
                        } catch (error: any) {
                            console.error(
                                "Failed to revoke authorized representative:",
                                error
                            );

                            Alert.alert(
                                "Revocation Failed",
                                error.response?.data?.message ||
                                error.message ||
                                "Unable to revoke authorized representative."
                            );
                        }
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView edges={["left", "right", "bottom"]} className="flex-1 bg-gray-100">

            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => loadMembers(true)}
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

                            <HomeIcon
                                size={27}
                                color="#166534"
                            />

                        </View>

                        <View className="ml-3 flex-1">

                            <Text className="text-xl font-bold text-gray-900">
                                Household Information
                            </Text>

                            <Text className="mt-1 text-xs text-gray-500">
                                View your registered household members
                            </Text>

                        </View>

                    </View>

                    {!loading && !error && household && (
                        <HouseholdInformation household={household} />
                    )}

                    {!loading && !error && (
                        <View className="flex-row">

                            <View className="mr-3 flex-1 rounded-xl border border-green-100 bg-green-50 px-4 py-3">

                                <Text className="text-2xl font-bold text-green-800">
                                    {members.length}
                                </Text>

                                <Text className="mt-1 text-xs text-green-700">
                                    Household Members
                                </Text>

                            </View>

                            <View className="flex-1 rounded-xl border border-yellow-100 bg-yellow-50 px-4 py-3">

                                <Text className="text-2xl font-bold text-yellow-800">
                                    {pendingCount}
                                </Text>

                                <Text className="mt-1 text-xs text-yellow-700">
                                    Pending Verification
                                </Text>

                            </View>

                        </View>
                    )}

                    {!loading && !error && canAddMembers && (
                        <Pressable
                            onPress={() => navigation.navigate("AddHouseholdMember")}
                            className="mt-4 flex-row items-center justify-center rounded-xl bg-green-800 px-4 py-3.5 active:bg-green-900"
                        >
                            <PlusIcon size={20} color="#FFFFFF" />

                            <Text className="ml-2 text-sm font-bold text-white">
                                Add Family Member
                            </Text>
                        </Pressable>
                    )}

                    {!loading && !error && isHouseholdHead && (
                            <AuthorizedRepresentativeSection
                                currentMember={currentAuthorizedMember}
                                eligibleMembers={eligibleMembers}
                                onAssign={handleAssignAuthorizedMember}
                                onRevoke={handleRevokeAuthorizedMember}
                            />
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
                            Loading household members...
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

                ) : members.length === 0 ? (

                    /* Empty State */
                    <View className="items-center rounded-2xl border border-gray-200 bg-white px-5 py-12">

                        <View className="h-16 w-16 items-center justify-center rounded-full bg-green-50">

                            <UserGroupIcon
                                size={32}
                                color="#166534"
                            />

                        </View>

                        <Text className="mt-4 text-base font-bold text-gray-900">
                            No Household Members
                        </Text>

                        <Text className="mt-2 text-center text-sm leading-6 text-gray-500">
                            No household members are currently available.
                        </Text>

                    </View>

                ) : (

                    /* Members List */
                    <View>

                        <Text className="mb-3 text-base font-bold text-gray-900">
                            Household Members
                        </Text>

                        {members.map(member => (

                            <HouseholdMemberCard
                                key={member.id}
                                member={member}
                                onPress={() =>
                                    navigation.navigate("HouseholdMemberDetails", {
                                        residentId: member.id,
                                    })
                                }
                            />

                        ))}

                    </View>

                )}

            </ScrollView>

        </SafeAreaView>
    );
}

type HouseholdMemberCardProps = {
    member: HouseholdMember;
    onPress: () => void;
};

function HouseholdMemberCard({
    member,
    onPress,
}: HouseholdMemberCardProps) {

    const isPending =
        member.registration_status === "pending";

    const isRejected =
        member.registration_status === "rejected";

    return (

        <Pressable
            onPress={onPress}
            className="mb-3 rounded-2xl border border-gray-200 bg-white p-4 active:bg-green-50"
        >

            <View className="flex-row items-center">

                <View className="h-12 w-12 items-center justify-center rounded-full bg-green-50">

                    <UserCircleIcon
                        size={34}
                        color="#166534"
                    />

                </View>

                <View className="ml-3 flex-1">

                    <Text className="text-base font-bold text-gray-900">
                        {member.full_name}
                    </Text>

                    <Text className="mt-1 text-xs text-gray-500">
                        {member.relationship_to_hh_head_name ?? "Household Member"}
                    </Text>

                </View>

            </View>

            {/* Member Roles */}
            <View className="mt-3 flex-row flex-wrap">

                {member.is_household_head && (
                    <View className="mr-2 mt-1 rounded-full bg-green-100 px-3 py-1">

                        <Text className="text-xs font-semibold text-green-800">
                            Household Head
                        </Text>

                    </View>
                )}

                {member.is_authorized_member && (
                    <View className="mr-2 mt-1 rounded-full bg-blue-100 px-3 py-1">

                        <Text className="text-xs font-semibold text-blue-800">
                            Authorized Representative
                        </Text>

                    </View>
                )}

            </View>

            {/* Registration Status */}
            <View className="mt-3 flex-row items-center border-t border-gray-100 pt-3">

                {isPending ? (
                    <>
                        <ClockIcon
                            size={17}
                            color="#D97706"
                        />

                        <Text className="ml-2 text-xs font-semibold text-yellow-700">
                            Awaiting Secretary Verification
                        </Text>
                    </>
                ) : isRejected ? (
                    <>
                        <ClockIcon
                            size={17}
                            color="#DC2626"
                        />

                        <Text className="ml-2 text-xs font-semibold text-red-600">
                            Registration Rejected
                        </Text>
                    </>
                ) : member.registration_status === "approved" ? (
                    <>
                        <ShieldCheckIcon
                            size={17}
                            color="#166534"
                        />

                        <Text className="ml-2 text-xs font-semibold text-green-700">
                            Verified
                        </Text>
                    </>
                ) : (
                    <>
                        <ShieldCheckIcon
                            size={17}
                            color="#6B7280"
                        />

                        <Text className="ml-2 text-xs font-semibold text-gray-500">
                            Existing Household Record
                        </Text>
                    </>
                )}

            </View>

        </Pressable>
    );
}

type HouseholdInformationProps = {
    household: ResidentHousehold;
};

function HouseholdInformation({
    household,
}: HouseholdInformationProps) {
    const displayValue = (value: string | number | null | undefined) =>
        value !== null && value !== undefined && value !== ""
            ? String(value)
            : "n.a.";

    const displayIncome = (value: number | null | undefined) =>
        value !== null && value !== undefined
            ? `₱${Number(value).toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}`
            : "n.a.";

    return (
        <View className="mt-6 mb-6 rounded-2xl border border-gray-200 bg-white p-4">

            <HouseholdInfoRow
                label="Household Number"
                value={displayValue(household.household_no)}
            />

            <HouseholdInfoRow
                label="Household Name"
                value={displayValue(household.household_name)}
            />

            <HouseholdInfoRow
                label="Household Type"
                value={displayValue(household.household_type_name)}
            />

            <HouseholdInfoRow
                label="Other Household Type"
                value={displayValue(household.household_type_other)}
            />

            <HouseholdInfoRow
                label="Tenure Status"
                value={displayValue(household.tenure_status_name)}
            />

            <HouseholdInfoRow
                label="Other Tenure Status"
                value={displayValue(household.tenure_status_other)}
            />

            <HouseholdInfoRow
                label="Household Unit"
                value={displayValue(household.household_unit_name)}
            />

            <HouseholdInfoRow
                label="Other Household Unit"
                value={displayValue(household.household_unit_other)}
            />

            <HouseholdInfoRow
                label="Household Address"
                value={displayValue(household.complete_address)}
            />

            <HouseholdInfoRow
                label="Household Sitio / Purok"
                value={displayValue(household.sitio_purok)}
            />

            <HouseholdInfoRow
                label="Number of Families"
                value={displayValue(household.no_of_family)}
            />

            <HouseholdInfoRow
                label="Number of Household Members"
                value={displayValue(household.no_of_hh_member)}
            />

            <HouseholdInfoRow
                label="Number of Migrants"
                value={displayValue(household.no_of_migrant)}
            />

            <HouseholdInfoRow
                label="Household Monthly Income"
                value={displayIncome(household.monthly_income)}
                last
            />

        </View>
    );
}

type HouseholdInfoRowProps = {
    label: string;
    value: string;
    last?: boolean;
};

function HouseholdInfoRow({
    label,
    value,
    last = false,
}: HouseholdInfoRowProps) {
    return (
        <View
            className={`py-3 ${
                !last ? "border-b border-gray-100" : ""
            }`}
        >
            <Text className="text-xs text-gray-500">
                {label}
            </Text>

            <Text className="mt-1 text-sm font-semibold text-gray-800">
                {value}
            </Text>
        </View>
    );
}

type AuthorizedRepresentativeSectionProps = {
    currentMember?: HouseholdMember;
    eligibleMembers: HouseholdMember[];
    onAssign: (member: HouseholdMember) => void;
    onRevoke: () => void;
};

function AuthorizedRepresentativeSection({
    currentMember,
    eligibleMembers,
    onAssign,
    onRevoke,
}: AuthorizedRepresentativeSectionProps) {
    const [showMembers, setShowMembers] = useState(false);

    return (
        <View className="mt-4 rounded-2xl border border-blue-100 bg-white p-4">

            <View className="flex-row items-center">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                    <CheckCircleIcon size={24} color="#1D4ED8" />
                </View>

                <View className="ml-3 flex-1">
                    <Text className="text-base font-bold text-gray-900">
                        Authorized Representative
                    </Text>

                    <Text className="mt-1 text-xs text-gray-500">
                        Manage who can encode additional household members.
                    </Text>
                </View>
            </View>

            {currentMember ? (
                <View className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">

                    <Text className="text-xs font-medium text-blue-700">
                        CURRENT REPRESENTATIVE
                    </Text>

                    <Text className="mt-1 text-base font-bold text-gray-900">
                        {currentMember.full_name}
                    </Text>

                    <Text className="mt-1 text-xs text-gray-600">
                        {currentMember.relationship_to_hh_head_name}
                    </Text>

                    <View className="mt-3 flex-row">

                        <Pressable
                            onPress={() => setShowMembers(!showMembers)}
                            className="mr-2 flex-1 items-center rounded-lg bg-blue-700 py-2.5 active:bg-blue-800"
                        >
                            <Text className="text-xs font-bold text-white">
                                Change
                            </Text>
                        </Pressable>

                        <Pressable
                            onPress={onRevoke}
                            className="flex-1 items-center rounded-lg border border-red-200 bg-white py-2.5 active:bg-red-50"
                        >
                            <Text className="text-xs font-bold text-red-600">
                                Revoke
                            </Text>
                        </Pressable>

                    </View>
                </View>
            ) : (
                <View className="mt-4 rounded-xl border border-yellow-100 bg-yellow-50 p-3">

                    <Text className="text-sm font-semibold text-yellow-800">
                        No representative assigned
                    </Text>

                    <Text className="mt-1 text-xs leading-5 text-yellow-700">
                        Assign a verified household member with a BOAConnect account to encode additional household members.
                    </Text>

                    <Pressable
                        onPress={() => setShowMembers(!showMembers)}
                        className="mt-3 items-center rounded-lg bg-green-800 py-3 active:bg-green-900"
                    >
                        <Text className="text-sm font-bold text-white">
                            Assign Representative
                        </Text>
                    </Pressable>

                </View>
            )}

            {showMembers && (
                <View className="mt-4">

                    <Text className="mb-2 text-sm font-bold text-gray-900">
                        Select Household Member
                    </Text>

                    {eligibleMembers.length === 0 ? (
                        <Text className="rounded-lg bg-gray-50 p-4 text-center text-xs text-gray-500">
                            No eligible household members are currently available.
                        </Text>
                    ) : (
                        eligibleMembers.map(member => (
                            <Pressable
                                key={member.id}
                                onPress={() => {
                                    setShowMembers(false);
                                    onAssign(member);
                                }}
                                className="mb-2 flex-row items-center rounded-xl border border-gray-200 p-3 active:bg-green-50"
                            >
                                <View className="h-10 w-10 items-center justify-center rounded-full bg-green-50">
                                    <UserCircleIcon size={28} color="#166534" />
                                </View>

                                <View className="ml-3 flex-1">
                                    <Text className="text-sm font-bold text-gray-900">
                                        {member.full_name}
                                    </Text>

                                    <Text className="mt-1 text-xs text-gray-500">
                                        {member.relationship_to_hh_head_name}
                                    </Text>
                                </View>

                                <CheckCircleIcon
                                    size={20}
                                    color="#166534"
                                />
                            </Pressable>
                        ))
                    )}

                </View>
            )}

        </View>
    );
}