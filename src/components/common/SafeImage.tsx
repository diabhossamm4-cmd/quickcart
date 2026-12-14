import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import { Image, ImageProps, ImageStyle, StyleProp, View } from "react-native";

interface SafeImageProps extends Omit<ImageProps, "source"> {
  uri?: string | null;
  className?: string;
  style?: StyleProp<ImageStyle>;
  fallbackIconSize?: number;
}

/**
 * Image wrapper with graceful fallback placeholder on missing or broken URLs.
 */
export const SafeImage: React.FC<SafeImageProps> = ({
  uri,
  className = "",
  style,
  fallbackIconSize = 28,
  resizeMode = "cover",
  ...rest
}) => {
  const [hasError, setHasError] = useState(false);

  if (!uri || hasError) {
    return (
      <View
        className={`items-center justify-center bg-gray-100 dark:bg-slate-800 ${className}`}
        style={style}
        accessibilityLabel="Product image placeholder"
      >
        <Feather name="image" size={fallbackIconSize} color="#9CA3AF" />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      className={className}
      style={style}
      resizeMode={resizeMode}
      onError={() => setHasError(true)}
      {...rest}
    />
  );
};
