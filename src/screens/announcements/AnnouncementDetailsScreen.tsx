import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    Pressable,
    ScrollView,
    StatusBar,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { AppConfig } from "@/config/app";
import {
    ArrowDownTrayIcon,
    CalendarDaysIcon,
    DocumentTextIcon,
    PhotoIcon,
} from "react-native-heroicons/outline";

import type { AppStackParamList } from "@/navigation/AppNavigator";
import { useAuth } from "@/hooks/useAuth";
import { announcementService } from "@/services/announcement.service";

import type { Announcement } from "@/services/announcement.service";

type DetailsRoute = RouteProp<
    AppStackParamList,
    "AnnouncementDetails"
>;

export function AnnouncementDetailsScreen() {
    const navigation = useNavigation();
    const route = useRoute<DetailsRoute>();
    const { token } = useAuth();

    const { announcementId } = route.params;

    const [announcement, setAnnouncement] =
        useState<Announcement | null>(null);

    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    const [imageUri, setImageUri] = useState<string | null>(null);
    const [loadingImage, setLoadingImage] = useState(false);
    const [imageViewerVisible, setImageViewerVisible] = useState(false);

    useEffect(() => {
        loadAnnouncement();
    }, [announcementId]);

    async function loadAnnouncement() {
        try {
            setLoading(true);

            const response =
                await announcementService.show(announcementId);

            setAnnouncement(response.data);
        } catch (error) {
            console.error("Failed to load announcement:", error);

            Alert.alert(
                "Unable to Load",
                "We couldn't retrieve this announcement."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!announcement?.has_image || !token) {
            setImageUri(null);
            return;
        }

        const currentAnnouncement = announcement;

        let cancelled = false;

        async function loadImage() {
            try {
                setLoadingImage(true);

                const cacheDirectory = FileSystem.cacheDirectory;

                if (!cacheDirectory) {
                    throw new Error("Cache directory is unavailable.");
                }

                const destination =
                    `${cacheDirectory}announcement-${currentAnnouncement.id}.jpg`;

                const result = await FileSystem.downloadAsync(
                    `${AppConfig.apiUrl}/resident/announcements/${currentAnnouncement.id}/image`,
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
                    "Failed to load announcement image:",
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
    }, [announcement?.id, announcement?.has_image, token]);

    async function downloadAttachment() {
        if (!announcement) return;

        try {
            setDownloading(true);

            const response =
                await announcementService.viewAttachment(
                    announcement.id
                );

            const filename =
                announcement.attachment_filename ||
                `announcement-${announcement.id}.pdf`;

            const { File, Paths } =
                await import("expo-file-system");

            const file = new File(Paths.cache, filename);

            file.write(new Uint8Array(response.data));

            const isAvailable = await Sharing.isAvailableAsync();

            if (!isAvailable) {
                Alert.alert(
                    "PDF Downloaded",
                    `The PDF was saved to the app cache as ${filename}, but sharing is unavailable on this device.`
                );

                return;
            }

            await Sharing.shareAsync(file.uri, {
                mimeType: "application/pdf",
                dialogTitle: "Open or Share PDF",
                UTI: "com.adobe.pdf",
            });
        } catch (error) {
            console.error(
                "Failed to download announcement attachment:",
                error
            );

            Alert.alert(
                "Download Failed",
                "Unable to download or open the announcement attachment."
            );
        } finally {
            setDownloading(false);
        }
    }

    if (loading) {
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-gray-100">
                <ActivityIndicator
                    size="large"
                    color="#166534"
                />
                <Text className="mt-3 text-gray-500">
                    Loading announcement...
                </Text>
            </SafeAreaView>
        );
    }

    if (!announcement) {
        return (
            <SafeAreaView className="flex-1 items-center justify-center bg-gray-100 px-6">
                <Text className="text-center text-gray-500">
                    Announcement not found.
                </Text>

                <Pressable
                    onPress={() => navigation.goBack()}
                    className="mt-4 rounded-xl bg-green-800 px-5 py-3"
                >
                    <Text className="font-semibold text-white">
                        Go Back
                    </Text>
                </Pressable>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView
            edges={["left", "right", "bottom"]}
            className="flex-1 bg-gray-100"
        >
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ 
                    paddingHorizontal: 20,
                    paddingTop: 28,
                    paddingBottom: 20,
                 }}
            >
                <View className="bg-white">
                    {announcement.has_image && (
                        imageUri ? (
                            <Pressable
                                onPress={() => setImageViewerVisible(true)}
                            >
                                <Image
                                    source={{ uri: imageUri }}
                                    className="h-64 w-full"
                                    resizeMode="cover"
                                />
                            </Pressable>
                        ) : loadingImage ? (
                            <View className="h-64 items-center justify-center bg-gray-100">
                                <ActivityIndicator color="#166534" />
                                <Text className="mt-2 text-xs text-gray-500">
                                    Loading image...
                                </Text>
                            </View>
                        ) : null
                    )}

                    <View className="p-5">
                        <View className="flex-row items-center">
                            <View className="h-10 w-10 items-center justify-center rounded-full bg-green-100">
                                <PhotoIcon
                                    size={22}
                                    color="#166534"
                                />
                            </View>

                            <View className="ml-3 flex-1">
                                <Text className="font-semibold text-gray-900">
                                    {announcement.barangay?.barangay ??
                                        "Barangay Announcement"}
                                </Text>

                                <Text className="mt-1 text-xs text-gray-500">
                                    {announcement.published_at_label}
                                </Text>
                            </View>
                        </View>

                        <Text className="mt-5 text-2xl font-bold leading-8 text-gray-900">
                            {announcement.title}
                        </Text>

                        <Text className="mt-4 text-base leading-7 text-gray-700">
                            {announcement.content}
                        </Text>

                        {announcement.has_attachment && (
                            <Pressable
                                onPress={downloadAttachment}
                                disabled={downloading}
                                className="mt-6 flex-row items-center rounded-xl border border-gray-200 bg-gray-50 p-4"
                            >
                                <View className="h-11 w-11 items-center justify-center rounded-xl bg-red-100">
                                    <DocumentTextIcon
                                        size={24}
                                        color="#DC2626"
                                    />
                                </View>

                                <View className="ml-3 flex-1">
                                    <Text className="font-semibold text-gray-900">
                                        PDF Attachment
                                    </Text>

                                    <Text
                                        numberOfLines={1}
                                        className="mt-1 text-xs text-gray-500"
                                    >
                                        {announcement.attachment_filename}
                                    </Text>
                                </View>

                                {downloading ? (
                                    <ActivityIndicator color="#166534" />
                                ) : (
                                    <ArrowDownTrayIcon
                                        size={22}
                                        color="#166534"
                                    />
                                )}
                            </Pressable>
                        )}

                        <View className="mt-6 border-t border-gray-100 pt-4">
                            <View className="flex-row items-center">
                                <CalendarDaysIcon
                                    size={16}
                                    color="#9CA3AF"
                                />

                                <Text className="ml-2 text-xs text-gray-400">
                                    Published {announcement.published_at_label}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>
            </ScrollView>

            <Modal
                visible={imageViewerVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setImageViewerVisible(false)}
            >
                <StatusBar
                    backgroundColor="#000000"
                    barStyle="light-content"
                />

                <View className="flex-1 items-center justify-center bg-black">

                    <Pressable
                        onPress={() => setImageViewerVisible(false)}
                        className="absolute right-5 top-12 z-10 h-11 w-11 items-center justify-center rounded-full bg-white/20"
                    >
                        <Text className="text-2xl font-bold text-white">
                            ×
                        </Text>
                    </Pressable>

                    {imageUri && (
                        <Image
                            source={{ uri: imageUri }}
                            className="h-full w-full"
                            resizeMode="contain"
                        />
                    )}

                </View>
            </Modal>
        </SafeAreaView>
    );
}
