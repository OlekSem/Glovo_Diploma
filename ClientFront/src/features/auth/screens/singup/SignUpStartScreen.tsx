import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import GlovoIcon from "@/components/GlovoIcon";
import PrimaryButton from "@/components/PrimaryButton";
import AuthHeader from "@/components/AuthHeader";
import { THEME } from "@/constants/theme";

export default function SignUpStartScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
      <AuthHeader onBack={() => router.replace("/(auth)")} />

      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: THEME.layout.screenPaddingX,
          paddingBottom: 59,
        }}
      >
        <GlovoIcon />

        <Text
          style={{
            marginTop: 27,
            fontFamily: THEME.fonts.bold,
            fontSize: 30,
            lineHeight: 48,
            color: THEME.colors.headingGreen,
            textAlign: "center",
          }}
        >
          Sign up
        </Text>

        <PrimaryButton
          title="Start with Gmail"
          onPress={() => router.push("/(auth)/signup/email")}
          style={{ marginTop: 12 }}
        />

        <View style={{ marginTop: 18, alignItems: "center" }}>
          <Text
            style={{
              fontFamily: THEME.fonts.regular,
              fontSize: 16,
              lineHeight: 26,
              color: THEME.colors.textPrimary,
              textAlign: "center",
            }}
          >
            Already have an account?
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/loginStart")}
            hitSlop={8}
            activeOpacity={0.6}
          >
            <Text
              style={{
                fontFamily: THEME.fonts.bold,
                fontSize: 16,
                lineHeight: 26,
                color: THEME.colors.textPrimary,
                textAlign: "center",
              }}
            >
              Sign in
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
