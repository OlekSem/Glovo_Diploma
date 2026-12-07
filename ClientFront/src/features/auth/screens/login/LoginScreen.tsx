import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import AuthHeader from "@/components/AuthHeader";
import AuthInput, { AuthInputRef } from "@/components/AuthInput";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import {
  useLoginMutation,
  useResendConfirmationEmailMutation,
} from "@/store/service/apiAccount";
import { saveSecureStore } from "@/utils/secureStore";
import { getApiErrorMessage } from "@/utils/apiError";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "The email is required")
    .email("The email format is incorrect"),
  password: z
    .string()
    .min(6, "The password should be at least 6 characters long"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const router = useRouter();
  const passwordRef = useRef<AuthInputRef>(null);

  const [login, { isLoading }] = useLoginMutation();
  const [resendCode, { isLoading: isSendingCode }] =
    useResendConfirmationEmailMutation();

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isValid },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    mode: "onChange",
  });

  const onSubmit = async (data: LoginFormData) => {
    setApiError(null);
    try {
      const response = await login({
        email: data.email.trim(),
        password: data.password,
      }).unwrap();

      const { accessToken, refreshToken } = response.tokens;

      if (!accessToken || !refreshToken) {
        throw new Error("Authentication tokens were not returned.");
      }

      await saveSecureStore("accessToken", accessToken);
      await saveSecureStore("refreshToken", refreshToken);

      router.replace("/(auth)/welcomeBack");
    } catch (err: unknown) {
      const maybeError = err as { data?: { message?: string }; message?: string };
      const errorMessage =
        maybeError?.data?.message ||
        maybeError?.message ||
        "Oops! Email or password incorrect try another one.";

      setApiError(errorMessage);
    }
  };

  const onConfirmEmail = async () => {
    const email = getValues("email").trim();
    if (!email) {
      setApiError("Enter your email first.");
      return;
    }

    setApiError(null);
    try {
      await resendCode({ email }).unwrap();
      router.push({ pathname: "/(auth)/signup/otp", params: { email } });
    } catch (err) {
      setApiError(getApiErrorMessage(err));
    }
  };

  const showConfirmLink =
    apiError?.toLowerCase().includes("confirm") ?? false;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <AuthHeader
          title="Continue with your email"
          onBack={() => router.back()}
        />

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
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                containerStyle={{ marginBottom: 5 }}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <AuthInput
                inputRef={passwordRef}
                label="Your password"
                placeholder="password"
                value={value}
                onChangeText={(t) => {
                  setApiError(null);
                  onChange(t);
                }}
                onBlur={onBlur}
                error={errors.password?.message}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={() => handleSubmit(onSubmit)()}
                containerStyle={{ marginBottom: 0 }}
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

          {apiError ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 8,
                gap: 8,
                paddingHorizontal: 2,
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
            style={{ marginTop: apiError ? 14 : 16 }}
          />

          <TouchableOpacity
            onPress={() => router.push("/(auth)/forgot-password")}
            hitSlop={10}
            activeOpacity={0.6}
            style={{
              marginTop: 13,
              alignSelf: "center",
            }}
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
              Forgot your password?
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onConfirmEmail}
            disabled={isSendingCode}
            hitSlop={10}
            activeOpacity={0.6}
            style={{
              marginTop: 10,
              alignSelf: "center",
            }}
          >
            {isSendingCode ? (
              <ActivityIndicator size="small" color={THEME.colors.primary} />
            ) : (
              <Text
                style={{
                  fontFamily: showConfirmLink
                    ? THEME.fonts.bold
                    : THEME.fonts.medium,
                  fontSize: 14,
                  lineHeight: 22,
                  color: showConfirmLink
                    ? THEME.colors.primary
                    : THEME.colors.textPlaceholder,
                  textAlign: "center",
                }}
              >
                Confirm my email
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
