import React, { useState } from "react";
import {
  StyleProp,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "@/constants/theme";

export type AuthInputRef = React.ComponentRef<typeof TextInput>;

interface AuthInputProps extends TextInputProps {
  label: string;
  error?: string;
  rightElement?: React.ReactNode;
  inputRef?: React.Ref<AuthInputRef>;
  containerStyle?: StyleProp<ViewStyle>;
}

export default function AuthInput({
  label,
  error,
  rightElement,
  inputRef,
  containerStyle,
  onFocus,
  onBlur,
  ...inputProps
}: AuthInputProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? THEME.colors.error
    : focused
      ? THEME.colors.headingGreen
      : THEME.colors.inputBorder;

  return (
    <View style={[{ marginBottom: 14 }, containerStyle]}>
      <Text
        style={{
          fontFamily: THEME.fonts.regular,
          fontSize: 16,
          lineHeight: 26,
          color: THEME.colors.textPrimary,
          marginBottom: 2,
        }}
      >
        {label}
      </Text>

      <View
        style={{
          height: THEME.layout.inputHeight,
          borderRadius: THEME.layout.inputRadius,
          backgroundColor: THEME.colors.inputBg,
          borderWidth: THEME.layout.inputBorderWidth,
          borderColor,
          flexDirection: "row",
          alignItems: "center",
          paddingLeft: 18,
          paddingRight: rightElement ? 14 : 18,
        }}
      >
        <TextInput
          ref={inputRef}
          placeholderTextColor={THEME.colors.textPlaceholder}
          style={{
            flex: 1,
            fontFamily: THEME.fonts.regular,
            fontSize: 16,
            color: THEME.colors.textPrimary,
            paddingVertical: 0,
          }}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...inputProps}
        />
        {rightElement}
      </View>

      {error ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 6,
            paddingHorizontal: 2,
            gap: 6,
          }}
        >
          <Ionicons
            name="alert-circle-outline"
            size={16}
            color={THEME.colors.error}
          />
          <Text
            style={{
              flex: 1,
              fontFamily: THEME.fonts.regular,
              fontSize: 12,
              lineHeight: 19,
              color: THEME.colors.error,
            }}
          >
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
