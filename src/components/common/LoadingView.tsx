import {
    ActivityIndicator,
    Text,
    View,
} from "react-native";

interface Props {
    message?: string;
}

export function LoadingView({
    message = "Loading...",
}: Props) {
    return (
        <View className="flex-1 items-center justify-center bg-transparent">

            <View className="mb-5 h-16 w-16 items-center justify-center rounded-2xl bg-green-100">
                <ActivityIndicator
                    size="large"
                    color="#166534"
                />
            </View>

            <Text className="text-sm font-semibold text-gray-700">
                {message}
            </Text>

            <Text className="mt-1 text-xs text-gray-400">
                Please wait a moment
            </Text>

        </View>
    );
}
