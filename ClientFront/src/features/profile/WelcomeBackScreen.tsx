import React from "react";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import GlovoIcon from "@/components/GlovoIcon";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";

export default function WelcomeBackScreen() {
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

        <Text
          style={{
            marginTop: 20,
            fontFamily: THEME.fonts.bold,
            fontSize: 30,
            lineHeight: 48,
            color: THEME.colors.headingGreen,
            textAlign: "center",
          }}
        >
          Welcome back!
        </Text>

        <PrimaryButton
          title="Let’s go!"
          onPress={() => router.replace("/(tabs)")}
          style={{ marginTop: 20 }}
        />
      </View>
    </SafeAreaView>
  );
}
