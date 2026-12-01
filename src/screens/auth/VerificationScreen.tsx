import axios from "axios";
import { useCallback, useEffect, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    EnvelopeIcon,
    DevicePhoneMobileIcon,
    ShieldCheckIcon,
    DocumentTextIcon,
    ChevronRightIcon,
    XMarkIcon,
    CheckIcon,
    ArrowPathIcon,
} from "react-native-heroicons/outline";

import { useNavigation } from "@react-navigation/native";

import { AuthService } from "@/services/auth.service";
import { PrivacyNoticeService } from "@/services/PrivacyNoticeService";

import type { PrivacyNotice } from "@/types/privacyNotice";

export function VerificationScreen() {
    const navigation = useNavigation<any>();

    const [recipient, setRecipient] = useState("");
    const [channel, setChannel] = useState<"email" | "sms">("email");
    const [loading, setLoading] = useState(false);
    const [noticeLoading, setNoticeLoading] = useState(true);
    const [notice, setNotice] = useState<PrivacyNotice | null>(null);
    const [noticeModalVisible, setNoticeModalVisible] = useState(false);
    const [modalAcknowledged, setModalAcknowledged] = useState(false);
    const [accepted, setAccepted] = useState(false);

    /*
    |--------------------------------------------------------------------------
    | Load Privacy Notice
    |--------------------------------------------------------------------------
    */

    const loadNotice = useCallback(async () => {
        try {
            setNoticeLoading(true);

            const response =
                await PrivacyNoticeService.getActiveNotice();

            setNotice(response.data);
        } catch (error) {
            setNotice(null);
        } finally {
            setNoticeLoading(false);
        }
    }, []);

    useEffect(() => {
        loadNotice();
    }, [loadNotice]);

    /*
    |--------------------------------------------------------------------------
    | Open Privacy Notice
    |--------------------------------------------------------------------------
    */

    const openPrivacyNotice = () => {
        setModalAcknowledged(false);
        setNoticeModalVisible(true);
    };

    const confirmAcknowledgment = () => {
        setAccepted(true);
        setNoticeModalVisible(false);
    };

    /*
    |--------------------------------------------------------------------------
    | Normalize Recipient
    |--------------------------------------------------------------------------
    */

    const normalizeRecipient = (): string | null => {
        let value = recipient.trim();

        if (!value) {
            Alert.alert(
                "Required",
                channel === "email"
                    ? "Please enter your email address."
                    : "Please enter your mobile number."
            );

            return null;
        }

        if (channel === "email") {
            value = value.toLowerCase();

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailRegex.test(value)) {
                Alert.alert("Invalid Email", "Please enter a valid email address.");
                return null;
            }
        }

        if (channel === "sms") {
            value = value.replace(/[\s\-()]+/g, "");

            if (/^09\d{9}$/.test(value)) {
                value = `+63${value.substring(1)}`;
            } else if (/^9\d{9}$/.test(value)) {
                value = `+63${value}`;
            } else if (/^639\d{9}$/.test(value)) {
                value = `+${value}`;
            }

            if (!/^\+639\d{9}$/.test(value)) {
                Alert.alert(
                    "Invalid Mobile Number",
                    "Please enter a valid Philippine mobile number (09XXXXXXXXX)."
                );

                return null;
            }
        }

        return value;
    };

    /*
    |--------------------------------------------------------------------------
    | Send Verification Code
    |--------------------------------------------------------------------------
    */

    const handleSend = async () => {
        const normalizedRecipient = normalizeRecipient();

        if (!normalizedRecipient) return;

        if (!notice) {
            Alert.alert(
                "Privacy Notice Unavailable",
                "The Data Privacy Notice is unavailable. Please try again."
            );

            return;
        }

        if (!accepted) {
            Alert.alert(
                "Acknowledgment Required",
                "Please read and acknowledge the Data Privacy Notice first."
            );

            return;
        }

        try {
            setLoading(true);

            const acceptanceResponse =
                await PrivacyNoticeService.acceptNotice({
                    recipient: normalizedRecipient,
                    channel,
                    accepted: true,
                });

            const acceptanceToken =
                acceptanceResponse.data.acceptance_token;

            const response = await AuthService.sendVerification({
                recipient: normalizedRecipient,
                channel,
                purpose: "register",
                acceptance_token: acceptanceToken,
            });

            Alert.alert(
                "Verification Code Sent",
                response.message ||
                    "Your verification code has been sent successfully.",
                [
                    {
                        text: "Continue",
                        onPress: () => {
                            navigation.navigate("OtpVerification", {
                                recipient: normalizedRecipient,
                                channel,
                                purpose: "register",
                                resend_after: response.resend_after,
                                expires_in: response.expires_in,
                                acceptance_token: acceptanceToken,
                            });
                        },
                    },
                ],
                {
                    cancelable: false,
                }
            );
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                // console.log("STATUS:", error.response?.status);
                // console.log("DATA:", error.response?.data);

                Alert.alert(
                    "Verification Failed",
                    error.response?.data?.message ??
                        "Unable to send verification code."
                );
            } else {
                console.error("Unexpected Error:", error);

                Alert.alert(
                    "Something Went Wrong",
                    "An unexpected error occurred. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Render
    |--------------------------------------------------------------------------
    */

    return (
        <SafeAreaView className="flex-1 bg-[#2e6f40]">
            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={{
                        flexGrow: 1,
                        paddingHorizontal: 24,
                        paddingVertical: 28,
                    }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}

                    <View className="mb-8 items-center">
                        <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-[#2e6f40]/10">
                            <ShieldCheckIcon
                                size={34}
                                color="#2e6f40"
                            />
                        </View>

                        <Text className="text-3xl font-bold text-white">
                            Resident Registration
                        </Text>

                        <Text className="mt-2 text-center leading-6 text-[#D5E8DB]">
                            Verify your email address or mobile number to get started.
                        </Text>

                        <View className="mt-5 flex-row items-center">
                            <View className="h-2 w-10 rounded-full bg-gray-100" />

                            <View className="ml-2 h-2 w-10 rounded-full bg-[#A8C9AF]" />

                            <Text className="ml-3 text-xs font-medium text-white">
                                STEP 1 OF 2
                            </Text>
                        </View>
                    </View>

                    {/* Main Form Card */}

                    <View className="rounded-3xl border border-[#DCE9DF] bg-white p-5 shadow-sm">
                        {/* Verification Method */}

                        <Text className="mb-3 text-base font-bold text-gray-800">
                            Choose verification method
                        </Text>

                        <View className="mb-6 flex-row">
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    setChannel("email");
                                    setAccepted(false);
                                }}
                                className={`mr-2 flex-1 rounded-xl border p-4 ${
                                    channel === "email"
                                        ? "border-[#2e6f40] bg-[#2e6f40]/10"
                                        : "border-gray-200 bg-white"
                                }`}
                            >
                                <EnvelopeIcon
                                    size={26}
                                    color={channel === "email" ? "#2e6f40" : "#6B7280"}
                                />

                                <Text
                                    className={`mt-3 font-bold ${
                                        channel === "email"
                                            ? "text-[#2e6f40]"
                                            : "text-gray-700"
                                    }`}
                                >
                                    Email
                                </Text>

                                <Text className="mt-1 text-xs text-gray-500">
                                    Email verification
                                </Text>

                                {channel === "email" && (
                                    <View className="absolute right-3 top-3">
                                        <View className="h-5 w-5 items-center justify-center rounded-full bg-[#2e6f40]">
                                            <CheckIcon size={12} color="white" />
                                        </View>
                                    </View>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    setChannel("sms");
                                    setAccepted(false);
                                }}
                                className={`ml-2 flex-1 rounded-xl border p-4 ${
                                    channel === "sms"
                                        ? "border-[#2e6f40] bg-[#2e6f40]/10"
                                        : "border-gray-200 bg-white"
                                }`}
                            >
                                <DevicePhoneMobileIcon
                                    size={26}
                                    color={channel === "sms" ? "#2e6f40" : "#6B7280"}
                                />

                                <Text
                                    className={`mt-3 font-bold ${
                                        channel === "sms"
                                            ? "text-[#2e6f40]"
                                            : "text-gray-700"
                                    }`}
                                >
                                    SMS
                                </Text>

                                <Text className="mt-1 text-xs text-gray-500">
                                    Mobile verification
                                </Text>

                                {channel === "sms" && (
                                    <View className="absolute right-3 top-3">
                                        <View className="h-5 w-5 items-center justify-center rounded-full bg-[#2e6f40]">
                                            <CheckIcon size={12} color="white" />
                                        </View>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Recipient */}

                        <Text className="mb-2 text-base font-bold text-gray-800">
                            {channel === "email" ? "Email address" : "Mobile number"}
                        </Text>

                        <View className="flex-row items-center rounded-xl border border-[#DCE9DF] bg-[#F5F8F5] px-4">
                            {channel === "email" ? (
                                <EnvelopeIcon size={21} color="#2e6f40" />
                            ) : (
                                <DevicePhoneMobileIcon size={21} color="#2e6f40" />
                            )}

                            <TextInput
                                value={recipient}
                                onChangeText={(value) => {
                                    setRecipient(value);
                                    setAccepted(false);
                                }}
                                keyboardType={
                                    channel === "email"
                                        ? "email-address"
                                        : "phone-pad"
                                }
                                autoCapitalize="none"
                                autoCorrect={false}
                                placeholder={
                                    channel === "email"
                                        ? "Enter your email address"
                                        : "09XXXXXXXXX"
                                }
                                placeholderTextColor="#9CA3AF"
                                className="flex-1 px-3 py-4 text-gray-800"
                            />

                            {recipient.length > 0 && (
                                <TouchableOpacity
                                    onPress={() => {
                                        setRecipient("");
                                        setAccepted(false);
                                    }}
                                >
                                    <XMarkIcon size={20} color="#9CA3AF" />
                                </TouchableOpacity>
                            )}
                        </View>

                        <Text className="mb-6 mt-2 text-xs text-gray-400">
                            {channel === "email"
                                ? "Enter an active email address where we can send your verification code."
                                : "Enter your active Philippine mobile number."}
                        </Text>

                        {/* Privacy Notice Card */}

                        <View className="rounded-xl border border-[#DCE9DF] bg-[#F5F8F5] p-4">
                            <View className="flex-row items-center justify-between">
                                <View className="flex-1 flex-row items-center">
                                    <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#2e6f40]/10">
                                        <DocumentTextIcon
                                            size={23}
                                            color="#2e6f40"
                                        />
                                    </View>

                                    <View className="ml-3 flex-1">
                                        <Text className="font-bold text-gray-800">
                                            Data Privacy Notice
                                        </Text>

                                        <Text className="mt-1 text-xs text-gray-500">
                                            {notice
                                                ? `Version ${notice.version}`
                                                : "Required before registration"}
                                        </Text>
                                    </View>
                                </View>

                                <View className="rounded-full bg-[#2e6f40]/10 px-2 py-1">
                                    <Text className="text-xs font-semibold text-[#2e6f40]">
                                        Required
                                    </Text>
                                </View>
                            </View>

                            <Text className="mt-3 text-sm leading-5 text-gray-600">
                                Please review how BOAConnect collects, uses, and protects your personal information.
                            </Text>

                            <TouchableOpacity
                                activeOpacity={0.7}
                                disabled={!notice || noticeLoading}
                                onPress={openPrivacyNotice}
                                className="mt-4 flex-row items-center justify-between border-t border-[#DCE9DF] pt-3"
                            >
                                <Text className="font-semibold text-[#2e6f40]">
                                    Read Full Privacy Notice
                                </Text>

                                <ChevronRightIcon
                                    size={20}
                                    color="#2e6f40"
                                />
                            </TouchableOpacity>

                            {accepted && (
                                <View className="mt-3 flex-row items-center">
                                    <CheckIcon size={17} color="#2e6f40" />

                                    <Text className="ml-2 text-sm font-medium text-[#2e6f40]">
                                        Acknowledgment completed
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Notice Loading / Retry */}

                        {noticeLoading && (
                            <View className="mt-4 flex-row items-center justify-center">
                                <ActivityIndicator color="#2e6f40" />

                                <Text className="ml-2 text-sm text-gray-500">
                                    Loading privacy notice...
                                </Text>
                            </View>
                        )}

                        {!noticeLoading && !notice && (
                            <TouchableOpacity
                                onPress={loadNotice}
                                className="mt-4 flex-row items-center justify-center"
                            >
                                <ArrowPathIcon size={17} color="#B91C1C" />

                                <Text className="ml-2 text-sm font-semibold text-red-700">
                                    Unable to load notice. Tap to retry.
                                </Text>
                            </TouchableOpacity>
                        )}

                        {/* Submit */}

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleSend}
                            disabled={
                                loading ||
                                noticeLoading ||
                                !notice ||
                                !accepted
                            }
                            className={`mt-6 rounded-xl p-4 ${
                                loading ||
                                noticeLoading ||
                                !notice ||
                                !accepted
                                    ? "bg-gray-300"
                                    : "bg-[#2e6f40]"
                            }`}
                        >
                            {loading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text className="text-center font-bold text-white">
                                    Send Verification Code
                                </Text>
                            )}
                        </TouchableOpacity>

                        <Text className="mt-3 text-center text-xs text-gray-400">
                            {accepted
                                ? "Your privacy notice acknowledgment is ready."
                                : "Please read and acknowledge the Data Privacy Notice to continue."}
                        </Text>
                    </View>

                    {/* Login */}

                    <View className="mt-8 flex-row justify-center">
                        <Text className="text-[#D5E8DB]">
                            Already have an account?{" "}
                        </Text>

                        <TouchableOpacity
                            onPress={() => navigation.navigate("Login")}
                        >
                            <Text className="font-bold text-white">
                                Log in
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Privacy Notice Modal */}

            <Modal
                visible={noticeModalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setNoticeModalVisible(false)}
            >
                <SafeAreaView className="flex-1 bg-[#F5F8F5]">
                    {/* Modal Header */}

                    <View className="flex-row items-center justify-between border-b border-[#DCE9DF] bg-white px-5 py-4">
                        <View className="flex-1">
                            <Text className="text-lg font-bold text-[#2e6f40]">
                                Data Privacy Notice
                            </Text>

                            {notice && (
                                <Text className="mt-1 text-xs text-gray-500">
                                    Version {notice.version}
                                </Text>
                            )}
                        </View>

                        <TouchableOpacity
                            onPress={() => setNoticeModalVisible(false)}
                            className="h-9 w-9 items-center justify-center rounded-full bg-[#F5F8F5]"
                        >
                            <XMarkIcon size={21} color="#2e6f40" />
                        </TouchableOpacity>
                    </View>

                    {/* Modal Content */}

                    <ScrollView
                        className="flex-1 px-5"
                        contentContainerStyle={{ paddingVertical: 20 }}
                        showsVerticalScrollIndicator={true}
                    >
                        {notice && (
                            <>
                                <Text className="mb-4 text-xl font-bold text-[#2e6f40]">
                                    {notice.title}
                                </Text>

                                {notice.effective_at && (
                                    <Text className="mb-4 text-xs text-gray-500">
                                        Effective date: {notice.effective_at}
                                    </Text>
                                )}

                                <Text className="text-sm leading-7 text-gray-700">
                                    {notice.content}
                                </Text>
                            </>
                        )}
                    </ScrollView>

                    {/* Modal Acknowledgment */}

                    <View className="border-t border-[#DCE9DF] bg-white px-5 py-4">
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() =>
                                setModalAcknowledged(!modalAcknowledged)
                            }
                            className="mb-4 flex-row items-start"
                        >
                            <View
                                className={`mr-3 mt-0.5 h-6 w-6 items-center justify-center rounded-md border ${
                                    modalAcknowledged
                                        ? "border-[#2e6f40] bg-[#2e6f40]"
                                        : "border-gray-300 bg-white"
                                }`}
                            >
                                {modalAcknowledged && (
                                    <CheckIcon size={16} color="white" />
                                )}
                            </View>

                            <Text className="flex-1 text-sm leading-6 text-gray-700">
                                I acknowledge that I have read and understood the BOAConnect Data Privacy Notice.
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            activeOpacity={0.8}
                            disabled={!modalAcknowledged}
                            onPress={confirmAcknowledgment}
                            className={`rounded-xl p-4 ${
                                modalAcknowledged
                                    ? "bg-[#2e6f40]"
                                    : "bg-gray-300"
                            }`}
                        >
                            <Text className="text-center font-bold text-white">
                                Confirm Acknowledgment
                            </Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
}
