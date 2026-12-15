import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import AuthHeader from "@/components/AuthHeader";
import AuthInput from "@/components/AuthInput";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";

const passwordSchema = z.object({
  password: z
    .string()
    .min(8, "8 characters minimum")
    .regex(/[^A-Za-z0-9]/, "Add a symbol")
    .regex(/[0-9]/, "Add a number"),
});

type PasswordFormData = z.infer<typeof passwordSchema>;

function RequirementRow({ met, label }: { met: boolean; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Ionicons
        name={met ? "checkmark-circle" : "checkmark-circle-outline"}
        size={17}
        color={THEME.colors.textPrimary}
      />
      <Text
        style={{
          fontFamily: THEME.fonts.regular,
          fontSize: 16,
          lineHeight: 26,
          color: THEME.colors.textPrimary,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default function PasswordScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "" },
    mode: "onChange",
  });

  const watchedPassword = watch("password", "");
  const requirements = {
    length: watchedPassword.length >= 8,
    symbol: /[^A-Za-z0-9]/.test(watchedPassword),
    number: /[0-9]/.test(watchedPassword),
  };

  const onSubmit = () => {
    router.replace("/(auth)/signup/success");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <AuthHeader
          title="Create password"
          step={3}
          onBack={() => router.back()}
        />

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: THEME.layout.screenPaddingX,
            paddingTop: 38,
            paddingBottom: 32,
          }}
          bounces={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <AuthInput
                label="Your password"
                placeholder="enter your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={() => handleSubmit(onSubmit)()}
                containerStyle={{ marginBottom: 8 }}
                rightElement={
                  <TouchableOpacity
                    onPress={() => setShowPassword((v) => !v)}
                    hitSlop={10}
                    activeOpacity={0.6}
                    style={{ padding: 6 }}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color={THEME.colors.eyeIcon}
                    />
                  </TouchableOpacity>
                }
              />
            )}
          />

          <View style={{ marginBottom: 18 }}>
            <RequirementRow
              met={requirements.length}
              label="8 characters minimum"
            />
            <RequirementRow met={requirements.symbol} label="a symbol" />
            <RequirementRow met={requirements.number} label="a number" />
          </View>

          <PrimaryButton
            title="Continue"
            onPress={handleSubmit(onSubmit)}
            disabled={!isValid}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
