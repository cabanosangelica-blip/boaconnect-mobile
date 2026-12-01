import React, { useCallback, useEffect, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    Image,
    RefreshControl,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import * as FileSystem from "expo-file-system/legacy";

import {
    UserCircleIcon,
    DocumentTextIcon,
    ChatBubbleLeftRightIcon,
    BellIcon,
    BuildingOffice2Icon,
    Cog6ToothIcon,
    ArrowRightOnRectangleIcon,
    ExclamationCircleIcon,
    ClockIcon,
    MegaphoneIcon,
    PaperClipIcon,
    ChevronRightIcon,
} from "react-native-heroicons/outline";

import {
    useFocusEffect,
    useNavigation,
} from "@react-navigation/native";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { AppStackParamList } from "@/navigation/AppNavigator";
import { AppConfig } from "@/config/app";

import { useAuth } from "@/hooks/useAuth";
import { announcementService } from "@/services/announcement.service";

import type {
    Announcement,
} from "@/services/announcement.service";

export function DashboardScreen() {
    const navigation =
        useNavigation<
            NativeStackNavigationProp<AppStackParamList>
        >();

    const parentNavigation =
    navigation.getParent<NativeStackNavigationProp<AppStackParamList>>();

    const { resident, logout, token } = useAuth();

    const [announcements, setAnnouncements] =
        useState<Announcement[]>([]);

    const [loadingAnnouncements, setLoadingAnnouncements] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [profilePhotoUri, setProfilePhotoUri] =
        useState<string | null>(null);

    const isResidentVerified =
        Boolean(resident?.household_id);

    const registrationStatus =
        resident?.household_registration?.status;

    const isRegistrationRejected =
        !isResidentVerified &&
        registrationStatus === "rejected";

    const isRegistrationPending =
        !isResidentVerified &&
        registrationStatus === "pending";

    const loadAnnouncements = useCallback(
        async (isRefresh = false) => {
            try {
                if (isRefresh) {
                    setRefreshing(true);
                } else if (announcements.length === 0) {
                    setLoadingAnnouncements(true);
                }

                const response =
                    await announcementService.index(1, 10);

                setAnnouncements(response.data);
            } catch (error) {
                console.error(
                    "Failed to load announcements:",
                    error
                );
            } finally {
                setLoadingAnnouncements(false);
                setRefreshing(false);
            }
        },
        [announcements.length]
    );

    useFocusEffect(
        useCallback(() => {
            loadAnnouncements();
        }, [loadAnnouncements])
    );

    const handleRefresh = () => {
        loadAnnouncements(true);
    };

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Logout",
                    style: "destructive",
                    onPress: logout,
                },
            ]
        );
    };

    const photoUrl =
    `${AppConfig.apiUrl.replace(/\/$/, "")}` +
    `/auth/resident/profile/photo?v=${resident?.updated_at ?? Date.now()}`;

    useEffect(() => {
        let cancelled = false;

        const loadProfilePhoto = async () => {
            if (!resident?.has_profile_photo || !token) {
                setProfilePhotoUri(null);
                return;
            }

            try {
                const destination =
                    `${FileSystem.cacheDirectory}resident-profile-${Date.now()}.jpg`;

                const result = await FileSystem.downloadAsync(
                    photoUrl,
                    destination,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            Accept: "image/jpeg",
                        },
                    }
                );

                if (result.status !== 200) {
                    throw new Error(
                        `Photo download failed: HTTP ${result.status}`
                    );
                }

                if (!cancelled) {
                    setProfilePhotoUri(result.uri);
                }
            } catch (error) {
                console.error(
                    "Failed to download profile photo:",
                    error
                );

                if (!cancelled) {
                    setProfilePhotoUri(null);
                }
            }
        };

        loadProfilePhoto();

        return () => {
            cancelled = true;
        };
    }, [photoUrl, resident?.has_profile_photo, token]);
    
    // console.log(token);

    return (
        <SafeAreaView className="flex-1 bg-gray-100">
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={["#166534"]}
                    />
                }
                contentContainerStyle={{
                    paddingBottom: 32,
                }}
            >
                
            {/* Modern Welcome Header */}
            <View className="overflow-hidden rounded-b-[32px] bg-green-900 px-6 pb-8 pt-6">

                {/* Decorative Background */}
                <View className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-green-800 opacity-60" />
                <View className="absolute -right-2 top-24 h-24 w-24 rounded-full bg-green-700 opacity-30" />

                {/* Brand and Logout */}
                <View className="flex-row items-center justify-between">

                    <View>
                        <Text className="text-xl font-extrabold tracking-wide text-white">
                            BOAConnect
                        </Text>

                        <Text className="mt-1 text-xs text-green-200">
                            Barangay Services at Your Fingertips
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={handleLogout}
                        activeOpacity={0.8}
                        className="h-11 w-11 items-center justify-center rounded-full border border-green-600 bg-green-800"
                    >
                        <ArrowRightOnRectangleIcon
                            color="white"
                            size={22}
                        />
                    </TouchableOpacity>

                </View>

                {/* Resident Welcome Card */}
                <View className="mt-8 flex-row items-center">

                    <View className="h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-full border-2 border-green-300 bg-green-700">
                        {profilePhotoUri ? (
                            <Image
                                source={{ uri: profilePhotoUri }}
                                className="h-full w-full"
                                resizeMode="cover"
                            />
                        ) : (
                            <UserCircleIcon size={48} color="#FFFFFF" />
                        )}
                    </View>

                    {/* Resident Details */}
                    <View className="ml-4 flex-1">

                        <Text className="text-sm font-medium text-green-200">
                            Welcome back,
                        </Text>

                        <Text
                            numberOfLines={2}
                            className="mt-1 text-xl font-bold text-white"
                        >
                            {resident?.full_name ?? "Resident"}
                        </Text>

                        <View className="mt-2 flex-row items-center">
                            <BuildingOffice2Icon
                                size={14}
                                color="#BBF7D0"
                            />

                            <Text className="ml-1.5 text-xs text-green-100">
                                {resident?.barangay_name ?? "Barangay Resident"}
                            </Text>
                        </View>

                    </View>

                </View>

                {/* Account Status */}
                <View className="mt-6 flex-row items-center justify-between rounded-2xl border border-green-700 bg-green-800/80 px-4 py-3">

                    <View className="flex-row items-center">

                        <View
                            className={`h-2.5 w-2.5 rounded-full ${
                                isResidentVerified
                                    ? "bg-green-300"
                                    : "bg-amber-400"
                            }`}
                        />

                        <Text className="ml-2 text-xs font-semibold text-white">
                            {isResidentVerified
                                ? "Verified Resident"
                                : "Verification Pending"}
                        </Text>

                    </View>

                    <Text className="text-xs text-green-200">
                        Resident Account
                    </Text>

                </View>

            </View>

                <View className="px-5 pt-6">

                    {/* Registration Status */}
                    {isRegistrationPending && (
                        <View className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                            <View className="flex-row items-center">
                                <ClockIcon
                                    color="#D97706"
                                    size={23}
                                />

                                <Text className="ml-2 text-base font-bold text-amber-800">
                                    Registration Pending
                                </Text>
                            </View>

                            <Text className="mt-3 text-sm leading-6 text-amber-800">
                                Your resident registration is awaiting
                                verification by the Barangay Secretary.
                                You will be able to access resident services
                                once your registration has been approved
                                and a household has been assigned.
                            </Text>
                        </View>
                    )}

                    {isRegistrationRejected && (
                        <View className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
                            <View className="flex-row items-center">
                                <ExclamationCircleIcon
                                    color="#DC2626"
                                    size={23}
                                />

                                <Text className="ml-2 text-base font-bold text-red-800">
                                    Registration Rejected
                                </Text>
                            </View>

                            <Text className="mt-3 text-sm leading-6 text-red-800">
                                Your registration was not approved.
                                Please review the reason below and
                                correct your information before
                                resubmitting.
                            </Text>

                            {resident?.household_registration?.rejection_reason && (
                                <View className="mt-3 rounded-xl bg-white p-3">
                                    <Text className="text-xs font-bold uppercase text-gray-500">
                                        Reason for Rejection
                                    </Text>

                                    <Text className="mt-1 text-sm leading-5 text-gray-800">
                                        {resident.household_registration.rejection_reason}
                                    </Text>
                                </View>
                            )}

                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() =>
                                    navigation.navigate(
                                        "ResidentRegistrationResubmission"
                                    )
                                }
                                className="mt-4 items-center rounded-xl bg-red-700 px-4 py-3"
                            >
                                <Text className="font-semibold text-white">
                                    Correct Information and Resubmit
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* Quick Actions */}
                    <View className="mb-5">
                        <View className="mb-4 flex-row items-center justify-between">
                            <View>
                                <Text className="text-lg font-bold text-gray-900">
                                    Quick Actions
                                </Text>

                                <Text className="mt-1 text-xs text-gray-500">
                                    Access your barangay services
                                </Text>
                            </View>
                        </View>

                        <View className="flex-row flex-wrap justify-between">
                            <QuickAction
                                icon={UserCircleIcon}
                                title="My Profile"
                                description="Personal information"
                                onPress={() =>
                                    navigation.navigate("MainTabs", {
                                        screen: "ProfileTab",
                                    })
                                }
                            />

                            <QuickAction
                                icon={DocumentTextIcon}
                                title="Documents"
                                description="Request certificates"
                                disabled={!isResidentVerified}
                                onPress={() =>
                                    navigation.navigate("MainTabs", {
                                        screen: "RequestsTab",
                                    })
                                }
                            />

                            <QuickAction
                                icon={ChatBubbleLeftRightIcon}
                                title="Complaints"
                                description="Submit and monitor"
                                disabled={!isResidentVerified}
                                onPress={() =>
                                    parentNavigation?.navigate("MainTabs", {
                                        screen: "ComplaintTab",
                                    })
                                }
                            />

                            <QuickAction
                                icon={BellIcon}
                                title="Notifications"
                                description="View notifications"
                                onPress={() =>
                                    navigation.navigate("MainTabs", {
                                        screen: "NotificationsTab",
                                    })
                                }
                            />

                            <QuickAction
                                icon={BuildingOffice2Icon}
                                title="Barangay Officials"
                                description="Meet your barangay officials"
                                onPress={() =>
                                    navigation.navigate("BarangayOfficials")
                                }
                            />

                            <QuickAction
                                icon={Cog6ToothIcon}
                                title="Settings"
                                description="Manage your account"
                                onPress={() =>
                                    navigation.navigate("Settings")
                                }
                            />
                        </View>
                    </View>

                    {/* Barangay Updates */}
                    <View className="mt-3">
                        <View className="mb-4 flex-row items-center justify-between">
                            <View>
                                <Text className="text-lg font-bold text-gray-900">
                                    Announcements
                                </Text>

                                <Text className="mt-1 text-xs text-gray-500">
                                    Latest news and announcements
                                </Text>
                            </View>

                            <TouchableOpacity
                                activeOpacity={0.7}
                                onPress={() =>
                                    parentNavigation?.navigate("AnnouncementList")
                                }
                                className="flex-row items-center"
                            >
                                <Text className="mr-1 text-sm font-semibold text-green-700">
                                    View All
                                </Text>

                                <ChevronRightIcon
                                    size={17}
                                    color="#15803D"
                                />
                            </TouchableOpacity>
                        </View>

                        {loadingAnnouncements ? (
                            <View className="items-center rounded-2xl bg-white py-10">
                                <ActivityIndicator
                                    size="large"
                                    color="#166534"
                                />

                                <Text className="mt-3 text-sm text-gray-500">
                                    Loading announcements...
                                </Text>
                            </View>
                        ) : announcements.length === 0 ? (
                            <View className="items-center rounded-2xl border border-gray-200 bg-white px-5 py-10">
                                <View className="h-14 w-14 items-center justify-center rounded-full bg-green-50">
                                    <MegaphoneIcon
                                        size={28}
                                        color="#166534"
                                    />
                                </View>

                                <Text className="mt-4 text-base font-bold text-gray-800">
                                    No announcements yet
                                </Text>

                                <Text className="mt-2 text-center text-sm leading-5 text-gray-500">
                                    Barangay announcements and updates
                                    will appear here.
                                </Text>
                            </View>
                        ) : (
                            announcements.map((announcement) => (
                                <AnnouncementCard
                                    key={announcement.id}
                                    announcement={announcement}
                                    token={token}
                                    onPress={() =>
                                        parentNavigation?.navigate(
                                            "AnnouncementDetails",
                                            {
                                                announcementId: announcement.id,
                                            }
                                        )
                                    }
                                />
                            ))
                        )}
                    </View>

                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

type QuickActionProps = {
    icon: React.ComponentType<any>;
    title: string;
    description: string;
    onPress: () => void;
    disabled?: boolean;
};

function QuickAction({
    icon: Icon,
    title,
    description,
    onPress,
    disabled = false,
}: QuickActionProps) {
    return (
        <TouchableOpacity
            activeOpacity={disabled ? 1 : 0.75}
            disabled={disabled}
            onPress={onPress}
            className={`
                mb-3
                w-[48%]
                rounded-2xl
                border
                p-4
                ${
                    disabled
                        ? "border-gray-200 bg-gray-100"
                        : "border-gray-200 bg-white"
                }
            `}
        >
            <View
                className={`
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-xl
                    ${
                        disabled
                            ? "bg-gray-200"
                            : "bg-green-50"
                    }
                `}
            >
                <Icon
                    size={23}
                    color={disabled ? "#9CA3AF" : "#166534"}
                />
            </View>

            <Text
                className={`
                    mt-3
                    text-sm
                    font-bold
                    ${
                        disabled
                            ? "text-gray-400"
                            : "text-gray-900"
                    }
                `}
            >
                {title}
            </Text>

            <Text
                className={`
                    mt-1
                    text-xs
                    ${
                        disabled
                            ? "text-gray-400"
                            : "text-gray-500"
                    }
                `}
            >
                {disabled
                    ? "Available after verification"
                    : description}
            </Text>
        </TouchableOpacity>
    );
}

type AnnouncementCardProps = {
    announcement: Announcement;
    token: string | null;
    onPress: () => void;
};


function AnnouncementCard({
    announcement,
    token,
    onPress,
}: AnnouncementCardProps) {
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [loadingImage, setLoadingImage] = useState(false);

    useEffect(() => {
        if (!announcement.has_image || !token) {
            setImageUri(null);
            return;
        }

        let cancelled = false;

        async function loadImage() {
            try {
                setLoadingImage(true);

                const cacheDirectory = FileSystem.cacheDirectory;

                if (!cacheDirectory) {
                    throw new Error("Cache directory is unavailable.");
                }

                const extension =
                    announcement.image_filename
                        ?.split(".")
                        .pop()
                        ?.toLowerCase() || "jpg";

                const destination =
                    `${cacheDirectory}announcement-${announcement.id}.${extension}`;

                const result = await FileSystem.downloadAsync(
                    `${AppConfig.apiUrl}/resident/announcements/${announcement.id}/image`,
                    destination,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            Accept: "image/jpeg",
                        },
                    }
                );

                if (result.status !== 200) {
                    throw new Error(
                        `Image download failed: HTTP ${result.status}`
                    );
                }

                if (!cancelled) {
                    setImageUri(result.uri);
                }
            } catch (error) {
                console.error(
                    `Failed to load announcement image (${announcement.id}):`,
                    error
                );

                if (!cancelled) {
                    setImageUri(null);
                }
            } finally {
                if (!cancelled) {
                    setLoadingImage(false);
                }
            }
        }

        void loadImage();

        return () => {
            cancelled = true;
        };
    }, [
        announcement.id,
        announcement.has_image,
        announcement.image_filename,
        token,
    ]);

    return (
        <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPress}
            className="mb-4 overflow-hidden rounded-2xl border border-gray-200 bg-white"
        >
            {/* Announcement Header */}
            <View className="flex-row items-center px-4 py-4">
                <View className="h-10 w-10 items-center justify-center rounded-full bg-green-100">
                    <MegaphoneIcon
                        size={21}
                        color="#166534"
                    />
                </View>

                <View className="ml-3 flex-1">
                    <Text className="text-sm font-bold text-gray-900">
                        {announcement.barangay?.barangay ??
                            "Barangay Announcement"}
                    </Text>

                    <Text className="mt-1 text-xs text-gray-500">
                        {announcement.published_at_label}
                    </Text>
                </View>

                <ChevronRightIcon
                    size={20}
                    color="#9CA3AF"
                />
            </View>

            {/* Announcement Content */}
            <View className="px-4 pb-3">
                <Text className="text-base font-bold text-gray-900">
                    {announcement.title}
                </Text>

                <Text
                    numberOfLines={4}
                    className="mt-2 text-sm leading-6 text-gray-600"
                >
                    {announcement.content}
                </Text>

                <Text className="mt-2 text-sm font-semibold text-green-700">
                    Read more
                </Text>
            </View>

            {/* Announcement Image */}
            {announcement.has_image && (
                imageUri ? (
                    <Image
                        source={{ uri: imageUri }}
                        className="h-56 w-full bg-gray-100"
                        resizeMode="cover"
                    />
                ) : loadingImage ? (
                    <View className="h-56 items-center justify-center bg-gray-100">
                        <ActivityIndicator color="#166534" />
                    </View>
                ) : null
            )}

            {/* PDF Attachment Indicator */}
            {announcement.has_attachment && (
                <View className="mx-4 my-3 flex-row items-center rounded-xl border border-gray-200 bg-gray-50 p-3">
                    <View className="h-9 w-9 items-center justify-center rounded-lg bg-red-100">
                        <DocumentTextIcon
                            size={21}
                            color="#DC2626"
                        />
                    </View>

                    <View className="ml-3 flex-1">
                        <Text className="text-xs font-semibold text-gray-800">
                            PDF Attachment
                        </Text>

                        <Text
                            numberOfLines={1}
                            className="mt-1 text-xs text-gray-500"
                        >
                            {announcement.attachment_filename}
                        </Text>
                    </View>

                    <PaperClipIcon
                        size={18}
                        color="#6B7280"
                    />
                </View>
            )}

            <View className="border-t border-gray-100 px-4 py-3">
                <Text className="text-xs font-medium text-gray-400">
                    Published {announcement.published_at_label}
                </Text>
            </View>
        </TouchableOpacity>
    );
}
