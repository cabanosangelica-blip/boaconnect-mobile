import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
    ClockIcon,
    EyeIcon,
    EyeSlashIcon,
    ShieldCheckIcon,
} from "react-native-heroicons/outline";

import { AuthService } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";
import { ResidentRegistrationForm } from "@/components/resident-registration/ResidentRegistrationForm";

import {
    initialResidentRegistrationForm,
    type ResidentRegistrationFormData,
} from "@/utils/residentRegistrationForm";

import type { RegisterResidentPayload } from "@/types/registration";

interface RegisterRouteParams {
    verification_token: string;
    expires_at: string;
    recipient: string;
    channel: "email" | "sms";
    purpose: string;
}

export function RegisterScreenOld() {
    const navigation = useNavigation<any>();
    const route = useRoute();

    const {
        verification_token,
        expires_at,
        recipient,
        channel,
    } = route.params as RegisterRouteParams;

    const { initializeSession } = useAuth();

    const isEmailVerification = channel === "email";

    const initialValues = useMemo(
        () => ({
            ...initialResidentRegistrationForm,
            email_address: isEmailVerification
                ? recipient
                : initialResidentRegistrationForm.email_address,
        }),
        [isEmailVerification, recipient],
    );

    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const [loading, setLoading] = useState(false);
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    useEffect(() => {
        if (!expires_at) {
            setRemainingSeconds(0);
            return;
        }

        const updateCountdown = () => {
            const expiry = new Date(expires_at).getTime();
            const remaining = Math.max(
                0,
                Math.floor((expiry - Date.now()) / 1000),
            );

            setRemainingSeconds(remaining);
        };

        updateCountdown();

        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [expires_at]);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remaining,
        ).padStart(2, "0")}`;
    };

    const handleRegister = async (
        form: ResidentRegistrationFormData,
    ) => {
        if (!verification_token) {
            Alert.alert(
                "Verification Required",
                "Your verification session is invalid. Please verify your account again.",
            );
            return;
        }

        if (remainingSeconds <= 0) {
            Alert.alert(
                "Verification Expired",
                "Your verification code has expired. Please verify your account again.",
            );
            return;
        }

        if (!password.trim()) {
            Alert.alert("Required", "Please enter your password.");
            return;
        }

        if (password.length < 8) {
            Alert.alert(
                "Invalid Password",
                "Your password must be at least 8 characters long.",
            );
            return;
        }

        if (password !== passwordConfirmation) {
            Alert.alert(
                "Password Mismatch",
                "Your password confirmation does not match.",
            );
            return;
        }

        setLoading(true);

        try {
            const isHouseholdHead =
                form.relationship_to_hh_head === "household_head";

            const payload: RegisterResidentPayload = {
                ...form,
                requested_household_no: isHouseholdHead
                    ? null
                    : form.requested_household_no?.trim() || null,
                household_details: isHouseholdHead
                    ? form.household_details
                    : null,
                verification_token,
                password,
                password_confirmation: passwordConfirmation,
            };

            const response = await AuthService.register(payload);

            if (!response.success || !response.data) {
                throw new Error(
                    response.message || "Registration failed.",
                );
            }

            await initializeSession(
                response.data.token,
                response.data.user,
                response.data.resident,
            );
        } catch (error: any) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Unable to complete your registration.";

            Alert.alert("Registration Failed", message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            {/* Registration Header */}
            <View className="bg-green-800 px-5 pb-6 pt-5">
                <View className="mb-5 flex-row items-center">
                    <View className="mr-3 h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                        <ShieldCheckIcon size={27} color="#FFFFFF" />
                    </View>

                    <View className="flex-1">
                        <Text className="text-xs font-semibold uppercase tracking-widest text-green-200">
                            BOAConnect
                        </Text>

                        <Text className="text-xl font-bold text-white">
                            Create Your Account
                        </Text>
                    </View>

                    <View className="rounded-full bg-white/15 px-3 py-1.5">
                        <Text className="text-xs font-semibold text-white">
                            Step 3 of 3
                        </Text>
                    </View>
                </View>

                <Text className="text-sm leading-6 text-green-100">
                    Complete your resident information to finish your
                    registration and access BOAConnect services.
                </Text>

                {/* Verification Countdown */}
                <View className="mt-5 flex-row items-center rounded-2xl border border-white/15 bg-white/10 p-4">
                    <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                        <ClockIcon size={21} color="#FFFFFF" />
                    </View>

                    <View className="flex-1">
                        <Text className="text-xs font-medium text-green-100">
                            Verification session expires in
                        </Text>

                        <Text className="mt-0.5 text-xl font-bold text-white">
                            {formatTime(remainingSeconds)}
                        </Text>
                    </View>

                    <View
                        className={`rounded-full px-3 py-1 ${
                            remainingSeconds > 0
                                ? "bg-green-500/30"
                                : "bg-red-500/30"
                        }`}
                    >
                        <Text className="text-xs font-semibold text-white">
                            {remainingSeconds > 0 ? "Active" : "Expired"}
                        </Text>
                    </View>
                </View>

                {remainingSeconds <= 0 && (
                    <Text className="mt-3 text-sm font-medium text-red-100">
                        Your verification session has expired. Please verify
                        your account again.
                    </Text>
                )}
            </View>

            {/* Registration Form */}
            <View className="flex-1">
                <ResidentRegistrationForm
                    initialValues={initialValues}
                    emailEditable={!isEmailVerification}
                    loading={loading}
                    submitLabel="Complete Registration"
                    onSubmit={handleRegister}
                    footer={
                        <View className="mb-6 rounded-2xl border border-green-100 bg-white p-4">
                            <View className="mb-4 flex-row items-center">
                                <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                                    <ShieldCheckIcon
                                        size={22}
                                        color="#166534"
                                    />
                                </View>

                                <View className="flex-1">
                                    <Text className="text-base font-bold text-gray-900">
                                        Account Security
                                    </Text>
                                    <Text className="text-xs text-gray-500">
                                        Create a password for your account
                                    </Text>
                                </View>
                            </View>

                            {/* Password */}
                            <Text className="mb-2 text-sm font-semibold text-gray-700">
                                Password *
                            </Text>

                            <View className="mb-4 min-h-14 flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                                <TextInput
                                    value={password}
                                    onChangeText={setPassword}
                                    placeholder="Enter your password"
                                    placeholderTextColor="#9CA3AF"
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    className="flex-1 py-3 text-gray-900"
                                />

                                <Pressable
                                    onPress={() =>
                                        setShowPassword((previous) => !previous)
                                    }
                                    hitSlop={10}
                                    className="ml-2 p-1"
                                >
                                    {showPassword ? (
                                        <EyeSlashIcon size={21} color="#166534" />
                                    ) : (
                                        <EyeIcon size={21} color="#166534" />
                                    )}
                                </Pressable>
                            </View>

                            {/* Confirm Password */}
                            <Text className="mb-2 text-sm font-semibold text-gray-700">
                                Confirm Password *
                            </Text>

                            <View className="min-h-14 flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4">
                                <TextInput
                                    value={passwordConfirmation}
                                    onChangeText={setPasswordConfirmation}
                                    placeholder="Confirm your password"
                                    placeholderTextColor="#9CA3AF"
                                    secureTextEntry={!showPasswordConfirmation}
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    className="flex-1 py-3 text-gray-900"
                                />

                                <Pressable
                                    onPress={() =>
                                        setShowPasswordConfirmation(
                                            (previous) => !previous,
                                        )
                                    }
                                    hitSlop={10}
                                    className="ml-2 p-1"
                                >
                                    {showPasswordConfirmation ? (
                                        <EyeSlashIcon size={21} color="#166534" />
                                    ) : (
                                        <EyeIcon size={21} color="#166534" />
                                    )}
                                </Pressable>
                            </View>

                            <Text className="mt-3 text-xs leading-5 text-gray-500">
                                Use at least 8 characters. Choose a password
                                that is difficult for others to guess.
                            </Text>
                        </View>
                    }
                />
            </View>

            {/* Bottom Navigation */}
            <View className="border-t border-gray-200 bg-white px-5 py-3">
                <Pressable
                    onPress={() => navigation.navigate("Login")}
                    disabled={loading}
                    className="min-h-11 items-center justify-center"
                >
                    <Text className="font-semibold text-green-800">
                        Already have an account? Sign in
                    </Text>
                </Pressable>
            </View>

            {/* Loading Overlay */}
            {loading && (
                <View className="absolute inset-0 items-center justify-center bg-black/40">
                    <View className="w-64 items-center rounded-2xl bg-white p-6">
                        <ActivityIndicator size="large" color="#166534" />

                        <Text className="mt-4 text-base font-bold text-gray-900">
                            Creating your account
                        </Text>

                        <Text className="mt-1 text-center text-sm text-gray-500">
                            Please wait while we process your registration.
                        </Text>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
}
