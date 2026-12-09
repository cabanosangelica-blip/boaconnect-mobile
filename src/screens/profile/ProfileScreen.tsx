import { useCallback, useEffect, useState } from "react";
import {
    ScrollView,
    Text,
    View,
    Pressable,
    Image,
    ActivityIndicator,
    Alert,
    Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as FileSystem from "expo-file-system/legacy";
import {
    useNavigation,
    useFocusEffect,
} from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";

import { api } from "@/api/client";
import { AppConfig } from "@/config/app";

import {
    PencilSquareIcon,
    UserCircleIcon,
    CheckCircleIcon,
    ClockIcon,
    CameraIcon,
    UsersIcon,
    ChevronRightIcon,
} from "react-native-heroicons/outline";

import { AppHeader } from "@/components/common/AppHeader";
import { ProfileSection } from "@/components/profile/ProfileSection";
import { ProfileInfoRow } from "@/components/profile/ProfileInfoRow";
import { SectorBadge } from "@/components/profile/SectorBadge";

import { useAuth } from "@/hooks/useAuth";

const displayValue = (
    value: string | number | null | undefined
): string => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    return String(value);
};

const displayBoolean = (
    value: boolean | null | undefined
): string => {
    if (value === null || value === undefined) {
        return "—";
    }

    return value ? "Yes" : "No";
};

const displayIncome = (
    value: number | null | undefined
): string => {
    if (value === null || value === undefined) {
        return "—";
    }

    return `₱${Number(value).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

export function ProfileScreen() {
    const navigation = useNavigation<any>();
    const { resident, token, restore } = useAuth();

    const [hasPhoto, setHasPhoto] = useState(
        Boolean(resident?.has_profile_photo)
    );

    const [photoVersion, setPhotoVersion] = useState(Date.now());

    const [profilePhotoUri, setProfilePhotoUri] =
        useState<string | null>(null);

    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [imageViewerVisible, setImageViewerVisible] = useState(false);

    // Refresh resident information whenever this screen receives focus.
    useFocusEffect(
        useCallback(() => {
            let active = true;

            const refreshProfile = async () => {
                try {
                    await restore();

                    if (active) {
                        setPhotoVersion(Date.now());
                    }
                } catch {
                    // Keep the currently available profile if refreshing fails.
                }
            };

            void refreshProfile();

            return () => {
                active = false;
            };
        }, [restore])
    );

    // Keep the photo indicator synchronized with the authenticated resident.
    useEffect(() => {
        setHasPhoto(Boolean(resident?.has_profile_photo));
    }, [resident?.has_profile_photo]);

    useEffect(() => {
        let cancelled = false;

        const loadProfilePhoto = async () => {
            if (!hasPhoto || !token) {
                setProfilePhotoUri(null);
                return;
            }

            try {
                const baseUrl = AppConfig.apiUrl.replace(/\/$/, "");

                const photoUrl =
                    `${baseUrl}/auth/resident/profile/photo?v=${photoVersion}`;

                const cacheDirectory = FileSystem.cacheDirectory;

                if (!cacheDirectory) {
                    throw new Error("Cache directory is unavailable.");
                }

                const destination =
                    `${cacheDirectory}resident-profile-${photoVersion}.jpg`;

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
                    "Failed to load profile photo:",
                    error
                );

                if (!cancelled) {
                    setProfilePhotoUri(null);
                }
            }
        };

        void loadProfilePhoto();

        return () => {
            cancelled = true;
        };
    }, [hasPhoto, token, photoVersion]);

    const handleChangePhoto = async () => {
        try {
            const permission =
                await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permission.granted) {
                Alert.alert(
                    "Permission Required",
                    "Please allow access to your photo library to select a profile photo."
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (result.canceled || !result.assets.length) {
                return;
            }

            const asset = result.assets[0];

            const formData = new FormData();

            formData.append("photo", {
                uri: asset.uri,
                name: asset.fileName ?? "profile-photo.jpg",
                type: asset.mimeType ?? "image/jpeg",
            } as any);

            setUploadingPhoto(true);

            await api.post(
                "/auth/resident/profile/photo",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            setHasPhoto(true);
            setPhotoVersion(Date.now());

            // Refresh the authenticated resident resource.
            await restore();

            Alert.alert(
                "Success",
                "Your profile photo has been updated."
            );
        } catch (error: any) {
            Alert.alert(
                "Upload Failed",
                error.response?.data?.message ??
                    "Unable to upload your profile photo. Please try again."
            );
        } finally {
            setUploadingPhoto(false);
        }
    };

    if (!resident) {
        return (
            <SafeAreaView className="flex-1 bg-gray-50">
                <AppHeader
                    title="My Profile"
                    subtitle="Your resident information"
                    showBack={false}
                />

                <View className="flex-1 items-center justify-center px-8">
                    <UserCircleIcon
                        size={64}
                        color="#9CA3AF"
                    />

                    <Text className="mt-4 text-center text-lg font-semibold text-gray-800">
                        Profile Unavailable
                    </Text>

                    <Text className="mt-2 text-center text-sm leading-6 text-gray-500">
                        No resident information is currently available for
                        this account.
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    const household = resident.household;
    const isVerified = resident.household_id !== null && !!household;

    const photoUrl =
        `${AppConfig.apiUrl.replace(/\/$/, "")}` +
        `/auth/resident/profile/photo?v=${photoVersion}`;
        
    return (
        <SafeAreaView className="flex-1 bg-gray-100">
            
            <ScrollView
                className="flex-1"
                contentContainerStyle={{
                    paddingHorizontal: 16,
                    paddingTop: 12,
                    paddingBottom: 36,
                }}
                showsVerticalScrollIndicator={false}
            >
                
                {/* Social-style Profile Header */}
                <View className="mb-5 overflow-hidden rounded-2xl bg-white">

                    {/* Cover */}
                    <View className="h-36 overflow-hidden bg-green-800">
                        <View className="absolute -right-10 -top-12 h-48 w-48 rounded-full border-[24px] border-green-700/40" />
                        <View className="absolute -bottom-20 -left-8 h-40 w-40 rounded-full bg-green-700/40" />

                        <View className="absolute bottom-4 left-5">
                            <Text className="text-xs font-semibold uppercase tracking-widest text-green-100">
                                BOAConnect
                            </Text>
                            <Text className="mt-1 text-xl font-bold text-white">
                                Resident Profile
                            </Text>
                        </View>
                    </View>

                    {/* Profile Details */}
                    <View className="px-5 pb-5">

                        {/* Avatar */}
                        <View className="-mt-12 flex-row items-end justify-between">
                            <Pressable
                                onPress={() => {
                                    if (profilePhotoUri) {
                                        setImageViewerVisible(true);
                                    } else {
                                        handleChangePhoto();
                                    }
                                }}
                                disabled={uploadingPhoto}
                                className="h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-green-50"
                            >
                                {profilePhotoUri ? (
                                    <Image
                                        key={photoVersion}
                                        source={{ uri: profilePhotoUri }}
                                        className="h-full w-full"
                                        resizeMode="cover"
                                    />
                                ) : (
                                    <UserCircleIcon
                                        size={64}
                                        color="#166534"
                                    />
                                )}

                                {uploadingPhoto && (
                                    <View className="absolute inset-0 items-center justify-center bg-black/50">
                                        <ActivityIndicator color="#FFFFFF" />
                                    </View>
                                )}
                            </Pressable>

                            <Pressable
                                onPress={handleChangePhoto}
                                disabled={uploadingPhoto}
                                className="mb-1 flex-row items-center rounded-full border border-green-200 bg-green-50 px-3 py-2"
                            >
                                <CameraIcon size={15} color="#166534" />
                                <Text className="ml-1.5 text-xs font-semibold text-green-800">
                                    {uploadingPhoto ? "Uploading..." : "Change photo"}
                                </Text>
                            </Pressable>
                        </View>

                        {/* Name and Address */}
                        <Text className="mt-3 text-2xl font-bold text-gray-900">
                            {displayValue(resident.full_name)}
                        </Text>

                        <Text className="mt-1 text-sm text-gray-500">
                            {displayValue(resident.barangay_name)}
                        </Text>

                        {/* Verification Status */}
                        <View className="mt-4 flex-row items-center">
                            {isVerified ? (
                                <CheckCircleIcon size={18} color="#15803D" />
                            ) : (
                                <ClockIcon size={18} color="#D97706" />
                            )}

                            <Text
                                className={`ml-2 text-sm font-semibold ${
                                    isVerified
                                        ? "text-green-700"
                                        : "text-amber-700"
                                }`}
                            >
                                {isVerified
                                    ? "Verified Resident"
                                    : "Pending Household Verification"}
                            </Text>
                        </View>

                        {/* Edit Profile */}
                        <Pressable
                            onPress={() => navigation.navigate("ResidentProfile")}
                            className="mt-5 flex-row items-center justify-center rounded-xl bg-green-800 py-3.5 active:bg-green-900"
                        >
                            <PencilSquareIcon size={18} color="#FFFFFF" />
                            <Text className="ml-2 font-semibold text-white">
                                Edit Profile
                            </Text>
                        </Pressable>

                    </View>
                </View>

                {/* Personal Information */}
                <ProfileSection title="Personal Information">
                    <ProfileInfoRow key="full-name" label="Full Name" value={displayValue(resident.full_name)} />
                    <ProfileInfoRow key="last-name" label="Last Name" value={displayValue(resident.last_name)} />
                    <ProfileInfoRow key="first-name" label="First Name" value={displayValue(resident.first_name)} />
                    <ProfileInfoRow key="middle-name" label="Middle Name" value={displayValue(resident.middle_name)} />
                    <ProfileInfoRow key="extension-name" label="Extension Name" value={displayValue(resident.ext_name)} />
                    <ProfileInfoRow key="date-of-birth" label="Date of Birth" value={displayValue(resident.date_of_birth)} />
                    <ProfileInfoRow key="age" label="Age" value={displayValue(resident.age)} />
                    <ProfileInfoRow key="place-of-birth" label="Place of Birth" value={displayValue(resident.place_of_birth)} />
                    <ProfileInfoRow key="sex" label="Sex" value={displayValue(resident.sex)} />
                    <ProfileInfoRow key="gender" label="Gender" value={displayValue(resident.gender_name)} />

                    {resident.gender_other ? (
                        <ProfileInfoRow
                            key="gender-other"
                            label="Other Gender"
                            value={displayValue(resident.gender_other)}
                        />
                    ) : null}

                    <ProfileInfoRow key="civil-status" label="Civil Status" value={displayValue(resident.civil_status_name)} />
                    <ProfileInfoRow key="nationality" label="Nationality" value={displayValue(resident.nationality_name)} />
                    <ProfileInfoRow key="philsys" label="PhilSys Card Number" value={displayValue(resident.philsys_card_no)} />

                    <ProfileInfoRow
                        key="mother-name-upon-birth"
                        label="Residence of Mother Upon Birth"
                        value={displayValue(resident.res_mother_upon_birth)}
                    />

                    <ProfileInfoRow key="pregnant-woman" label="Pregnant Woman" value={displayBoolean(resident.pregnant_woman)} />
                </ProfileSection>

                {/* Contact Information */}
                <ProfileSection title="Contact Information">
                    <ProfileInfoRow key="mobile" label="Mobile Number" value={displayValue(resident.mobile_no)} />
                    <ProfileInfoRow key="telephone" label="Telephone Number" value={displayValue(resident.tel_no)} />
                    <ProfileInfoRow key="email" label="Email Address" value={displayValue(resident.email_address)} />
                </ProfileSection>

                {/* Residential Address */}
                <ProfileSection title="Residential Address">
                    <ProfileInfoRow key="region" label="Region" value={displayValue(resident.region_name)} />
                    <ProfileInfoRow key="province" label="Province" value={displayValue(resident.province_name)} />
                    <ProfileInfoRow key="city" label="City / Municipality" value={displayValue(resident.city_name)} />
                    <ProfileInfoRow key="barangay" label="Barangay" value={displayValue(resident.barangay_name)} />
                    <ProfileInfoRow key="sitio-purok" label="Sitio / Purok" value={displayValue(resident.sitio_purok)} />
                    <ProfileInfoRow key="house-number" label="House Number" value={displayValue(resident.house_no)} />
                    <ProfileInfoRow key="street" label="Street" value={displayValue(resident.street_name)} />
                    <ProfileInfoRow key="subdivision" label="Subdivision" value={displayValue(resident.subdivision)} />
                    <ProfileInfoRow key="zip-code" label="ZIP Code" value={displayValue(resident.zip_code)} />
                </ProfileSection>

                {/* Other Personal Details */}
                <ProfileSection title="Other Personal Details">
                    <ProfileInfoRow key="blood-type" label="Blood Type" value={displayValue(resident.blood_type)} />
                    <ProfileInfoRow key="height" label="Height" value={resident.height != null ? `${resident.height} cm` : "—"} />
                    <ProfileInfoRow key="weight" label="Weight" value={resident.weight != null ? `${resident.weight} kg` : "—"} />
                    <ProfileInfoRow key="complexion" label="Complexion" value={displayValue(resident.complexion_name)} />
                    <ProfileInfoRow key="ethnicity" label="Ethnicity" value={displayValue(resident.ethnicity_name)} />
                    <ProfileInfoRow key="religion" label="Religion" value={displayValue(resident.religion_name)} />
                </ProfileSection>

                {/* Education and Employment */}
                <ProfileSection title="Education and Employment">
                    <ProfileInfoRow key="education" label="Highest Educational Attainment" value={displayValue(resident.highest_educ_attainment_name)} />
                    <ProfileInfoRow key="profession" label="Profession / Occupation" value={displayValue(resident.profession_occupation)} />
                    <ProfileInfoRow key="source-income" label="Source of Income" value={displayValue(resident.source_of_income_name)} />
                    <ProfileInfoRow key="other-source-income" label="Other Source of Income" value={displayValue(resident.source_of_income_other)} />
                    <ProfileInfoRow key="monthly-income" label="Monthly Income" value={displayIncome(resident.monthly_income)} />
                </ProfileSection>

                {/* Voter Information */}
                <ProfileSection title="Voter Information">
                    <ProfileInfoRow key="registered-voter" label="Registered Voter" value={displayBoolean(resident.registered_voter)} />
                    <ProfileInfoRow key="resident-voter" label="Resident Voter" value={displayBoolean(resident.resident_voter)} />
                    <ProfileInfoRow key="last-voted-year" label="Last Voted Year" value={displayValue(resident.last_voted_yr)} />
                </ProfileSection>

                {/* Family Information */}
                <ProfileSection title="Family Information">
                    <ProfileInfoRow key="mother-first-name" label="Mother's First Name" value={displayValue(resident.mother_fname)} />
                    <ProfileInfoRow key="mother-middle-name" label="Mother's Middle Name" value={displayValue(resident.mother_midname)} />
                    <ProfileInfoRow key="mother-last-name" label="Mother's Last Name" value={displayValue(resident.mother_lname)} />
                </ProfileSection>

                {/* Government Assistance */}
                <ProfileSection title="Government Assistance">
                    <ProfileInfoRow key="assistance-program" label="Government Assistance Program" value={displayValue(resident.govt_asst_progam_name)} />
                    <ProfileInfoRow key="other-assistance-program" label="Other Assistance Program" value={displayValue(resident.govt_asst_progam_other)} />
                </ProfileSection>

                {/* Resident Sectors */}
                <ProfileSection title="Resident Sectors">
                    <View className="flex-row flex-wrap">
                        {resident.sectors?.length ? (
                            resident.sectors.map((sector) => (
                                <SectorBadge
                                    key={sector.sector_id}
                                    name={sector.sector_name}
                                />
                            ))
                        ) : (
                            <Text>No sectors available.</Text>
                        )}
                    </View>
                </ProfileSection>

                {/* Household Information */}
                <ProfileSection title="Household Information">
                    {!isVerified ? (
                        <View className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <View className="flex-row items-center">
                                <ClockIcon size={20} color="#B45309" />

                                <Text className="ml-2 font-semibold text-amber-800">
                                    Pending Household Verification
                                </Text>
                            </View>

                            <Text className="mt-2 text-sm leading-6 text-amber-700">
                                Your resident account is awaiting verification
                                and household assignment by the Barangay
                                Secretary. Household information will become
                                available once your account has been verified.
                            </Text>
                        </View>
                    ) : (
                        <>
                            <ProfileInfoRow key="household-number" label="Household Number" value={displayValue(household.household_no)} />
                            <ProfileInfoRow key="household-name" label="Household Name" value={displayValue(household.household_name)} />
                            <ProfileInfoRow key="household-head" label="Household Head" value={displayBoolean(resident.is_household_head)} />
                            <ProfileInfoRow key="relationship" label="Relationship to Household Head" value={displayValue(resident.relationship_to_hh_head_name)} />
                            <ProfileInfoRow key="household-type" label="Household Type" value={displayValue(household.household_type_name)} />
                            <ProfileInfoRow key="other-household-type" label="Other Household Type" value={displayValue(household.household_type_other)} />
                            <ProfileInfoRow key="tenure-status" label="Tenure Status" value={displayValue(household.tenure_status_name)} />
                            <ProfileInfoRow key="other-tenure-status" label="Other Tenure Status" value={displayValue(household.tenure_status_other)} />
                            <ProfileInfoRow key="household-unit" label="Household Unit" value={displayValue(household.household_unit_name)} />
                            <ProfileInfoRow key="other-household-unit" label="Other Household Unit" value={displayValue(household.household_unit_other)} />
                            <ProfileInfoRow key="household-address" label="Household Address" value={displayValue(household.complete_address)} />
                            <ProfileInfoRow key="household-sitio" label="Household Sitio / Purok" value={displayValue(household.sitio_purok)} />
                            <ProfileInfoRow key="number-of-families" label="Number of Families" value={displayValue(household.no_of_family)} />
                            <ProfileInfoRow key="household-members" label="Number of Household Members" value={displayValue(household.no_of_hh_member)} />
                            <ProfileInfoRow key="migrants" label="Number of Migrants" value={displayValue(household.no_of_migrant)} />
                            <ProfileInfoRow key="household-income" label="Household Monthly Income" value={displayIncome(household.monthly_income)} />
                        </>
                    )}
                </ProfileSection>

                {isVerified && (
                    <Pressable
                        onPress={() => navigation.navigate("Household")}
                        className="mb-5 flex-row items-center rounded-2xl border border-green-800 bg-green-800 p-4 active:bg-green-900"
                    >
                        <View className="h-12 w-12 items-center justify-center rounded-xl bg-green-700">
                            <UsersIcon
                                size={26}
                                color="#FFFFFF"
                            />
                        </View>

                        <View className="ml-3 flex-1">
                            <Text className="text-base font-bold text-white">
                                My Household
                            </Text>

                            <Text className="mt-1 text-xs text-green-100">
                                View and manage your household members
                            </Text>
                        </View>

                        <ChevronRightIcon
                            size={21}
                            color="#FFFFFF"
                        />
                    </Pressable>
                )}

            </ScrollView>

            <Modal
                visible={imageViewerVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setImageViewerVisible(false)}
            >
                <View className="flex-1 items-center justify-center bg-black">
                    {/* Close Button */}
                    <Pressable
                        onPress={() => setImageViewerVisible(false)}
                        className="absolute right-5 top-12 z-10 h-11 w-11 items-center justify-center rounded-full bg-white/20"
                    >
                        <Text className="text-3xl font-light text-white">
                            ×
                        </Text>
                    </Pressable>

                    {/* Full Profile Photo */}
                    {profilePhotoUri && (
                        <Image
                            source={{ uri: profilePhotoUri }}
                            className="h-full w-full"
                            resizeMode="contain"
                        />
                    )}
                </View>
            </Modal>
        </SafeAreaView>
    );
}