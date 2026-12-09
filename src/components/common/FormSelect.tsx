import { useState } from "react";

import {
    FlatList,
    Modal,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";

import {
    CheckIcon,
    ChevronDownIcon,
} from "react-native-heroicons/outline";

import type { SelectOption } from "@/types/registration";

interface FormSelectProps {
    label: string;
    value: string | number | boolean | undefined | null;
    options: SelectOption<string | number | boolean>[];
    placeholder?: string;
    disabled?: boolean;
    error?: string;
    showLabel?: boolean;
    onChange: (value: string | number | boolean | null) => void;
}

export function FormSelect({
    label,
    value,
    options,
    placeholder = "Select an option",
    disabled = false,
    error,
    showLabel = true,
    onChange,
}: FormSelectProps) {
    const [visible, setVisible] = useState(false);
    const [search, setSearch] = useState("");

    const selected = options.find(
        (option) => String(option.value) === String(value)
    );

    const filtered = options.filter((option) =>
        option.name.toLowerCase().includes(search.trim().toLowerCase())
    );

    const fieldLabel = label.replace(/\s*\*$/, "");

    const openModal = () => {
        if (disabled) return;

        setSearch("");
        setVisible(true);
    };

    const closeModal = () => {
        setVisible(false);
        setSearch("");
    };

    const select = (
        option: SelectOption<string | number | boolean>
    ) => {
        const isSelected = String(option.value) === String(value);

        onChange(isSelected ? null : option.value);
        closeModal();
    };

    return (
        <View className="mb-4">
            {showLabel && (
                <Text className="mb-2 text-sm font-medium text-gray-700">
                    {fieldLabel}
                    {label.trim().endsWith("*") && (
                        <Text className="text-red-500"> *</Text>
                    )}
                </Text>
            )}

            {/* Select Field */}
            <Pressable
                disabled={disabled}
                onPress={openModal}
                className={`
                    min-h-14
                    flex-row
                    items-center
                    justify-between
                    rounded-xl
                    border
                    px-4
                    ${
                        error
                            ? "border-red-500"
                            : "border-gray-300"
                    }
                    ${disabled ? "bg-gray-100" : "bg-white"}
                `}
            >
                <Text
                    numberOfLines={1}
                    className={`
                        flex-1
                        text-base
                        ${
                            selected
                                ? "text-gray-900"
                                : "text-gray-400"
                        }
                    `}
                >
                    {selected?.name ?? placeholder}
                </Text>

                <ChevronDownIcon
                    size={20}
                    color={disabled ? "#9CA3AF" : "#6B7280"}
                    style={{
                        marginLeft: 12,
                        transform: [
                            {
                                rotate: visible ? "180deg" : "0deg",
                            },
                        ],
                    }}
                />
            </Pressable>

            {error ? (
                <Text className="mt-1 text-xs text-red-500">
                    {error}
                </Text>
            ) : null}

            {/* Selection Modal */}
            <Modal
                visible={visible}
                transparent
                animationType="slide"
                onRequestClose={closeModal}
            >
                <Pressable
                    className="flex-1 justify-end bg-black/40"
                    onPress={closeModal}
                >
                    <Pressable
                        onPress={(event) => event.stopPropagation()}
                        className="max-h-[75%] rounded-t-3xl bg-white p-5"
                    >
                        {/* Modal Header */}
                        <View className="mb-4 flex-row items-center justify-between">
                            <Text className="text-lg font-bold text-gray-900">
                                {fieldLabel}
                            </Text>

                            <Pressable
                                onPress={closeModal}
                                className="rounded-lg bg-gray-100 px-4 py-2"
                            >
                                <Text className="font-semibold text-green-700">
                                    Close
                                </Text>
                            </Pressable>
                        </View>

                        {/* Search */}
                        <TextInput
                            value={search}
                            onChangeText={setSearch}
                            placeholder="Search..."
                            placeholderTextColor="#9CA3AF"
                            autoCorrect={false}
                            className="
                                mb-3
                                rounded-xl
                                border
                                border-gray-300
                                bg-gray-50
                                px-4
                                py-3
                                text-gray-900
                            "
                        />

                        {/* Options */}
                        <FlatList
                            data={filtered}
                            keyExtractor={(item) => String(item.value)}
                            keyboardShouldPersistTaps="handled"
                            showsVerticalScrollIndicator={false}
                            renderItem={({ item }) => {
                                const isSelected =
                                    String(item.value) === String(value);

                                return (
                                    <Pressable
                                        onPress={() => select(item)}
                                        className={`
                                            mb-1
                                            flex-row
                                            items-center
                                            justify-between
                                            rounded-xl
                                            px-4
                                            py-4
                                            ${
                                                isSelected
                                                    ? "bg-green-50"
                                                    : "bg-white"
                                            }
                                        `}
                                    >
                                        <Text
                                            className={`
                                                flex-1
                                                text-base
                                                ${
                                                    isSelected
                                                        ? "font-semibold text-green-800"
                                                        : "text-gray-800"
                                                }
                                            `}
                                        >
                                            {item.name}
                                        </Text>

                                        {isSelected && (
                                            <CheckIcon
                                                size={20}
                                                color="#15803D"
                                            />
                                        )}
                                    </Pressable>
                                );
                            }}
                            ListEmptyComponent={
                                <Text className="py-6 text-center text-gray-500">
                                    No options found.
                                </Text>
                            }
                        />
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}
