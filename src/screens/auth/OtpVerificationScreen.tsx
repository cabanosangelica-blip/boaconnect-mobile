import { useEffect, useRef, useState } from "react";

import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    useNavigation,
    useRoute,
} from "@react-navigation/native";

import {
    ShieldCheckIcon,
    EnvelopeIcon,
    DevicePhoneMobileIcon,
    ArrowPathIcon,
    CheckCircleIcon,
} from "react-native-heroicons/outline";

import { AuthService } from "@/services/auth.service";

interface MatchFormData {
    region_id: number;
    province_id: number;
    city_id: number;
    barangay_id: number;
    household_no: string;
    first_name: string;
    middle_name: string;
    last_name: string;
    ext_name: string;
    date_of_birth: string;
    sex: string;
}

interface ContactUpdateReturnParams {
    verification_token: string;
    expires_at: string;
    recipient: string;
    channel: "email" | "sms";
    purpose: string;
    contact_type: "email" | "mobile";
    requested_contact: string;
    match_form?: MatchFormData;
}

interface OtpVerificationRouteParams {
    recipient: string;
    channel: "email" | "sms";
    purpose: string;
    resend_after?: number;
    acceptance_token: string;
    return_to_register?: ContactUpdateReturnParams;
}

export function OtpVerificationScreen() {

    const navigation = useNavigation<any>();
    const route = useRoute<any>();

    const {
        recipient,
        channel,
        purpose,
        resend_after,
        acceptance_token,
        return_to_register,
    } = route.params as OtpVerificationRouteParams;

    const [code, setCode] = useState("");

    const [loading, setLoading] = useState(false);

    const [counter, setCounter] = useState<number>(
        resend_after ?? 60
    );

    /*
    |--------------------------------------------------------------------------
    | Countdown Timer
    |--------------------------------------------------------------------------
    */

    useEffect(() => {

        if (counter <= 0) return;

        const timer = setTimeout(() => {
            setCounter(previous => previous - 1);
        }, 1000);

        return () => clearTimeout(timer);

    }, [counter]);

    // useEffect(() => {
    //     console.log(
    //         "OTP SCREEN ROUTE PARAMS:",
    //         JSON.stringify(route.params, null, 2)
    //     );
    // }, [route.params]);

    /*
    |--------------------------------------------------------------------------
    | Verify OTP
    |--------------------------------------------------------------------------
    */

    const handleVerify = async () => {

        if (code.length !== 6) {

            Alert.alert(
                "Verification",
                "Please enter the 6-digit verification code."
            );

            return;

        }

        try {

            setLoading(true);

            const response = await AuthService.verifyOtp({
                recipient,
                purpose,
                code,
            });

            if (!response.success) {

                Alert.alert(
                    "Verification Failed",
                    response.message
                );

                return;

            }

            // console.log(
            //     "RETURN TO REGISTER:",
            //     JSON.stringify(return_to_register, null, 2)
            // );

            if (return_to_register) {
                Alert.alert(
                    "Contact Verified",
                    "Your proposed contact information has been verified. You can now submit your correction request.",
                    [
                        {
                            text: "Continue",
                            onPress: () => {
                                navigation.navigate(
                                    "Register",
                                    {
                                        ...return_to_register,
                                        contact_verification_token: response.verification_token,
                                    },
                                    {
                                        merge: true,
                                    }
                                );
                            },
                        },
                    ],
                    { cancelable: false },
                );

                return;
            }

            Alert.alert(
                "Verification Successful",
                "Your contact information has been verified.",
                [
                    {
                        text: "Continue",
                        onPress: () => {
                            navigation.replace("Register", {
                                verification_token: response.verification_token,
                                expires_at: response.expires_at,
                                recipient,
                                channel,
                                purpose,
                            });
                        },
                    },
                ],
                { cancelable: false },
            );

        } catch (error: any) {

            Alert.alert(
                "Verification Failed",
                error?.response?.data?.message ??
                    "Unable to verify the code. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };

    /*
    |--------------------------------------------------------------------------
    | Resend OTP
    |--------------------------------------------------------------------------
    */

    const handleResend = async () => {

        if (!acceptance_token) {

            Alert.alert(
                "Verification",
                "Your privacy notice acknowledgment could not be verified. Please return to registration and try again."
            );

            return;

        }

        try {

            setLoading(true);

            const response = await AuthService.sendVerification({

                recipient,
                channel,
                purpose,
                acceptance_token,

            });

            setCounter(response.resend_after ?? 60);

            setCode("");

            Alert.alert(
                "Verification Code Sent",
                response.message ||
                    "A new verification code has been sent successfully."
            );

        } catch (error: any) {

            Alert.alert(
                "Unable to Resend Code",
                error?.response?.data?.message ??
                    "Unable to resend verification code. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };

    /*
    |--------------------------------------------------------------------------
    | OTP Input Display
    |--------------------------------------------------------------------------
    */

    const renderOtpBoxes = () => {

        return (

            <TouchableOpacity
                activeOpacity={1}
                onPress={() => otpInputRef.current?.focus()}
                className="flex-row justify-center"
            >

                {Array.from({ length: 6 }).map((_, index) => {

                    const digit = code[index];

                    const isActive = index === code.length && code.length < 6;

                    return (

                        <View
                            key={index}
                            className={`mx-1 h-14 w-12 items-center justify-center rounded-xl border ${
                                isActive
                                    ? "border-[#2e6f40] bg-[#2e6f40]/10"
                                    : digit
                                        ? "border-[#A8C9AF] bg-[#F5F8F5]"
                                        : "border-[#DCE9DF] bg-white"
                            }`}
                        >
                            <Text className="text-2xl font-bold text-[#2e6f40]">
                                {digit || ""}
                            </Text>
                        </View>

                    );

                })}

            </TouchableOpacity>

        );

    };

    /*
    |--------------------------------------------------------------------------
    | Hidden OTP Input Reference
    |--------------------------------------------------------------------------
    */

    const otpInputRef = useRef<TextInput>(null);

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
                        justifyContent: "center",
                    }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >

                    {/* Header */}

                    <View className="mb-8 items-center">

                        <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                            <ShieldCheckIcon
                                size={34}
                                color="white"
                            />
                        </View>

                        <Text className="text-3xl font-bold text-white">
                            Verify Your Code
                        </Text>

                        <Text className="mt-2 text-center leading-6 text-[#D5E8DB]">
                            We've sent a 6-digit verification code to your contact information.
                        </Text>

                        <View className="mt-5 flex-row items-center">
                            <View className="h-2 w-10 rounded-full bg-[#A8C9AF]" />

                            <View className="ml-2 h-2 w-10 rounded-full bg-white" />

                            <Text className="ml-3 text-xs font-medium text-white">
                                STEP 2 OF 2
                            </Text>
                        </View>

                    </View>

                    {/* Main Card */}

                    <View className="rounded-3xl border border-[#DCE9DF] bg-white p-5 shadow-sm">

                        {/* Recipient */}

                        <View className="flex-row items-center rounded-xl border border-[#DCE9DF] bg-[#F5F8F5] p-4">

                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-green-100">

                                {channel === "email" ? (

                                    <EnvelopeIcon
                                        size={23}
                                        color="#2e6f40"
                                    />

                                ) : (

                                    <DevicePhoneMobileIcon
                                        size={23}
                                        color="#2e6f40"
                                    />

                                )}

                            </View>

                            <View className="ml-3 flex-1">

                                <Text className="text-xs text-gray-500">

                                    Verification code sent to

                                </Text>

                                <Text className="mt-1 font-semibold text-[#2e6f40]">

                                    {recipient}

                                </Text>

                            </View>

                            <CheckCircleIcon
                                size={22}
                                color="#2e6f40"
                            />

                        </View>

                        {/* OTP Input */}

                        <Text className="mb-3 mt-7 text-center text-base font-bold text-gray-800">

                            Enter Verification Code

                        </Text>

                        <View className="relative">

                            {renderOtpBoxes()}

                            <TextInput
                                ref={otpInputRef}
                                value={code}
                                onChangeText={(value) => {
                                    setCode(value.replace(/\D/g, "").slice(0, 6));
                                }}
                                keyboardType="number-pad"
                                maxLength={6}
                                autoComplete="one-time-code"
                                textContentType="oneTimeCode"
                                caretHidden
                                autoFocus
                                style={{
                                    position: "absolute",
                                    width: "100%",
                                    height: 56,
                                    opacity: 0,
                                }}
                            />

                        </View>

                        <Text className="mt-3 text-center text-xs text-gray-400">

                            Enter the 6-digit code sent to your contact information.

                        </Text>

                        {/* Verify Button */}

                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleVerify}
                            disabled={loading || code.length !== 6}
                            className={`mt-7 rounded-xl p-4 ${
                                code.length === 6 && !loading
                                    ? "bg-[#2e6f40]"
                                    : "bg-gray-300"
                            }`}
                        >

                            {loading ? (

                                <ActivityIndicator color="white" />

                            ) : (

                                <Text className="text-center font-bold text-white">

                                    Verify Code

                                </Text>

                            )}

                        </TouchableOpacity>

                        {/* Resend */}

                        <View className="mt-7 items-center">

                            {counter > 0 ? (

                                <Text className="text-sm text-gray-500">

                                    Didn't receive the code? Resend in{" "}

                                    <Text className="font-bold text-[#2e6f40]">

                                        {counter}s

                                    </Text>

                                </Text>

                            ) : (

                                <TouchableOpacity
                                    onPress={handleResend}
                                    disabled={loading}
                                    className="flex-row items-center"
                                >

                                    <ArrowPathIcon
                                        size={17}
                                        color="#2e6f40"
                                    />

                                    <Text className="ml-2 font-semibold text-[#2e6f40]">

                                        Resend Verification Code

                                    </Text>

                                </TouchableOpacity>

                            )}

                        </View>

                    </View>

                    {/* Footer */}

                    <Text className="mt-8 text-center text-xs leading-5 text-[#D5E8DB]">
                        Please do not share your verification code with anyone.
                    </Text>

                </ScrollView>

            </KeyboardAvoidingView>

        </SafeAreaView>

    );

}
