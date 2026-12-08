import React, { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AuthInput from "@/components/AuthInput";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import {
  ClientLocation,
  POPULAR_CITIES,
  UKRAINIAN_REGIONS,
} from "../constants/locations";

interface LocationPickerModalProps {
  visible: boolean;
  region: string;
  locality: string;
  onClose: () => void;
  onSelect: (location: ClientLocation) => void;
}

const SOFT_GREEN_BG = "#EFF7EC";

export default function LocationPickerModal({
  visible,
  region,
  locality,
  onClose,
  onSelect,
}: LocationPickerModalProps) {
  const [selectedRegion, setSelectedRegion] = useState(region);
  const [localityInput, setLocalityInput] = useState(locality);
  const [regionFilter, setRegionFilter] = useState("");
  const [showRegionList, setShowRegionList] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedRegion(region);
      setLocalityInput(locality);
      setRegionFilter("");
      setShowRegionList(false);
    }
  }, [visible, region, locality]);

  const filteredRegions = useMemo(() => {
    const query = regionFilter.trim().toLowerCase();
    if (!query) return UKRAINIAN_REGIONS;
    return UKRAINIAN_REGIONS.filter((item) =>
      item.toLowerCase().includes(query)
    );
  }, [regionFilter]);

  const canSubmit =
    selectedRegion.trim().length > 0 && localityInput.trim().length > 0;

  const handleApply = () => {
    if (!canSubmit) return;
    onSelect({
      region: selectedRegion.trim(),
      locality: localityInput.trim(),
    });
    onClose();
  };

  const handleQuickPick = (city: ClientLocation) => {
    onSelect(city);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* Header matching AuthHeader */}
          <View
            style={{
              paddingTop: 18,
              paddingBottom: 14,
              paddingHorizontal: 20,
              borderBottomWidth: 1,
              borderBottomColor: THEME.colors.inputBg,
            }}
          >
            <View
              style={{
                height: THEME.layout.backButtonSize,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: THEME.fonts.bold,
                  fontSize: 20,
                  lineHeight: 28,
                  color: THEME.colors.headingGreen,
                  textAlign: "center",
                  paddingHorizontal: 48,
                }}
              >
                Локація доставки
              </Text>

              <TouchableOpacity
                onPress={onClose}
                hitSlop={10}
                activeOpacity={0.6}
                accessibilityRole="button"
                accessibilityLabel="Закрити вибір локації"
                style={{
                  position: "absolute",
                  right: 0,
                  width: THEME.layout.backButtonSize,
                  height: THEME.layout.backButtonSize,
                  borderRadius: THEME.layout.backButtonRadius,
                  backgroundColor: THEME.colors.inputBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="close"
                  size={20}
                  color={THEME.colors.textPrimary}
                />
              </TouchableOpacity>
            </View>

            <Text
              style={{
                fontFamily: THEME.fonts.regular,
                fontSize: 14,
                lineHeight: 20,
                color: THEME.colors.textPlaceholder,
                textAlign: "center",
                marginTop: 4,
              }}
            >
              Оберіть місто та область, щоб побачити доступні заклади
            </Text>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingTop: 20,
              paddingBottom: 28,
            }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Popular cities */}
            <Text
              style={{
                fontFamily: THEME.fonts.bold,
                fontSize: 16,
                lineHeight: 22,
                color: THEME.colors.headingGreen,
                marginBottom: 12,
              }}
            >
              Популярні міста
            </Text>

            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 24,
              }}
            >
              {POPULAR_CITIES.map((city) => {
                const isSelected =
                  city.locality.toLowerCase() ===
                    localityInput.trim().toLowerCase() &&
                  city.region === selectedRegion;

                return (
                  <TouchableOpacity
                    key={`${city.region}-${city.locality}`}
                    onPress={() => handleQuickPick(city)}
                    activeOpacity={0.75}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      borderRadius: THEME.layout.buttonRadius,
                      backgroundColor: isSelected
                        ? THEME.colors.headingGreen
                        : THEME.colors.background,
                      borderWidth: 1.5,
                      borderColor: isSelected
                        ? THEME.colors.headingGreen
                        : THEME.colors.inputBorder,
                    }}
                  >
                    <Ionicons
                      name="location-outline"
                      size={14}
                      color={
                        isSelected
                          ? THEME.colors.white
                          : THEME.colors.primary
                      }
                    />
                    <Text
                      style={{
                        marginLeft: 6,
                        fontFamily: isSelected
                          ? THEME.fonts.semiBold
                          : THEME.fonts.medium,
                        fontSize: 14,
                        color: isSelected
                          ? THEME.colors.white
                          : THEME.colors.textPrimary,
                      }}
                    >
                      {city.locality}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Manual entry divider */}
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: THEME.colors.inputBg,
                paddingTop: 20,
                marginBottom: 14,
              }}
            >
              <Text
                style={{
                  fontFamily: THEME.fonts.bold,
                  fontSize: 16,
                  lineHeight: 22,
                  color: THEME.colors.headingGreen,
                }}
              >
                Або вкажіть вручну
              </Text>
              <Text
                style={{
                  fontFamily: THEME.fonts.regular,
                  fontSize: 13,
                  lineHeight: 19,
                  color: THEME.colors.textPlaceholder,
                  marginTop: 2,
                }}
              >
                Назва області та населеного пункту має збігатися з адресою філії
              </Text>
            </View>

            {/* Locality input using app AuthInput */}
            <AuthInput
              label="Населений пункт"
              value={localityInput}
              onChangeText={setLocalityInput}
              placeholder="Наприклад: Київ, Львів, Рівне"
              returnKeyType="done"
              rightElement={
                localityInput.length > 0 ? (
                  <TouchableOpacity
                    onPress={() => setLocalityInput("")}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="close-circle"
                      size={18}
                      color={THEME.colors.eyeIcon}
                    />
                  </TouchableOpacity>
                ) : null
              }
            />

            {/* Region selector styled to match AuthInput */}
            <View style={{ marginBottom: 8 }}>
              <Text
                style={{
                  fontFamily: THEME.fonts.regular,
                  fontSize: 16,
                  lineHeight: 26,
                  color: THEME.colors.textPrimary,
                  marginBottom: 2,
                }}
              >
                Регіон / Область
              </Text>

              <TouchableOpacity
                onPress={() => setShowRegionList((prev) => !prev)}
                activeOpacity={0.75}
                style={{
                  height: THEME.layout.inputHeight,
                  borderRadius: THEME.layout.inputRadius,
                  backgroundColor: THEME.colors.inputBg,
                  borderWidth: THEME.layout.inputBorderWidth,
                  borderColor: showRegionList
                    ? THEME.colors.headingGreen
                    : THEME.colors.inputBorder,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: 18,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    flex: 1,
                    paddingRight: 8,
                  }}
                >
                  <Ionicons
                    name="map-outline"
                    size={18}
                    color={THEME.colors.eyeIcon}
                  />
                  <Text
                    numberOfLines={1}
                    style={{
                      marginLeft: 10,
                      fontFamily: THEME.fonts.regular,
                      fontSize: 16,
                      color: selectedRegion
                        ? THEME.colors.textPrimary
                        : THEME.colors.textPlaceholder,
                    }}
                  >
                    {selectedRegion || "Оберіть область"}
                  </Text>
                </View>
                <Ionicons
                  name={showRegionList ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={THEME.colors.eyeIcon}
                />
              </TouchableOpacity>
            </View>

            {showRegionList && (
              <View
                style={{
                  marginTop: 8,
                  borderRadius: 20,
                  borderWidth: 1.5,
                  borderColor: THEME.colors.inputBorder,
                  backgroundColor: THEME.colors.white,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderBottomWidth: 1,
                    borderBottomColor: THEME.colors.inputBg,
                    backgroundColor: "#F7F7F7",
                  }}
                >
                  <Ionicons
                    name="search-outline"
                    size={16}
                    color={THEME.colors.textPlaceholder}
                  />
                  <TextInput
                    value={regionFilter}
                    onChangeText={setRegionFilter}
                    placeholder="Пошук області..."
                    placeholderTextColor={THEME.colors.textPlaceholder}
                    style={{
                      flex: 1,
                      marginLeft: 8,
                      fontFamily: THEME.fonts.regular,
                      fontSize: 14,
                      color: THEME.colors.textPrimary,
                      paddingVertical: 0,
                    }}
                  />
                </View>

                <View style={{ maxHeight: 230 }}>
                  <ScrollView
                    nestedScrollEnabled
                    keyboardShouldPersistTaps="handled"
                  >
                    {filteredRegions.map((item) => {
                      const active = item === selectedRegion;
                      return (
                        <TouchableOpacity
                          key={item}
                          onPress={() => {
                            setSelectedRegion(item);
                            setShowRegionList(false);
                          }}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            paddingHorizontal: 16,
                            paddingVertical: 12,
                            borderBottomWidth: 1,
                            borderBottomColor: "#F3F3F3",
                            backgroundColor: active
                              ? SOFT_GREEN_BG
                              : THEME.colors.white,
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: active
                                ? THEME.fonts.semiBold
                                : THEME.fonts.regular,
                              fontSize: 14,
                              color: active
                                ? THEME.colors.headingGreen
                                : THEME.colors.textPrimary,
                            }}
                          >
                            {item}
                          </Text>
                          {active && (
                            <Ionicons
                              name="checkmark"
                              size={18}
                              color={THEME.colors.headingGreen}
                            />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                    {filteredRegions.length === 0 && (
                      <Text
                        style={{
                          textAlign: "center",
                          fontFamily: THEME.fonts.regular,
                          fontSize: 14,
                          color: THEME.colors.textPlaceholder,
                          paddingVertical: 16,
                        }}
                      >
                        Область не знайдено
                      </Text>
                    )}
                  </ScrollView>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Footer CTA using PrimaryButton */}
          <View
            style={{
              paddingHorizontal: 24,
              paddingVertical: 16,
              borderTopWidth: 1,
              borderTopColor: THEME.colors.inputBg,
              backgroundColor: THEME.colors.background,
            }}
          >
            <PrimaryButton
              title="Показати заклади"
              onPress={handleApply}
              disabled={!canSubmit}
              style={{ width: "100%" }}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
