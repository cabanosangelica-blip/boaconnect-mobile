import React, { useCallback, useEffect, useState } from "react";
import {
    TouchableOpacity,
    type TouchableOpacityProps,
} from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator, BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { NavigatorScreenParams, CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { ChevronDoubleLeftIcon, HomeIcon, DocumentTextIcon, BellIcon, UserIcon, PencilSquareIcon } from "react-native-heroicons/outline";

import { COLORS } from "@/constants/colors";

import { useAuth } from "@/hooks/useAuth";
import { notificationService } from "@/services/notification.service";

// Import your screens
import { DashboardScreen } from "@/screens/app/DashboardScreen";
import { ProfileScreen } from "@/screens/profile/ProfileScreen";
import { ResidentProfileScreen } from "@/screens/profile/ResidentProfileScreen";
import { ResidentRegistrationResubmissionScreen } from "@/screens/auth/ResidentRegistrationResubmissionScreen";
import { DocumentListScreen } from "@/screens/documents/DocumentListScreen";
import { DocumentRequestScreen } from "@/screens/documents/DocumentRequestScreen";
import { DocumentDetailsScreen } from "@/screens/documents/DocumentDetailsScreen";
import { ComplaintListScreen } from "@/screens/complaints/ComplaintListScreen";
import { ComplaintCreateScreen } from "@/screens/complaints/ComplaintCreateScreen";
import { ComplaintDetailsScreen } from "@/screens/complaints/ComplaintDetailsScreen";
import { ComplaintHistoryScreen } from "@/screens/complaints/ComplaintHistoryScreen";
import { NotificationScreen } from "@/screens/notifications/NotificationScreen";
import { SettingsScreen } from "@/screens/settings/SettingsScreen";
import { AttachmentViewerScreen } from "@/screens/AttachmentViewerScreen";
import { AnnouncementListScreen } from "@/screens/announcements/AnnouncementListScreen";
import { AnnouncementDetailsScreen } from "@/screens/announcements/AnnouncementDetailsScreen";
import { BarangayOfficialsScreen } from "@/screens/barangay-officials/BarangayOfficialsScreen";
import { HouseholdScreen } from "@/screens/household/HouseholdScreen";
import { AddHouseholdMemberScreen } from "@/screens/household/AddHouseholdMemberScreen";
import { HouseholdMemberDetailsScreen } from "@/screens/household/HouseholdMemberDetailsScreen";

// 1. Define types for the Tabs
export type TabParamList = {
    HomeTab: undefined;          // Displays DashboardScreen
    RequestsTab: undefined;      // Displays DocumentListScreen
    ComplaintTab: undefined;      // Displays ComplaintsListScreen
    NotificationsTab: undefined;  // Displays NotificationScreen
    ProfileTab: undefined;       // Displays ProfileScreen
};

// 2. Define types for the Main Stack (Detail screens stay here)
export type AppStackParamList = {
    MainTabs: NavigatorScreenParams<TabParamList>; // Holds the entire tab bar

    DocumentRequest: undefined;
    DocumentDetails: { requestId: number };

    AttachmentViewer:
    | {
        type: "document";
        documentRequestId: number;
        attachmentUuid: string;
        filename: string;
        mimeType: string;
    }
    | {
        type: "complaint";
        complaintId: number;
        attachmentUuid: string;
        filename: string;
        mimeType: string;
    };

    ComplaintCreate: undefined;
    ComplaintDetails: { complaintId: number };
    ComplaintHistory: undefined;

    ResidentRegistrationResubmission: undefined;
    ResidentProfile: undefined;

    Settings: undefined;

    AnnouncementList: undefined;
    AnnouncementDetails: { announcementId: number };

    BarangayOfficials: undefined;

    Household: undefined;
    AddHouseholdMember: { residentId?: number } | undefined;
    HouseholdMemberDetails: { residentId: number };
};

// 3. TypeScript Helper types for your Screen Components (Optional but recommended)
export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<AppStackParamList, T>;
export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
    BottomTabScreenProps<TabParamList, T>,
    NativeStackScreenProps<AppStackParamList>
>;

const Stack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// 4. Sub-Navigator: The Bottom Tab Bar Layout
function TabNavigator() {
    const { resident } = useAuth();
    
    const isResidentVerified = Boolean(resident?.household_id);
    
    const [unreadCount, setUnreadCount] = useState(0);

    const loadUnreadCount = useCallback(async () => {
        try {
            const count = await notificationService.unreadCount();
            setUnreadCount(count);
        } catch (error) {
            console.error(
                "Failed to load notification count:",
                error
            );
        }
    }, []);

    useEffect(() => {
        loadUnreadCount();
    }, [loadUnreadCount]);

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: isResidentVerified
                    ? COLORS.FOREST_GREEN
                    : "#9CA3AF",

                tabBarInactiveTintColor: isResidentVerified
                    ? COLORS.TEXT
                    : "#9CA3AF",
            }}
        >
            <Tab.Screen 
                name="HomeTab" 
                component={DashboardScreen} 
                options={{ 
                    title: "Home",
                    tabBarIcon: ({focused}) => (
                        <HomeIcon size={25} color={ focused ? COLORS.FOREST_GREEN : COLORS.TEXT}  />
                    )
                }}
            />
            <Tab.Screen
                name="RequestsTab"
                component={DocumentListScreen}
                options={{
                    title: "Requests",
                    headerShown: true,
                    headerTitle: "Document Requests",
                    headerTitleAlign: "left",

                    tabBarButton: (props) => (
                        <TouchableOpacity
                            {...(props as unknown as TouchableOpacityProps)}
                            disabled={!isResidentVerified}
                            style={[
                                props.style,
                                !isResidentVerified && { opacity: 0.45 },
                            ]}
                        />
                    ),

                    tabBarIcon: ({ focused }) => (
                        <DocumentTextIcon
                            size={25}
                            color={
                                isResidentVerified && focused
                                    ? COLORS.FOREST_GREEN
                                    : !isResidentVerified
                                        ? "#9CA3AF"
                                        : COLORS.TEXT
                            }
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="ComplaintTab"
                component={ComplaintListScreen}
                options={{
                    title: "Complaints",
                    headerShown: true,
                    headerTitle: "Complaints",
                    headerTitleAlign: "left",

                    tabBarButton: (props) => (
                        <TouchableOpacity
                            {...(props as unknown as TouchableOpacityProps)}
                            disabled={!isResidentVerified}
                            style={[
                                props.style,
                                !isResidentVerified && { opacity: 0.45 },
                            ]}
                        />
                    ),

                    tabBarIcon: ({ focused }) => (
                        <PencilSquareIcon
                            size={25}
                            color={
                                isResidentVerified && focused
                                    ? COLORS.FOREST_GREEN
                                    : !isResidentVerified
                                        ? "#9CA3AF"
                                        : COLORS.TEXT
                            }
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="NotificationsTab"
                options={{
                    title: "Notifications",
                    tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
                    tabBarBadgeStyle: {
                        backgroundColor: "#DC2626",
                        color: "#FFFFFF",
                        fontSize: 10,
                    },
                    tabBarIcon: ({ focused }) => (
                        <BellIcon
                            size={25}
                            color={focused ? COLORS.FOREST_GREEN : COLORS.TEXT}
                        />
                    ),
                }}
            >
                {(props) => (
                    <NotificationScreen
                        {...props}
                        onUnreadCountChange={loadUnreadCount}
                    />
                )}
            </Tab.Screen>
            <Tab.Screen 
                name="ProfileTab" 
                component={ProfileScreen} 
                options={{ 
                    title: "Me",
                    headerShown: false,
                    tabBarIcon: ({focused}) => (
                        <UserIcon size={25} color={ focused ? COLORS.FOREST_GREEN : COLORS.TEXT} />
                    )
                }}
            />
        </Tab.Navigator>
    );
}

// 5. Main Navigator: Manages the App Stack Lifecycle
export function AppNavigator() {
    return (
        <Stack.Navigator
            initialRouteName="MainTabs"
            screenOptions={{
                headerShown: true,
                animation: "slide_from_right",
                headerStyle: {
                    backgroundColor: "#FFFFFF",
                },
                headerTintColor: COLORS.FOREST_GREEN,
                headerTitleStyle: {
                    fontWeight: "600",
                },
                headerTitleAlign: "left",
            }}
        >
            {/* Main tab navigation - no stack header */}
            <Stack.Screen
                name="MainTabs"
                component={TabNavigator}
                options={{ headerShown: false }}
            />

            {/* Keep this screen without a header */}
            <Stack.Screen
                name="ResidentRegistrationResubmission"
                component={ResidentRegistrationResubmissionScreen}
                options={{ headerShown: false }}
            />

            <Stack.Screen
                name="ResidentProfile"
                component={ResidentProfileScreen}
                options={{ title: "Edit Profile" }}
            />

            <Stack.Screen
                name="BarangayOfficials"
                component={BarangayOfficialsScreen}
                options={{ title: "Barangay Officials" }}
            />

            <Stack.Screen
                name="Household"
                component={HouseholdScreen}
                options={{ title: "My Household" }}
            />

            <Stack.Screen
                name="AddHouseholdMember"
                component={AddHouseholdMemberScreen}
                options={({ route }) => ({
                    title: route.params?.residentId
                        ? "Edit Family Member"
                        : "Add Family Member",
                })}
            />

            <Stack.Screen
                name="HouseholdMemberDetails"
                component={HouseholdMemberDetailsScreen}
                options={{ title: "Household Member Details" }}
            />

            {/* Document screens */}
            <Stack.Screen
                name="DocumentRequest"
                component={DocumentRequestScreen}
                options={{ title: "Request Document" }}
            />

            <Stack.Screen
                name="DocumentDetails"
                component={DocumentDetailsScreen}
                options={{ title: "Document Details" }}
            />

            <Stack.Screen
                name="AttachmentViewer"
                component={AttachmentViewerScreen}
                options={{ title: "Supporting Document" }}
            />

            {/* Complaint screens */}
            <Stack.Screen
                name="ComplaintCreate"
                component={ComplaintCreateScreen}
                options={{ title: "New Complaint" }}
            />

            <Stack.Screen
                name="ComplaintDetails"
                component={ComplaintDetailsScreen}
                options={{ title: "Complaint Details" }}
            />

            <Stack.Screen
                name="ComplaintHistory"
                component={ComplaintHistoryScreen}
                options={{ title: "Complaint History" }}
            />

            {/* Settings */}
            <Stack.Screen
                name="Settings"
                component={SettingsScreen}
                options={{ title: "Settings" }}
            />

            <Stack.Screen
                name="AnnouncementList"
                component={AnnouncementListScreen}
                options={{
                    title: "Announcements",
                }}
            />

            <Stack.Screen
                name="AnnouncementDetails"
                component={AnnouncementDetailsScreen}
                options={{ title: "Announcement Details" }}
            />
        </Stack.Navigator>
    );
}