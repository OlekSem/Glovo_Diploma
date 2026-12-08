import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  Text,
  ViewStyle,
} from "react-native";
import { THEME } from "@/constants/theme";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  width?: number;
  style?: StyleProp<ViewStyle>;
}

export default function PrimaryButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  width = THEME.layout.buttonWidth,
  style,
}: PrimaryButtonProps) {
  const [pressed, setPressed] = useState(false);
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        {
          width,
          height: THEME.layout.buttonHeight,
          borderRadius: THEME.layout.buttonRadius,
          backgroundColor: pressed
            ? THEME.colors.primaryPressed
            : THEME.colors.primary,
          opacity: isDisabled ? 0.55 : 1,
          alignItems: "center",
          justifyContent: "center",
          alignSelf: "center",
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={THEME.colors.white} />
      ) : (
        <Text
          style={{
            fontFamily: THEME.fonts.semiBold,
            fontSize: 17,
            lineHeight: 22,
            letterSpacing: -0.41,
            color: THEME.colors.white,
            textAlign: "center",
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
