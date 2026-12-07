import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import AuthHeader from "@/components/AuthHeader";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import {
  useConfirmEmailMutation,
  useResendConfirmationEmailMutation,
} from "@/store/service/apiAccount";
import { getApiErrorMessage } from "@/utils/apiError";

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

export default function OtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();

  const [confirmEmail, { isLoading }] = useConfirmEmailMutation();
  const [resendCode, { isLoading: isResending }] =
    useResendConfirmationEmailMutation();

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const shake = useRef(new Animated.Value(0)).current;

  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const runShake = () => {
    shake.setValue(0);
    Animated.sequence(
      [10, -10, 8, -8, 4, 0].map((toValue) =>
        Animated.timing(shake, {
          toValue,
          duration: 50,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      )
    ).start();
  };

  const verify = async (value: string) => {
    if (isLoading) return;
    try {
      await confirmEmail({ email: String(email), code: value }).unwrap();
      router.replace("/(auth)/signup/success");
    } catch (err) {
      setError(getApiErrorMessage(err));
      runShake();
      setCode("");
      inputRef.current?.blur();
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const onChangeCode = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    if (error) setError(null);
    if (digits.length === CODE_LENGTH) verify(digits);
  };

  const onResend = async () => {
    if (cooldown > 0 || isResending) return;
    try {
      await resendCode({ email: String(email) }).unwrap();
      setCode("");
      setError(null);
      setCooldown(RESEND_SECONDS);
      inputRef.current?.blur();
      setTimeout(() => inputRef.current?.focus(), 100);
    } catch (err) {
      Alert.alert("Couldn't resend code", getApiErrorMessage(err));
    }
  };

  const activeIndex = Math.min(code.length, CODE_LENGTH - 1);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <AuthHeader
          title="Continue with your email"
          step={2}
          onBack={() => router.back()}
        />

        <View
          style={{
            flex: 1,
            paddingHorizontal: 26,
            paddingTop: 38,
          }}
        >
          <Text
            style={{
              fontFamily: THEME.fonts.regular,
              fontSize: 16,
              lineHeight: 26,
              color: THEME.colors.textPrimary,
              marginBottom: 4,
              marginLeft: 4,
            }}
          >
            Code
          </Text>

          <Animated.View style={{ transform: [{ translateX: shake }] }}>
            <Pressable onPress={() => inputRef.current?.focus()}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                {Array.from({ length: CODE_LENGTH }).map((_, i) => {
                  const digit = code[i] ?? "";
                  const isActive = focused && i === activeIndex && !isLoading;

                  const borderColor = error
                    ? THEME.colors.error
                    : isActive
                      ? THEME.colors.headingGreen
                      : THEME.colors.inputBorder;

                  return (
                    <View
                      key={i}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 30,
                        backgroundColor: THEME.colors.inputBg,
                        borderWidth: THEME.layout.inputBorderWidth,
                        borderColor,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: THEME.fonts.regular,
                          fontSize: 18,
                          lineHeight: 26,
                          color: THEME.colors.textPrimary,
                          textAlign: "center",
                        }}
                      >
                        {digit}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </Pressable>

            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={onChangeCode}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="sms-otp"
              maxLength={CODE_LENGTH}
              autoFocus
              caretHidden
              style={{ position: "absolute", opacity: 0, width: 1, height: 1 }}
            />
          </Animated.View>

          {error ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 10,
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
                  fontFamily: THEME.fonts.regular,
                  fontSize: 12,
                  lineHeight: 19,
                  color: THEME.colors.error,
                  textAlign: "center",
                }}
              >
                {error}
              </Text>
            </View>
          ) : null}

          <PrimaryButton
            title="Continue"
            onPress={() => verify(code)}
            disabled={code.length < CODE_LENGTH}
            loading={isLoading}
            style={{ marginTop: 16 }}
          />

          <View style={{ marginTop: 14, alignItems: "center" }}>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={8}
              activeOpacity={0.6}
            >
              <Text
                style={{
                  fontFamily: THEME.fonts.regular,
                  fontSize: 16,
                  lineHeight: 26,
                  color: THEME.colors.textPrimary,
                  textAlign: "center",
                }}
              >
                Wrong email?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onResend}
              disabled={cooldown > 0 || isResending}
              hitSlop={8}
              activeOpacity={0.6}
              style={{
                opacity: cooldown > 0 ? 0.55 : 1,
              }}
            >
              {isResending ? (
                <ActivityIndicator size="small" color={THEME.colors.primary} />
              ) : cooldown > 0 ? (
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 16,
                    lineHeight: 26,
                    color: THEME.colors.textPlaceholder,
                    textAlign: "center",
                  }}
                >
                  Send another one (0:{String(cooldown).padStart(2, "0")})
                </Text>
              ) : (
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 16,
                    lineHeight: 26,
                    color: THEME.colors.textPrimary,
                    textAlign: "center",
                  }}
                >
                  Send another one.
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
