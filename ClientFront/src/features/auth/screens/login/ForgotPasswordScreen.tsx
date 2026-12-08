import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import AuthHeader from "@/components/AuthHeader";
import AuthInput from "@/components/AuthInput";
import GlovoIcon from "@/components/GlovoIcon";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import { useForgotPasswordMutation } from "@/store/service/apiAccount";
import { getApiErrorMessage } from "@/utils/apiError";

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "The email is required")
    .email("The email format is incorrect"),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onChange",
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setApiError(null);
    try {
      await forgotPassword({ email: data.email.trim() }).unwrap();
      setSent(true);
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    }
  };

  if (sent) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: THEME.colors.background }}
      >
        <AuthHeader
          title="Reset password"
          onBack={() => router.replace("/(auth)/login")}
        />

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
              marginTop: 16,
              maxWidth: 297,
              fontFamily: THEME.fonts.regular,
              fontSize: 16,
              lineHeight: 26,
              color: THEME.colors.textPrimary,
              textAlign: "center",
            }}
          >
            We have sent you an email with instructions how to reset your
            password.
          </Text>

          <PrimaryButton
            title="Back to Sign in"
            onPress={() => router.replace("/(auth)/login")}
            style={{ marginTop: 28 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <AuthHeader title="Reset password" onBack={() => router.back()} />

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: THEME.layout.screenPaddingX,
            paddingTop: 48,
            paddingBottom: 32,
          }}
          bounces={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <AuthInput
                label="Your email"
                placeholder="example@example"
                value={value}
                onChangeText={(t) => {
                  setApiError(null);
                  onChange(t.trimEnd());
                }}
                onBlur={onBlur}
                error={errors.email?.message}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                returnKeyType="done"
                onSubmitEditing={() => handleSubmit(onSubmit)()}
                containerStyle={{ marginBottom: 0 }}
              />
            )}
          />

          {apiError ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 8,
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
                  flexShrink: 1,
                  fontFamily: THEME.fonts.regular,
                  fontSize: 12,
                  lineHeight: 19,
                  color: THEME.colors.error,
                  textAlign: "center",
                }}
              >
                {apiError}
              </Text>
            </View>
          ) : null}

          <PrimaryButton
            title="Continue"
            onPress={handleSubmit(onSubmit)}
            disabled={!isValid}
            loading={isLoading}
            style={{ marginTop: 14 }}
          />

          <Text
            style={{
              marginTop: 15,
              fontFamily: THEME.fonts.regular,
              fontSize: 16,
              lineHeight: 26,
              color: THEME.colors.textPrimary,
              textAlign: "center",
            }}
          >
            {"We will email you\na link to reset your password."}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
