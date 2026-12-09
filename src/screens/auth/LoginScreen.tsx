import { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Image,
    Pressable,
    Linking,
} from "react-native";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    EyeIcon,
    EyeSlashIcon,
    LockClosedIcon,
    UserIcon,
} from "react-native-heroicons/outline";

import { useAuth } from "@/hooks/useAuth";

export function LoginScreen() {
    const navigation = useNavigation<any>();
    const { login } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const FORGOT_PASSWORD_URL =
    "https://boaconnect.vercel.app/forgot-password?source=mobile";

    const handleForgotPassword = async () => {
        try {
            await Linking.openURL(FORGOT_PASSWORD_URL);
        } catch {
            Alert.alert(
                "Unable to Open Page",
                "Could not open the password reset page. Please try again.",
            );
        }
    };

    const handleLogin = async () => {
        if (!username.trim()) {
            Alert.alert("Login", "Please enter your username.");
            return;
        }

        if (!password.trim()) {
            Alert.alert("Login", "Please enter your password.");
            return;
        }

        try {
            setLoading(true);

            const response = await login(username, password);

            if (!response.success) {
                Alert.alert("Login Failed", response.message);
                return;
            }

            // RootNavigator automatically switches
            // to authenticated routes.
        } catch (error: any) {
            if (axios.isAxiosError(error)) {
                console.log("LOGIN ERROR:", error.response?.data);
            }

            Alert.alert(
                "Login Failed",
                error?.response?.data?.message ??
                    "Unable to connect to the server.",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-[#2e6f40]">
            <View className="flex-1 justify-center px-6">
                {/* Logo and Branding */}
                <View className="mb-10 items-center">
                    <Image
                        source={require("../../../assets/boaconnect-logo.png")}
                        className="mb-5 h-32 w-32"
                        resizeMode="contain"
                    />

                    <Text className="text-3xl font-extrabold text-white">
                        BOAConnect
                    </Text>

                    <Text className="mt-2 text-center text-sm text-[#D5E8DB]">
                        Barangay services, connected.
                    </Text>
                </View>

                {/* Login Card */}
                <View className="rounded-3xl border border-[#DCE9DF] bg-[#F5F8F5] p-5 shadow-lg">
                    <Text className="mb-1 text-xl font-bold text-[#2e6f40]">
                        Welcome Back!
                    </Text>

                    <Text className="mb-6 text-sm text-gray-500">
                        Sign in to continue to your account.
                    </Text>

                    {/* Username */}
                    <Text className="mb-2 text-sm font-semibold text-gray-700">
                        Username
                    </Text>

                    <View className="mb-5 min-h-14 flex-row items-center rounded-xl border border-[#DCE9DF] bg-white px-4">
                        <UserIcon size={20} color="#2e6f40" />

                        <TextInput
                            value={username}
                            onChangeText={setUsername}
                            placeholder="Enter your username"
                            placeholderTextColor="#9CA3AF"
                            autoCapitalize="none"
                            autoCorrect={false}
                            className="ml-3 flex-1 py-3 text-gray-900"
                        />
                    </View>

                    {/* Password */}
                    <Text className="mb-2 text-sm font-semibold text-gray-700">
                        Password
                    </Text>

                    <View className="mb-6 min-h-14 flex-row items-center rounded-xl border border-[#DCE9DF] bg-white px-4">
                        <LockClosedIcon size={20} color="#2e6f40" />

                        <TextInput
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Enter your password"
                            placeholderTextColor="#9CA3AF"
                            secureTextEntry={!showPassword}
                            autoCapitalize="none"
                            autoCorrect={false}
                            className="ml-3 flex-1 py-3 text-gray-900"
                        />

                        <Pressable
                            onPress={() =>
                                setShowPassword((previous) => !previous)
                            }
                            hitSlop={10}
                        >
                            {showPassword ? (
                                <EyeSlashIcon size={21} color="#164B35" />
                            ) : (
                                <EyeIcon size={21} color="#164B35" />
                            )}
                        </Pressable>
                    </View>

                    {/* Forgot Password */}
                    <View className="mb-5 -mt-3 items-end">
                        <TouchableOpacity
                            onPress={handleForgotPassword}
                            activeOpacity={0.7}
                        >
                            <Text className="text-sm font-semibold text-[#2e6f40]">
                                Forgot Password?
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Sign In */}
                    <TouchableOpacity
                        disabled={loading}
                        onPress={handleLogin}
                        className={`min-h-14 items-center justify-center rounded-xl ${
                            loading ? "bg-[#548b62]" : "bg-[#2e6f40]"
                        }`}
                    >
                        {loading ? (
                            <ActivityIndicator color="white" />
                        ) : (
                            <Text className="text-base font-bold text-white">
                                Sign In
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Registration */}
                <View className="mt-8 items-center">
                    <Text className="text-sm text-[#D5E8DB]">
                        Don't have an account yet?
                    </Text>

                    <TouchableOpacity
                        className="mt-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2"
                        onPress={() => navigation.navigate("Verification")}
                    >
                        <Text className="font-bold text-white">
                            Register as Resident
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}
