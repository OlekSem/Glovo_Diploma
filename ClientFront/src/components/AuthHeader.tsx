import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "@/constants/theme";

interface AuthHeaderProps {
  title?: string;
  onBack?: () => void;
  step?: 1 | 2 | 3;
  totalSteps?: number;
}

export default function AuthHeader({
  title,
  onBack,
  step,
  totalSteps = 3,
}: AuthHeaderProps) {
  return (
    <View style={{ paddingTop: 20, paddingHorizontal: 20 }}>
      <View
        style={{
          height: THEME.layout.backButtonSize,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            hitSlop={12}
            activeOpacity={0.5}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={{
              position: "absolute",
              left: 0,
              width: THEME.layout.backButtonSize,
              height: THEME.layout.backButtonSize,
              borderRadius: THEME.layout.backButtonRadius,
              backgroundColor: THEME.colors.white,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color={THEME.colors.textPrimary}
            />
          </TouchableOpacity>
        ) : null}

        {title ? (
          <Text
            numberOfLines={1}
            style={{
              fontFamily: THEME.fonts.bold,
              fontSize: 20,
              lineHeight: 28,
              color: THEME.colors.headingGreen,
              textAlign: "center",
              paddingHorizontal: 44,
            }}
          >
            {title}
          </Text>
        ) : null}
      </View>

      {step ? (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: 13,
            marginTop: 5,
          }}
        >
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const isActive = idx + 1 === step;
            return (
              <View
                key={idx}
                style={{
                  width: 26,
                  height: 6,
                  borderRadius: 15,
                  backgroundColor: isActive
                    ? THEME.colors.textPrimary
                    : "transparent",
                }}
              />
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
