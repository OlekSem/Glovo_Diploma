import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import GlovoIcon from "@/components/GlovoIcon";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: THEME.colors.background,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: THEME.layout.screenPaddingX,
      }}
    >
      <View style={{ alignItems: "center", width: "100%" }}>
        <GlovoIcon />

        <View style={{ marginTop: 24, gap: 15, alignItems: "center" }}>
          <PrimaryButton
            title="Sign in"
            onPress={() => router.push("/(auth)/loginStart")}
          />
          <PrimaryButton
            title="Sign up"
            onPress={() => router.push("/(auth)/signup")}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
