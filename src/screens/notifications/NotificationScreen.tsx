import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    RefreshControl,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import {
    BellIcon,
    DocumentTextIcon,
    CurrencyDollarIcon,
    XCircleIcon,
    TrashIcon,
    CheckIcon,
} from "react-native-heroicons/outline";

import {
    notificationService,
    type AppNotification,
    type NotificationPagination,
} from "../../services/notification.service";

import { COLORS } from "@/constants/colors";
import { LoadingView } from "@/components/common/LoadingView";

interface NotificationScreenProps {
    navigation: any;
    onUnreadCountChange: () => Promise<void>;
}

export function NotificationScreen({
    navigation,
    onUnreadCountChange,
}: NotificationScreenProps) {
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [meta, setMeta] = useState<NotificationPagination | null>(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [markingAll, setMarkingAll] = useState(false);

    const [error, setError] = useState("");

    const loadNotifications = useCallback(
        async (page = 1, append = false) => {
            try {
                if (append) {
                    setLoadingMore(true);
                } else {
                    setLoading(true);
                }

                setError("");

                const response = await notificationService.index(page, 15);

                if (append) {
                    setNotifications(previous => [
                        ...previous,
                        ...response.data,
                    ]);
                } else {
                    setNotifications(response.data);
                }

                setMeta(response.meta);
            } catch (error) {
                console.error("Failed to load notifications:", error);

                setError(
                    "Unable to load notifications. Please try again."
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
                setLoadingMore(false);
            }
        },
        []
    );

    // Reload notifications whenever the screen receives focus.
    useFocusEffect(
        useCallback(() => {
            loadNotifications(1);
        }, [loadNotifications])
    );

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);

        await Promise.all([
            loadNotifications(1),
            onUnreadCountChange(),
        ]);
    }, [loadNotifications, onUnreadCountChange]);

    const handleMarkAsRead = async (
        notification: AppNotification
    ) => {
        if (notification.is_read) {
            return true;
        }

        try {
            await notificationService.markAsRead(notification.id);

            setNotifications(previous =>
                previous.map(item =>
                    item.id === notification.id
                        ? {
                              ...item,
                              is_read: true,
                              read_at: new Date().toISOString(),
                          }
                        : item
                )
            );

            await onUnreadCountChange();

            return true;
        } catch (error) {
            console.error("Failed to mark notification as read:", error);

            Alert.alert(
                "Error",
                "Unable to mark notification as read."
            );

            return false;
        }
    };
    
    const handleNotificationPress = async (
        notification: AppNotification
    ) => {
        const success = await handleMarkAsRead(notification);

        if (!success) return;

        const reference = notification.data?.reference;
        const actionUrl = notification.data?.action_url;

        // Document request notifications
        if (
            reference?.type === "document_request" &&
            reference.id
        ) {
            navigation.navigate("DocumentDetails", {
                requestId: Number(reference.id),
            });

            return;
        }

        // Complaint notifications
        if (
            reference?.type === "complaint" &&
            reference.id
        ) {
            navigation.navigate("ComplaintDetails", {
                complaintId: Number(reference.id),
            });

            return;
        }

        // Keep logging unsupported destinations for debugging.
        if (actionUrl) {
            console.log("Notification action URL:", actionUrl);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            setMarkingAll(true);

            await notificationService.markAllAsRead();

            setNotifications(previous =>
                previous.map(item => ({
                    ...item,
                    is_read: true,
                    read_at: item.read_at ?? new Date().toISOString(),
                }))
            );

            await onUnreadCountChange();
        } catch (error) {
            console.error(
                "Failed to mark all notifications as read:",
                error
            );

            Alert.alert(
                "Error",
                "Unable to mark all notifications as read."
            );
        } finally {
            setMarkingAll(false);
        }
    };

    const handleDelete = (notification: AppNotification) => {
        Alert.alert(
            "Delete Notification",
            "Are you sure you want to delete this notification?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await notificationService.destroy(
                                notification.id
                            );

                            setNotifications(previous =>
                                previous.filter(
                                    item => item.id !== notification.id
                                )
                            );

                            setMeta(previous =>
                                previous
                                    ? {
                                          ...previous,
                                          total: Math.max(
                                              0,
                                              previous.total - 1
                                          ),
                                      }
                                    : previous
                            );

                            await onUnreadCountChange();
                        } catch (error) {
                            console.error(
                                "Failed to delete notification:",
                                error
                            );

                            Alert.alert(
                                "Error",
                                "Unable to delete notification."
                            );
                        }
                    },
                },
            ]
        );
    };

    const handleLoadMore = () => {
        if (
            meta &&
            meta.current_page < meta.last_page &&
            !loadingMore
        ) {
            loadNotifications(meta.current_page + 1, true);
        }
    };

    if (loading && notifications.length === 0) {
        return <LoadingView message="Loading notifications..." />;
    }

    return (
        <SafeAreaView className="flex-1 bg-gray-100">
            {/* Header */}
            <View className="flex-row items-center justify-between px-5 py-5">
                <View>
                    <Text className="text-2xl font-bold text-gray-900">
                        Notifications
                    </Text>

                    <Text className="mt-1 text-sm text-gray-500">
                        Stay updated with your latest activities
                    </Text>
                </View>

                <Pressable
                    onPress={handleMarkAllAsRead}
                    disabled={
                        markingAll ||
                        !notifications.some(item => !item.is_read)
                    }
                    className="flex-row items-center gap-1"
                >
                    {markingAll ? (
                        <ActivityIndicator
                            size="small"
                            color={COLORS.FOREST_GREEN}
                        />
                    ) : (
                        <>
                            <CheckIcon
                                size={17}
                                color={COLORS.FOREST_GREEN}
                            />

                            <Text
                                className="text-xs font-semibold"
                                style={{
                                    color: COLORS.FOREST_GREEN,
                                }}
                            >
                                Mark all read
                            </Text>
                        </>
                    )}
                </Pressable>
            </View>

            {error && notifications.length === 0 ? (
                <View className="flex-1 items-center justify-center px-6">
                    <Text className="text-center text-sm text-red-600">
                        {error}
                    </Text>

                    <Pressable
                        onPress={() => loadNotifications(1)}
                        className="mt-4 rounded-full bg-green-700 px-5 py-2"
                    >
                        <Text className="font-semibold text-white">
                            Try Again
                        </Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={item => item.id}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            colors={[COLORS.FOREST_GREEN]}
                        />
                    }
                    contentContainerClassName="px-5 pb-6"
                    ListEmptyComponent={
                        <View className="items-center py-20">
                            <BellIcon size={42} color="#9CA3AF" />

                            <Text className="mt-4 text-base font-semibold text-gray-700">
                                No notifications yet
                            </Text>

                            <Text className="mt-2 text-center text-sm text-gray-500">
                                We'll notify you when there are updates to your account and requests.
                            </Text>
                        </View>
                    }
                    renderItem={({ item }) => {
                        const Icon = getNotificationIcon(item);

                        return (
                            <Pressable
                                onPress={() =>
                                    handleNotificationPress(item)
                                }
                                className={`
                                    mb-3 rounded-2xl border p-4 shadow-sm
                                    ${
                                        item.is_read
                                            ? "border-gray-100 bg-white"
                                            : "border-green-100 bg-green-50"
                                    }
                                `}
                            >
                                <View className="flex-row items-start">
                                    <View
                                        className={`
                                            mr-3 rounded-full p-2
                                            ${
                                                item.is_read
                                                    ? "bg-gray-100"
                                                    : "bg-green-100"
                                            }
                                        `}
                                    >
                                        <Icon
                                            size={22}
                                            color={
                                                item.is_read
                                                    ? "#6B7280"
                                                    : COLORS.FOREST_GREEN
                                            }
                                        />
                                    </View>

                                    <View className="flex-1">
                                        <View className="flex-row items-start justify-between">
                                            <Text
                                                className={`
                                                    flex-1 text-sm
                                                    ${
                                                        item.is_read
                                                            ? "font-semibold text-gray-700"
                                                            : "font-bold text-gray-900"
                                                    }
                                                `}
                                            >
                                                {item.data?.title ?? "Notification"}
                                            </Text>

                                            {!item.is_read && (
                                                <View className="ml-2 mt-1 h-2 w-2 rounded-full bg-green-600" />
                                            )}
                                        </View>

                                        <Text className="mt-1 text-sm leading-5 text-gray-600">
                                            {item.data?.message ?? ""}
                                        </Text>

                                        <Text className="mt-2 text-xs text-gray-400">
                                            {formatNotificationDate(
                                                item.created_at
                                            )}
                                        </Text>
                                    </View>

                                    <Pressable
                                        onPress={() => handleDelete(item)}
                                        hitSlop={10}
                                        className="ml-2 p-1"
                                    >
                                        <TrashIcon
                                            size={17}
                                            color="#9CA3AF"
                                        />
                                    </Pressable>
                                </View>
                            </Pressable>
                        );
                    }}
                    ListFooterComponent={
                        meta &&
                        meta.current_page < meta.last_page ? (
                            <Pressable
                                onPress={handleLoadMore}
                                disabled={loadingMore}
                                className="items-center py-4"
                            >
                                {loadingMore ? (
                                    <ActivityIndicator
                                        color={COLORS.FOREST_GREEN}
                                    />
                                ) : (
                                    <Text
                                        className="text-sm font-semibold"
                                        style={{
                                            color: COLORS.FOREST_GREEN,
                                        }}
                                    >
                                        Load More
                                    </Text>
                                )}
                            </Pressable>
                        ) : null
                    }
                />
            )}
        </SafeAreaView>
    );
}

function getNotificationIcon(notification: AppNotification) {
    switch (notification.data?.event) {
        case "payment_received":
            return CurrencyDollarIcon;

        case "approved_awaiting_payment":
        case "approved_awaiting_signature":
        case "ready_for_release":
        case "released":
            return DocumentTextIcon;

        case "rejected":
            return XCircleIcon;

        default:
            return BellIcon;
    }
}

function formatNotificationDate(date: string) {
    if (!date) return "";

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) return "";

    return value.toLocaleString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}
