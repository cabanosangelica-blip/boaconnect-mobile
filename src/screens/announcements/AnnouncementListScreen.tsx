import React, {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import * as FileSystem from "expo-file-system/legacy";
import { AppConfig } from "@/config/app";

import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import {
    MegaphoneIcon,
    PaperClipIcon,
    DocumentTextIcon,
} from "react-native-heroicons/outline";

import type { AppStackParamList } from "@/navigation/AppNavigator";

import { useAuth } from "@/hooks/useAuth";
import { announcementService } from "@/services/announcement.service";

import type { Announcement } from "@/services/announcement.service";
import { LoadingView } from "@/components/common/LoadingView";

type AnnouncementNavigationProp =
    NativeStackNavigationProp<AppStackParamList>;

interface AnnouncementListItemProps {
    item: Announcement;
    token: string | null;
    onPress: () => void;
}

function AnnouncementListItem({
    item,
    token,
    onPress,
}: AnnouncementListItemProps) {
    const [imageUri, setImageUri] = useState<string | null>(null);
    const [loadingImage, setLoadingImage] = useState(false);

    useEffect(() => {
        if (!item.has_image || !token) {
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
                    item.image_filename?.split(".").pop()?.toLowerCase() ||
                    "jpg";

                const destination =
                    `${cacheDirectory}announcement-${item.id}.${extension}`;

                const result = await FileSystem.downloadAsync(
                    `${AppConfig.apiUrl}/resident/announcements/${item.id}/image`,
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
                    `Failed to load announcement image (${item.id}):`,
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
    }, [item.id, item.has_image, item.image_filename, token]);

    return (
        <TouchableOpacity
            activeOpacity={0.85}
            onPress={onPress}
            className="mb-4 overflow-hidden rounded-2xl border border-gray-200 bg-white"
        >
            <View className="flex-row items-center px-4 py-4">
                <View className="h-10 w-10 items-center justify-center rounded-full bg-green-100">
                    <MegaphoneIcon
                        size={21}
                        color="#166534"
                    />
                </View>

                <View className="ml-3 flex-1">
                    <Text className="text-sm font-bold text-gray-900">
                        {item.barangay?.barangay ??
                            "Barangay Announcement"}
                    </Text>

                    <Text className="mt-1 text-xs text-gray-500">
                        {item.published_at_label}
                    </Text>
                </View>
            </View>

            <View className="px-4 pb-4">
                <Text className="text-base font-bold text-gray-900">
                    {item.title}
                </Text>

                <Text
                    numberOfLines={4}
                    className="mt-2 text-sm leading-6 text-gray-600"
                >
                    {item.content}
                </Text>

                <Text className="mt-2 text-sm font-semibold text-green-700">
                    Read more
                </Text>
            </View>

            {item.has_image && (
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

            {item.has_attachment && (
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
                            {item.attachment_filename}
                        </Text>
                    </View>

                    <PaperClipIcon
                        size={18}
                        color="#6B7280"
                    />
                </View>
            )}
        </TouchableOpacity>
    );
}

export function AnnouncementListScreen() {
    const navigation =
        useNavigation<AnnouncementNavigationProp>();

    const { token } = useAuth();

    const [announcements, setAnnouncements] =
        useState<Announcement[]>([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const loadAnnouncements = useCallback(
        async (pageNumber = 1, refresh = false) => {
            try {
                if (refresh) {
                    setRefreshing(true);
                } else if (pageNumber === 1) {
                    setLoading(true);
                } else {
                    setLoadingMore(true);
                }

                const response =
                    await announcementService.index(pageNumber, 10);

                setAnnouncements((previous) =>
                    pageNumber === 1
                        ? response.data
                        : [...previous, ...response.data]
                );

                setPage(response.meta.current_page);
                setLastPage(response.meta.last_page);
            } catch (error) {
                console.error(
                    "Failed to load announcements:",
                    error
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
                setLoadingMore(false);
            }
        },
        []
    );

    useEffect(() => {
        void loadAnnouncements(1);
    }, [loadAnnouncements]);

    const handleRefresh = () => {
        void loadAnnouncements(1, true);
    };

    const handleLoadMore = () => {
        if (
            !loading &&
            !refreshing &&
            !loadingMore &&
            page < lastPage
        ) {
            void loadAnnouncements(page + 1);
        }
    };

    const renderAnnouncement = ({
        item,
    }: {
        item: Announcement;
    }) => (
        <AnnouncementListItem
            item={item}
            token={token}
            onPress={() =>
                navigation.navigate("AnnouncementDetails", {
                    announcementId: item.id,
                })
            }
        />
    );

    if (loading) {
        return <LoadingView message="Loading announcement list..." />;
    }

    return (
        <View className="flex-1 bg-gray-100">
            <FlatList
                data={announcements}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderAnnouncement}
                contentContainerStyle={{
                    padding: 20,
                    flexGrow: 1,
                }}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={["#166534"]}
                    />
                }
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.4}
                ListEmptyComponent={
                    !loading ? (
                        <View className="flex-1 items-center justify-center py-20">
                            <MegaphoneIcon
                                size={38}
                                color="#9CA3AF"
                            />

                            <Text className="mt-4 text-base font-bold text-gray-800">
                                No announcements available
                            </Text>

                            <Text className="mt-2 text-center text-sm text-gray-500">
                                Check back later for barangay updates.
                            </Text>
                        </View>
                    ) : null
                }
                ListFooterComponent={
                    loadingMore ? (
                        <View className="items-center py-5">
                            <ActivityIndicator color="#166534" />
                        </View>
                    ) : null
                }
            />
        </View>
    );
}
