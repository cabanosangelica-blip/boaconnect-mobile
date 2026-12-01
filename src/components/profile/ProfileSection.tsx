import React, { ReactNode } from "react";

import {
    Text,
    View,
} from "react-native";

import { AppCard } from "@/components/common/AppCard";

interface Props {
    title: string;
    children: ReactNode;
}

export function ProfileSection({
    title,
    children,
}: Props) {
    const sectionChildren = React.Children.map(children, (child) => child);

    return (
        <View className="mb-6">
            <Text className="mb-3 text-lg font-semibold text-gray-800">
                {title}
            </Text>

            <AppCard>
                {sectionChildren}
            </AppCard>
        </View>
    );
}
