import { Feather } from "@expo/vector-icons";
import React from "react";
import { TextInput, TouchableOpacity, View } from "react-native";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = "Search products, brands...",
  onClear,
}) => {
  return (
    <View className="flex-row items-center bg-gray-100 dark:bg-slate-800/80 rounded-2xl px-4 py-2 mx-4 my-2.5 min-h-[44px] border border-transparent dark:border-slate-700/60">
      <Feather name="search" size={18} color="#9CA3AF" />
      <TextInput
        nativeID="quickcart-search"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        accessibilityLabel={placeholder}
        returnKeyType="search"
        className="flex-1 ms-3 text-sm text-gray-900 dark:text-white py-1.5"
      />
      {value.length > 0 && (
        <TouchableOpacity
          onPress={onClear || (() => onChangeText(""))}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          className="p-2 min-w-[44px] min-h-[44px] items-center justify-center -me-2"
        >
          <Feather name="x-circle" size={16} color="#9CA3AF" />
        </TouchableOpacity>
      )}
    </View>
  );
};
