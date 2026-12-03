import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    Text,
    View,
} from "react-native";

export function SplashScreen() {
    const [logoError, setLogoError] = useState(false);

    return (
        <View className="flex-1 items-center justify-center bg-gray-50">

            {/* Application Logo */}
            <View className="h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-green-100">
                {!logoError ? (
                    <Image
                        source={require("@/assets/images/boaconnect-logo.png")}
                        className="h-full w-full"
                        resizeMode="contain"
                        onError={() => setLogoError(true)}
                    />
                ) : (
                    <Text className="text-4xl font-extrabold text-green-800">
                        B
                    </Text>
                )}
            </View>

            {/* Application Name */}
            <Text className="mt-6 text-2xl font-extrabold tracking-wide text-gray-900">
                BOAConnect
            </Text>

            <Text className="mt-2 text-sm text-center pl-20 pr-20 text-gray-500">
                An Integrated Citizen Request and Barangay Service Management System
            </Text>

            {/* Loading Indicator */}
            <View className="mt-10 items-center">
                <ActivityIndicator
                    size="small"
                    color="#166534"
                />

                <Text className="mt-3 text-xs font-medium text-gray-500">
                    Preparing your experience...
                </Text>
            </View>

            {/* Footer */}
            <View className="absolute bottom-10 items-center">
                <Text className="text-xs font-medium text-gray-400">
                    © {new Date().getFullYear()} BOAConnect. All rights reserved.
                </Text>
            </View>

        </View>
    );
}
