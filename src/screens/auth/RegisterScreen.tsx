import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from "react-native";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
    ClockIcon,
    EyeIcon,
    EyeSlashIcon,
    ShieldCheckIcon,
} from "react-native-heroicons/outline";

import { CheckCircleIcon } from "react-native-heroicons/solid";

import { AuthService } from "@/services/auth.service";
import { PrivacyNoticeService } from "@/services/PrivacyNoticeService";
import { useAuth } from "@/hooks/useAuth";
import { ResidentRegistrationForm } from "@/components/resident-registration/ResidentRegistrationForm";
import { FormSelect } from "@/components/common/FormSelect";
import { useRegistrationOptions } from "@/hooks/useRegistrationOptions";

import {
    initialResidentRegistrationForm,
    type ResidentRegistrationFormData,
} from "@/utils/residentRegistrationForm";

import type {
    RegisterResidentPayload,
    SelectOption,
} from "@/types/registration";

import type {
    ResidentMatchPayload,
    ResidentLinkPayload,
    ResidentContactUpdatePayload,
} from "@/types/auth";

interface RegisterRouteParams {
    verification_token: string;
    expires_at: string;
    recipient: string;
    channel: "email" | "sms";
    purpose: string;

    contact_verification_token?: string;
    contact_type?: "email" | "mobile";
    requested_contact?: string;
    match_form?: MatchFormData;
}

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

const initialMatchForm: MatchFormData = {
    region_id: 0,
    province_id: 0,
    city_id: 0,
    barangay_id: 0,
    household_no: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    ext_name: "",
    date_of_birth: "",
    sex: "",
};

function formatDate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function RegisterScreen() {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();

    const {
        verification_token,
        expires_at,
        recipient,
        channel,
        purpose,
        contact_verification_token,
        contact_type,
        requested_contact,
        match_form,
    } = route.params as RegisterRouteParams;

    const { initializeSession } = useAuth();

    const isEmailVerification = channel === "email";

    const [stage, setStage] = useState<
        "matching" | "linking" | "registration"
    >("matching");

    const [matchForm, setMatchForm] =
        useState<MatchFormData>(initialMatchForm);

    const [matchMessage, setMatchMessage] = useState("");

    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] =
        useState(false);

    const [loading, setLoading] = useState(false);
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    const [contactUpdateEligible, setContactUpdateEligible] = useState(false);
    const [contactType, setContactType] = useState<"email" | "mobile">("email");
    const [requestedContact, setRequestedContact] = useState("");
    const [contactUpdateLoading, setContactUpdateLoading] = useState(false);

    const normalizedCurrentContact =
        contactType === "email"
            ? requestedContact.trim().toLowerCase()
            : requestedContact.trim().replace(/[\s\-()]+/g, "").replace(/^09/, "+639");

    const contactIsVerified =
        Boolean(contact_verification_token) &&
        contact_type === contactType &&
        requested_contact === normalizedCurrentContact;

    const {
        regions,
        provinces,
        cities,
        barangays,
        options,
        loading: loadingOptions,
        error: optionsError,
    } = useRegistrationOptions(
        matchForm.region_id || undefined,
        matchForm.province_id || undefined,
        matchForm.city_id || undefined,
    );

    const initialValues = useMemo(
        () => ({
            ...initialResidentRegistrationForm,
            first_name: matchForm.first_name,
            middle_name: matchForm.middle_name,
            last_name: matchForm.last_name,
            ext_name: matchForm.ext_name,
            date_of_birth: matchForm.date_of_birth,
            sex: matchForm.sex,
            region_id: matchForm.region_id,
            province_id: matchForm.province_id,
            city_id: matchForm.city_id,
            barangay_id: matchForm.barangay_id,
            email_address: isEmailVerification
                ? recipient
                : initialResidentRegistrationForm.email_address,
        }),
        [matchForm, isEmailVerification, recipient],
    );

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

    useEffect(() => {
        if (
            contact_verification_token &&
            contact_type &&
            requested_contact
        ) {
            setContactType(contact_type);
            setRequestedContact(requested_contact);

            if (match_form) {
                setMatchForm(match_form);
            }
        }
    }, [
        contact_verification_token,
        contact_type,
        requested_contact,
        match_form,
    ]);

    useEffect(() => {
        if (contact_verification_token && match_form) {
            setContactUpdateEligible(true);
        }
    }, [contact_verification_token, match_form]);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remaining,
        ).padStart(2, "0")}`;
    };

    const setMatchField = <K extends keyof MatchFormData>(
        key: K,
        value: MatchFormData[K],
    ) => {
        setMatchForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const handleRegionChange = (
        value: string | number | boolean,
    ) => {
        setMatchForm((previous) => ({
            ...previous,
            region_id: Number(value),
            province_id: 0,
            city_id: 0,
            barangay_id: 0,
        }));
    };

    const handleProvinceChange = (
        value: string | number | boolean,
    ) => {
        setMatchForm((previous) => ({
            ...previous,
            province_id: Number(value),
            city_id: 0,
            barangay_id: 0,
        }));
    };

    const handleCityChange = (
        value: string | number | boolean,
    ) => {
        setMatchForm((previous) => ({
            ...previous,
            city_id: Number(value),
            barangay_id: 0,
        }));
    };

    const validateVerification = () => {
        if (!verification_token) {
            Alert.alert(
                "Verification Required",
                "Your verification session is invalid. Please verify your account again.",
            );
            return false;
        }

        if (remainingSeconds <= 0) {
            Alert.alert(
                "Verification Expired",
                "Your verification code has expired. Please verify your account again.",
            );
            return false;
        }

        return true;
    };

    const validatePassword = () => {
        if (!password.trim()) {
            Alert.alert("Required", "Please enter your password.");
            return false;
        }

        if (password.length < 8) {
            Alert.alert(
                "Invalid Password",
                "Your password must be at least 8 characters long.",
            );
            return false;
        }

        if (password !== passwordConfirmation) {
            Alert.alert(
                "Password Mismatch",
                "Your password confirmation does not match.",
            );
            return false;
        }

        return true;
    };

    const buildMatchPayload = (): ResidentMatchPayload => ({
        verification_token,
        barangay_id: matchForm.barangay_id,
        household_no: matchForm.household_no.trim(),
        first_name: matchForm.first_name.trim(),
        middle_name: matchForm.middle_name.trim() || null,
        last_name: matchForm.last_name.trim(),
        ext_name: matchForm.ext_name.trim() || null,
        date_of_birth: matchForm.date_of_birth,
        sex: matchForm.sex as "male" | "female",
    });

    const handleMatchResident = async () => {
        if (!validateVerification()) {
            return;
        }

        if (
            !matchForm.region_id ||
            !matchForm.province_id ||
            !matchForm.city_id ||
            !matchForm.barangay_id
        ) {
            Alert.alert(
                "Required Information",
                "Please select your complete barangay address.",
            );
            return;
        }

        if (!matchForm.household_no.trim()) {
            Alert.alert(
                "Required Information",
                "Please enter your official household number.",
            );
            return;
        }

        if (!matchForm.first_name.trim() || !matchForm.last_name.trim()) {
            Alert.alert(
                "Required Information",
                "Please enter your first name and last name.",
            );
            return;
        }

        if (!matchForm.date_of_birth) {
            Alert.alert(
                "Required Information",
                "Please select your date of birth.",
            );
            return;
        }

        if (!matchForm.sex) {
            Alert.alert(
                "Required Information",
                "Please select your sex.",
            );
            return;
        }

        setLoading(true);
        setMatchMessage("");

        try {
            const response = await AuthService.matchResident(
                buildMatchPayload(),
            );
            // console.log("RESIDENT MATCH RESPONSE:", JSON.stringify(response, null, 2));

            switch (response.result) {
                case "matched":
                    setContactUpdateEligible(false);

                    if (!response.resident) {
                        throw new Error(
                            "The resident record was not returned. Please try again.",
                        );
                    }

                    setStage("linking");
                    break;

                case "not_found":
                    setContactUpdateEligible(false);
                    setMatchMessage(
                        response.message ||
                            "No existing resident record was found. You may continue with new resident registration.",
                    );
                    setStage("registration");
                    break;

                case "for_verification":
                    setContactUpdateEligible(
                        response.reason === "contact_mismatch" &&
                        response.resident !== null
                    );

                    setMatchMessage(response.message);
                    break;

                case "already_registered":
                case "invalid_token":
                case "token_expired":
                case "token_already_used":
                    setContactUpdateEligible(false);
                    setMatchMessage(response.message);
                    break;

                default:
                    throw new Error(
                        response.message || "Unable to verify your resident record.",
                    );
            }
        } catch (error: any) {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                "Unable to check your resident record.";

            Alert.alert("Resident Verification", message);
        } finally {
            setLoading(false);
        }
    };

    const handleStartContactUpdate = async () => {
        // console.log("CONTACT UPDATE HANDLER STARTED");

        if (!validateVerification()) {
            // console.log("Original registration verification is invalid or expired.");
            return;
        }

        const value = requestedContact.trim();

        if (!value) {
            Alert.alert(
                "Required Information",
                `Please enter your new ${contactType === "email" ? "email address" : "mobile number"}.`,
            );
            return;
        }

        const normalizedContact =
            contactType === "email"
                ? value.toLowerCase()
                : value.replace(/[\s\-()]+/g, "");

        if (
            contactType === "email" &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedContact)
        ) {
            Alert.alert("Invalid Email", "Please enter a valid email address.");
            return;
        }

        if (
            contactType === "mobile" &&
            !/^(\+639|09)\d{9}$/.test(normalizedContact)
        ) {
            Alert.alert(
                "Invalid Mobile Number",
                "Please enter a valid Philippine mobile number.",
            );
            return;
        }

        const normalizedRecipient =
            contactType === "mobile" && normalizedContact.startsWith("09")
                ? `+63${normalizedContact.slice(1)}`
                : normalizedContact;

        const verificationChannel =
            contactType === "email" ? "email" : "sms";

        const verificationPurpose =
            contactType === "email" ? "change_email" : "change_mobile";

        try {
            setContactUpdateLoading(true);

            // console.log("ACCEPTING PRIVACY NOTICE");

            const acceptanceResponse =
                await PrivacyNoticeService.acceptNotice({
                    recipient: normalizedRecipient,
                    channel: verificationChannel,
                    accepted: true,
                });

            const acceptanceToken =
                acceptanceResponse.data.acceptance_token;

            // console.log("PRIVACY NOTICE ACCEPTED:", !!acceptanceToken);

            if (!acceptanceToken) {
                throw new Error(
                    "Unable to confirm privacy notice acknowledgment.",
                );
            }

            // console.log("SENDING CONTACT VERIFICATION");

            const verificationResponse =
                await AuthService.sendVerification({
                    recipient: normalizedRecipient,
                    channel: verificationChannel,
                    purpose: verificationPurpose,
                    acceptance_token: acceptanceToken,
                });

            // console.log("CONTACT VERIFICATION SENT");

            const returnParams = {
                verification_token,
                expires_at,
                recipient,
                channel,
                purpose,
                contact_type: contactType,
                requested_contact: normalizedRecipient,
                match_form: matchForm,
            };

            // console.log("NAVIGATING TO CONTACT OTP:", returnParams);

            navigation.navigate("OtpVerification", {
                recipient: normalizedRecipient,
                channel: verificationChannel,
                purpose: verificationPurpose,
                resend_after: verificationResponse.resend_after,
                expires_in: verificationResponse.expires_in,
                acceptance_token: acceptanceToken,
                return_to_register: returnParams,
            });
        } catch (error: any) {
            // console.log(
            //     "CONTACT UPDATE ERROR:",
            //     error?.response?.data ?? error?.message ?? error,
            // );

            Alert.alert(
                "Unable to Send Verification Code",
                error?.response?.data?.message ||
                    error?.message ||
                    "Unable to send a verification code to your new contact information.",
            );
        } finally {
            setContactUpdateLoading(false);
        }
    };

    const handleSubmitContactUpdate = async () => {
        if (!validateVerification()) {
            return;
        }

        if (!contactIsVerified) {
            Alert.alert(
                "Verification Required",
                "Please verify your proposed contact information first.",
            );
            return;
        }

        try {
            setLoading(true);

            const payload: ResidentContactUpdatePayload = {
                ...buildMatchPayload(),
                contact_verification_token: contact_verification_token!,
                contact_type: contactType,
                requested_contact: requestedContact.trim(),
            };

            const response = await AuthService.submitContactUpdateRequest(payload);

            if (!response.success) {
                throw new Error(
                    response.message || "Unable to submit your correction request.",
                );
            }

            setContactUpdateEligible(false);

            Alert.alert(
                "Request Submitted",
                response.message ||
                    "Your contact-correction request has been submitted. Please wait for the Secretary to review it.",
                [
                    {
                        text: "OK",
                        onPress: () => navigation.navigate("Login"),
                    },
                ],
                { cancelable: false },
            );
        } catch (error: any) {
            Alert.alert(
                "Contact Correction Failed",
                error?.response?.data?.message ||
                    error?.message ||
                    "Unable to submit your contact-correction request.",
            );
        } finally {
            setLoading(false);
        }
    };

    const handleLinkResident = async () => {
        if (!validateVerification() || !validatePassword()) {
            return;
        }

        setLoading(true);

        try {
            const payload: ResidentLinkPayload = {
                ...buildMatchPayload(),
                password,
                password_confirmation: passwordConfirmation,
            };

            const response = await AuthService.linkResident(payload);

            if (!response.success || !response.data) {
                throw new Error(
                    response.message || "Unable to link your resident record.",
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
                "Unable to link your resident record.";

            Alert.alert("Account Linking Failed", message);
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (
        form: ResidentRegistrationFormData,
    ) => {
        if (!validateVerification() || !validatePassword()) {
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

    const accountSecurityFields = (
        <View className="mb-6 rounded-2xl border border-green-100 bg-white p-4">
            <View className="mb-4 flex-row items-center">
                <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                    <ShieldCheckIcon size={22} color="#166534" />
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
                Use at least 8 characters. Choose a password that is
                difficult for others to guess.
            </Text>
        </View>
    );

    const renderMatchForm = () => (
        <ScrollView
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <View className="px-5 pt-5">
                <Text className="text-lg font-bold text-gray-900">
                    Check Your Resident Record
                </Text>

                <Text className="mt-2 text-sm leading-6 text-gray-600">
                    Before creating a new record, let's check whether
                    you are already registered in the barangay records.
                    Enter your information as it appears in your
                    existing resident record.
                </Text>
            </View>

            <View className="flex-1 px-5 pt-5">
                <View className="mb-6 rounded-2xl border border-gray-200 bg-white p-4">
                    <Text className="mb-4 text-lg font-bold text-green-800">
                        Barangay Information
                    </Text>

                    <FormSelect
                        label="Region *"
                        value={matchForm.region_id || ""}
                        options={regions}
                        onChange={handleRegionChange}
                    />

                    <FormSelect
                        label="Province *"
                        value={matchForm.province_id || ""}
                        options={provinces}
                        disabled={!matchForm.region_id}
                        onChange={handleProvinceChange}
                    />

                    <FormSelect
                        label="City / Municipality *"
                        value={matchForm.city_id || ""}
                        options={cities}
                        disabled={!matchForm.province_id}
                        onChange={handleCityChange}
                    />

                    <FormSelect
                        label="Barangay *"
                        value={matchForm.barangay_id || ""}
                        options={barangays}
                        disabled={!matchForm.city_id}
                        onChange={(value) =>
                            setMatchField("barangay_id", Number(value))
                        }
                    />

                    <Text className="mb-2 text-sm font-medium text-gray-700">
                        Official Household Number *
                    </Text>

                    <TextInput
                        value={matchForm.household_no}
                        onChangeText={(value) =>
                            setMatchField("household_no", value)
                        }
                        placeholder="Enter your official household number"
                        placeholderTextColor="#9CA3AF"
                        autoCapitalize="characters"
                        className="mb-2 min-h-12 rounded-xl border border-gray-300 bg-white px-4 text-gray-900"
                    />

                    <Text className="text-xs leading-5 text-gray-500">
                        Enter the household number assigned by the
                        Barangay Secretary, not a proposed or requested
                        household number.
                    </Text>
                </View>

                <View className="mb-6 rounded-2xl border border-gray-200 bg-white p-4">
                    <Text className="mb-4 text-lg font-bold text-green-800">
                        Personal Information
                    </Text>

                    {[
                        {
                            label: "First Name *",
                            key: "first_name" as const,
                        },
                        {
                            label: "Middle Name",
                            key: "middle_name" as const,
                        },
                        {
                            label: "Last Name *",
                            key: "last_name" as const,
                        },
                        {
                            label: "Extension Name",
                            key: "ext_name" as const,
                        },
                    ].map((field) => (
                        <View key={field.key} className="mb-4">
                            <Text className="mb-2 text-sm font-medium text-gray-700">
                                {field.label}
                            </Text>

                            <TextInput
                                value={matchForm[field.key]}
                                onChangeText={(value) =>
                                    setMatchField(field.key, value)
                                }
                                placeholder={field.label}
                                placeholderTextColor="#9CA3AF"
                                autoCapitalize="words"
                                className="min-h-12 rounded-xl border border-gray-300 bg-white px-4 text-gray-900"
                            />
                        </View>
                    ))}

                    <Text className="mb-2 text-sm font-medium text-gray-700">
                        Date of Birth *
                    </Text>

                    <Pressable
                        onPress={() => {
                            const initialDate = matchForm.date_of_birth
                                ? (() => {
                                      const [year, month, day] =
                                          matchForm.date_of_birth
                                              .split("-")
                                              .map(Number);

                                      return new Date(
                                          year,
                                          month - 1,
                                          day,
                                      );
                                  })()
                                : new Date(2000, 0, 1);

                            DateTimePickerAndroid.open({
                                value: initialDate,
                                mode: "date",
                                display: "calendar",
                                minimumDate: new Date(1900, 0, 1),
                                maximumDate: new Date(),
                                onValueChange: (event, selectedDate) => {
                                    if (selectedDate) {
                                        setMatchField(
                                            "date_of_birth",
                                            formatDate(selectedDate),
                                        );
                                    }
                                },
                            });
                        }}
                        className="mb-4 min-h-12 justify-center rounded-xl border border-gray-300 bg-white px-4"
                    >
                        <Text
                            className={
                                matchForm.date_of_birth
                                    ? "text-gray-900"
                                    : "text-gray-400"
                            }
                        >
                            {matchForm.date_of_birth ||
                                "Select date of birth"}
                        </Text>
                    </Pressable>

                    <FormSelect
                        label="Sex *"
                        value={matchForm.sex}
                        options={
                            (options?.sex ?? []) as SelectOption<string>[]
                        }
                        onChange={(value) =>
                            setMatchField("sex", String(value))
                        }
                    />
                </View>

                {matchMessage !== "" && (
                    <View className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <Text className="text-sm leading-6 text-amber-900">
                            {matchMessage}
                        </Text>
                    </View>
                )}
                
                {contactUpdateEligible && (
                    <View className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                        <Text className="text-base font-bold text-amber-900">
                            Contact Information Does Not Match
                        </Text>

                        <Text className="mt-2 text-sm leading-6 text-amber-800">
                            We found a resident record matching your information, but
                            its registered contact information is different. You may
                            request a correction after verifying your new contact.
                        </Text>

                        {!contactIsVerified ? (
                            <>
                                <Text className="mb-2 mt-4 text-sm font-semibold text-gray-700">
                                    Contact Information to Correct
                                </Text>

                                <View className="mb-3 flex-row rounded-xl bg-white p-1">
                                    <Pressable
                                        onPress={() => {
                                            setContactType("email");
                                            setRequestedContact("");
                                        }}
                                        className={`flex-1 rounded-lg py-3 ${
                                            contactType === "email"
                                                ? "bg-green-800"
                                                : "bg-white"
                                        }`}
                                    >
                                        <Text
                                            className={`text-center text-sm font-semibold ${
                                                contactType === "email"
                                                    ? "text-white"
                                                    : "text-gray-600"
                                            }`}
                                        >
                                            Email
                                        </Text>
                                    </Pressable>

                                    <Pressable
                                        onPress={() => {
                                            setContactType("mobile");
                                            setRequestedContact("");
                                        }}
                                        className={`flex-1 rounded-lg py-3 ${
                                            contactType === "mobile"
                                                ? "bg-green-800"
                                                : "bg-white"
                                        }`}
                                    >
                                        <Text
                                            className={`text-center text-sm font-semibold ${
                                                contactType === "mobile"
                                                    ? "text-white"
                                                    : "text-gray-600"
                                            }`}
                                        >
                                            Mobile Number
                                        </Text>
                                    </Pressable>
                                </View>

                                <TextInput
                                    value={requestedContact}
                                    onChangeText={setRequestedContact}
                                    placeholder={
                                        contactType === "email"
                                            ? "Enter your new email address"
                                            : "Enter your new mobile number"
                                    }
                                    placeholderTextColor="#9CA3AF"
                                    keyboardType={
                                        contactType === "email"
                                            ? "email-address"
                                            : "phone-pad"
                                    }
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    className="min-h-12 rounded-xl border border-gray-300 bg-white px-4 text-gray-900"
                                />

                                <Pressable
                                    onPress={handleStartContactUpdate}
                                    disabled={contactUpdateLoading || loading}
                                    style={{
                                        minHeight: 48,
                                        marginTop: 16,
                                        backgroundColor: "#92400E",
                                        borderRadius: 12,
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    {contactUpdateLoading ? (
                                        <ActivityIndicator color="#FFFFFF" />
                                    ) : (
                                        <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                                            Verify New Contact
                                        </Text>
                                    )}
                                </Pressable>
                            </>
                        ) : (
                            <View className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
                                <View className="mb-3 flex-row items-center">
                                    <CheckCircleIcon size={21} color="#15803D" />

                                    <Text className="ml-2 font-semibold text-green-800">
                                        New contact information verified
                                    </Text>
                                </View>

                                <Text className="mb-1 text-xs font-semibold uppercase text-gray-500">
                                    Verified {contactType === "email" ? "Email Address" : "Mobile Number"}
                                </Text>

                                <Text className="text-base font-bold text-gray-900">
                                    {requestedContact}
                                </Text>

                                <Text className="mt-3 text-sm leading-5 text-green-800">
                                    This is the contact information that will be submitted
                                    for correction.
                                </Text>
                            </View>
                        )}

                        <Text className="mt-3 text-xs leading-5 text-amber-800">
                            Verifying your new contact does not automatically change
                            your resident record. Your request must first be reviewed
                            and approved by the Barangay Secretary.
                        </Text>
                    </View>
                )}

                {!contactUpdateEligible || contactIsVerified ? (
                    <Pressable
                        onPress={
                            contactIsVerified
                                ? handleSubmitContactUpdate
                                : handleMatchResident
                        }
                        disabled={loading || loadingOptions || remainingSeconds <= 0}
                        className={`mb-8 min-h-14 items-center justify-center rounded-xl ${
                            loading || loadingOptions || remainingSeconds <= 0
                                ? "bg-green-400"
                                : contactIsVerified
                                ? "bg-green-800"
                                : "bg-green-800"
                        }`}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text className="font-bold text-white">
                                {contactIsVerified
                                    ? "Submit Contact Correction Request"
                                    : "Check Resident Record"}
                            </Text>
                        )}
                    </Pressable>
                ) : null}
            </View>
        </ScrollView>
    );

    const renderLinkForm = () => (
        <ScrollView
            className="flex-1"
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
        >
            <View className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-5">
                <View className="mb-3 flex-row items-center">
                    <ShieldCheckIcon size={25} color="#166534" />

                    <Text className="ml-2 text-lg font-bold text-green-900">
                        Resident Record Found
                    </Text>
                </View>

                <Text className="text-sm leading-6 text-green-800">
                    Your information matched an existing barangay
                    resident record. You can now create your BOAConnect
                    account and link it to that record.
                </Text>
            </View>

            {accountSecurityFields}

            <Pressable
                onPress={handleLinkResident}
                disabled={loading || remainingSeconds <= 0}
                className={`mb-5 min-h-14 items-center justify-center rounded-xl ${
                    loading || remainingSeconds <= 0
                        ? "bg-green-400"
                        : "bg-green-800"
                }`}
            >
                {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text className="font-bold text-white">
                        Create Account
                    </Text>
                )}
            </Pressable>

            <Pressable
                onPress={() => {
                    setStage("matching");
                    setPassword("");
                    setPasswordConfirmation("");
                }}
                disabled={loading}
                className="mb-8 min-h-12 items-center justify-center"
            >
                <Text className="font-semibold text-green-800">
                    Back to Resident Information
                </Text>
            </Pressable>
        </ScrollView>
    );

    const renderRegistrationForm = () => (
        <View className="flex-1">
            {matchMessage !== "" && (
                <View className="mx-5 mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4">
                    <Text className="text-sm leading-6 text-blue-900">
                        {matchMessage}
                    </Text>
                </View>
            )}

            <View className="flex-1">
                <ResidentRegistrationForm
                    initialValues={initialValues}
                    emailEditable={!isEmailVerification}
                    loading={loading}
                    submitLabel="Complete Registration"
                    onSubmit={handleRegister}
                    footer={accountSecurityFields}
                />
            </View>

            <Pressable
                onPress={() => {
                    setStage("matching");
                    setMatchMessage("");
                }}
                disabled={loading}
                className="border-t border-gray-200 bg-white py-3"
            >
                <Text className="text-center font-semibold text-green-800">
                    Back to Resident Record Check
                </Text>
            </Pressable>
        </View>
    );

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
                    {stage === "matching"
                        ? "Check whether you already have a resident record before creating your account."
                        : stage === "linking"
                          ? "Your existing resident record has been found."
                          : "Complete your resident information to finish your registration and access BOAConnect services."}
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

            {/* Current Registration Stage */}
            {stage === "matching" && renderMatchForm()}
            {stage === "linking" && renderLinkForm()}
            {stage === "registration" && renderRegistrationForm()}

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
                            Processing your account
                        </Text>

                        <Text className="mt-1 text-center text-sm text-gray-500">
                            Please wait while we process your request.
                        </Text>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
}
