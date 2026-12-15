import React, { useRef, useState } from "react";
import {
  Alert,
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
import AuthInput, { AuthInputRef } from "@/components/AuthInput";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import { useRegisterMutation } from "@/store/service/apiAccount";
import { getApiErrorMessage } from "@/utils/apiError";

export const signupSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/[a-z]/, "Add a lowercase letter")
    .regex(/\d/, "Add a digit"),
});

export type SignupFormData = z.infer<typeof signupSchema>;

function RequirementRow({ met, label }: { met: boolean; label: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
      }}
    >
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

export default function EmailScreen() {
  const router = useRouter();
  const [register, { isLoading }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);

  const lastNameRef = useRef<AuthInputRef>(null);
  const emailRef = useRef<AuthInputRef>(null);
  const passwordRef = useRef<AuthInputRef>(null);

  const {
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isValid },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
    mode: "onChange",
  });

  const watchedPassword = watch("password", "");
  const hasMinLength = watchedPassword.length >= 8;
  const hasUpperAndLower =
    /[A-Z]/.test(watchedPassword) && /[a-z]/.test(watchedPassword);
  const hasNumber = /\d/.test(watchedPassword);

  const onSubmit = async (data: SignupFormData) => {
    try {
      await register({
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim(),
        password: data.password,
      }).unwrap();

      router.push({
        pathname: "/(auth)/signup/otp",
        params: { email: data.email.trim() },
      });
    } catch (err) {
      const message = getApiErrorMessage(err);

      if (message.toLowerCase().includes("email")) {
        setError("email", { type: "server", message });
      } else if (message.toLowerCase().includes("password")) {
        setError("password", { type: "server", message });
      } else {
        Alert.alert("Registration failed", message);
      }
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <AuthHeader
          title="Continue with your email"
          step={1}
          onBack={() => router.back()}
        />

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: THEME.layout.screenPaddingX,
            paddingTop: 34,
            paddingBottom: 32,
          }}
          bounces={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="firstName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AuthInput
                    label="First name"
                    placeholder="John"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.firstName?.message}
                    autoCapitalize="words"
                    textContentType="givenName"
                    returnKeyType="next"
                    onSubmitEditing={() => lastNameRef.current?.focus()}
                    containerStyle={{ marginBottom: 8 }}
                  />
                )}
              />
            </View>

            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="lastName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AuthInput
                    inputRef={lastNameRef}
                    label="Last name"
                    placeholder="Doe"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.lastName?.message}
                    autoCapitalize="words"
                    textContentType="familyName"
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    containerStyle={{ marginBottom: 8 }}
                  />
                )}
              />
            </View>
          </View>

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <AuthInput
                inputRef={emailRef}
                label="Your email"
                placeholder="example@example"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                containerStyle={{ marginBottom: 8 }}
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

          <View style={{ marginTop: 2, marginBottom: 18 }}>
            <RequirementRow met={hasMinLength} label="8 characters minimum" />
            <RequirementRow
              met={hasUpperAndLower}
              label="an uppercase & lowercase letter"
            />
            <RequirementRow met={hasNumber} label="a number" />
          </View>

          <PrimaryButton
            title="Continue"
            onPress={handleSubmit(onSubmit)}
            disabled={!isValid}
            loading={isLoading}
          />

          <View style={{ marginTop: 18, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: THEME.fonts.regular,
                fontSize: 16,
                lineHeight: 26,
                color: THEME.colors.textPrimary,
              }}
            >
              Already have an account?
            </Text>
            <TouchableOpacity
              onPress={() => router.replace("/(auth)/login")}
              hitSlop={8}
              activeOpacity={0.6}
            >
              <Text
                style={{
                  fontFamily: THEME.fonts.bold,
                  fontSize: 16,
                  lineHeight: 26,
                  color: THEME.colors.textPrimary,
                }}
              >
                Sign in
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
