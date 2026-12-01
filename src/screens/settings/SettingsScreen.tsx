import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
    LockClosedIcon,
    InformationCircleIcon,
    ArrowRightOnRectangleIcon,
    ShieldCheckIcon,
} from "react-native-heroicons/outline";

import { useAuth } from "@/hooks/useAuth";
import { profileService } from "@/services/profile.service";
import { COLORS } from "@/constants/colors";

type PasswordErrors = {
    current_password?: string;
    password?: string;
    password_confirmation?: string;
};

export function SettingsScreen() {
    const { logout } = useAuth();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [errors, setErrors] = useState<PasswordErrors>({});
    const [updatingPassword, setUpdatingPassword] = useState(false);

    const handlePasswordUpdate = async () => {
        const validationErrors: PasswordErrors = {};

        if (!currentPassword.trim()) {
            validationErrors.current_password =
                "Current password is required.";
        }

        if (!newPassword) {
            validationErrors.password =
                "New password is required.";
        } else if (newPassword.length < 8) {
            validationErrors.password =
                "Password must be at least 8 characters.";
        }

        if (!confirmPassword) {
            validationErrors.password_confirmation =
                "Please confirm your new password.";
        } else if (newPassword !== confirmPassword) {
            validationErrors.password_confirmation =
                "Passwords do not match.";
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            setUpdatingPassword(true);
            setErrors({});

            const response = await profileService.updatePassword({
                current_password: currentPassword,
                password: newPassword,
                password_confirmation: confirmPassword,
            });

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            Alert.alert(
                "Password Updated",
                response.message || "Your password has been updated successfully."
            );
        } catch (error: any) {
            console.error("Failed to update password:", error);

            const responseData = error?.response?.data;
            const serverErrors = responseData?.errors;

            if (serverErrors) {
                setErrors({
                    current_password:
                        serverErrors.current_password?.[0],
                    password:
                        serverErrors.password?.[0],
                    password_confirmation:
                        serverErrors.password_confirmation?.[0],
                });
            } else {
                Alert.alert(
                    "Update Failed",
                    responseData?.message ||
                        "Unable to update your password. Please try again."
                );
            }
        } finally {
            setUpdatingPassword(false);
        }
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

    return (
        <SafeAreaView edges={["left", "right", "bottom"]} className="flex-1 bg-gray-100">
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ padding: 20 }}
            >
                {/* Header */}
                <View className="mb-6">
                    <Text className="mt-1 text-sm text-gray-500">
                        Manage your account and application preferences.
                    </Text>
                </View>

                {/* Change Password */}
                <View className="mb-6 rounded-2xl border border-gray-200 bg-white p-5">
                    <View className="mb-5 flex-row items-center">
                        <View className="h-11 w-11 items-center justify-center rounded-xl bg-green-100">
                            <LockClosedIcon
                                size={23}
                                color={COLORS.FOREST_GREEN}
                            />
                        </View>

                        <View className="ml-3 flex-1">
                            <Text className="text-lg font-semibold text-gray-900">
                                Change Password
                            </Text>

                            <Text className="mt-1 text-xs text-gray-500">
                                Update your account password.
                            </Text>
                        </View>
                    </View>

                    <PasswordField
                        label="Current Password"
                        value={currentPassword}
                        onChangeText={setCurrentPassword}
                        visible={showCurrentPassword}
                        onToggleVisibility={() =>
                            setShowCurrentPassword(previous => !previous)
                        }
                        error={errors.current_password}
                    />

                    <PasswordField
                        label="New Password"
                        value={newPassword}
                        onChangeText={setNewPassword}
                        visible={showNewPassword}
                        onToggleVisibility={() =>
                            setShowNewPassword(previous => !previous)
                        }
                        error={errors.password}
                    />

                    <PasswordField
                        label="Confirm New Password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        visible={showConfirmPassword}
                        onToggleVisibility={() =>
                            setShowConfirmPassword(previous => !previous)
                        }
                        error={errors.password_confirmation}
                    />

                    <Text className="mb-4 text-xs text-gray-500">
                        Your new password must contain at least 8 characters.
                    </Text>

                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handlePasswordUpdate}
                        disabled={updatingPassword}
                        className="flex-row items-center justify-center rounded-xl bg-green-800 py-3"
                    >
                        {updatingPassword ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text className="font-semibold text-white">
                                Update Password
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Security Information */}
                <View className="mb-6 flex-row items-start rounded-2xl border border-green-100 bg-green-50 p-4">
                    <ShieldCheckIcon
                        size={23}
                        color={COLORS.FOREST_GREEN}
                    />

                    <View className="ml-3 flex-1">
                        <Text className="font-semibold text-green-900">
                            Keep Your Account Secure
                        </Text>

                        <Text className="mt-1 text-sm leading-5 text-green-800">
                            Never share your password with anyone. Use a
                            strong password that is difficult to guess.
                        </Text>
                    </View>
                </View>

                {/* About */}
                <View className="mb-6 rounded-2xl border border-gray-200 bg-white p-5">
                    <View className="flex-row items-center">
                        <View className="h-11 w-11 items-center justify-center rounded-xl bg-green-100">
                            <InformationCircleIcon
                                size={23}
                                color={COLORS.FOREST_GREEN}
                            />
                        </View>

                        <View className="ml-3 flex-1">
                            <Text className="text-lg font-semibold text-gray-900">
                                About BOAConnect
                            </Text>

                            <Text className="mt-1 text-sm text-gray-500">
                                Barangay information and services
                            </Text>
                        </View>
                    </View>

                    <View className="mt-4 border-t border-gray-100 pt-4">
                        <Text className="text-sm leading-6 text-gray-600">
                            BOAConnect provides residents with convenient
                            access to barangay services, document requests,
                            complaints, and important notifications.
                        </Text>

                        <Text className="mt-4 text-xs text-gray-400">
                            BOAConnect Resident Application
                        </Text>
                    </View>
                </View>

                {/* Logout */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleLogout}
                    className="mb-6 flex-row items-center justify-center rounded-xl border border-red-200 bg-white py-4"
                >
                    <ArrowRightOnRectangleIcon
                        size={21}
                        color="#DC2626"
                    />

                    <Text className="ml-2 font-semibold text-red-600">
                        Logout
                    </Text>
                </TouchableOpacity>

                <Text className="mb-4 text-center text-xs text-gray-400">
                    BOAConnect
                </Text>
            </ScrollView>
        </SafeAreaView>
    );
}

type PasswordFieldProps = {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    visible: boolean;
    onToggleVisibility: () => void;
    error?: string;
};

function PasswordField({
    label,
    value,
    onChangeText,
    visible,
    onToggleVisibility,
    error,
}: PasswordFieldProps) {
    return (
        <View className="mb-4">
            <Text className="mb-2 text-sm font-medium text-gray-700">
                {label}
            </Text>

            <View
                className={`flex-row items-center rounded-xl border bg-gray-50 px-3 ${
                    error ? "border-red-400" : "border-gray-200"
                }`}
            >
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={!visible}
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder={label}
                    placeholderTextColor="#9CA3AF"
                    className="flex-1 py-3 text-sm text-gray-900"
                />

                <TouchableOpacity
                    onPress={onToggleVisibility}
                    hitSlop={10}
                    className="ml-2 py-2"
                >
                    <Text className="text-xs font-semibold text-green-800">
                        {visible ? "Hide" : "Show"}
                    </Text>
                </TouchableOpacity>
            </View>

            {error && (
                <Text className="mt-1 text-xs text-red-600">
                    {error}
                </Text>
            )}
        </View>
    );
}
