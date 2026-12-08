import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  ClientCompany,
  useGetCompaniesQuery,
} from "@/store/service/apiCompanies";
import {
  hydrateLocation,
  setLocation,
  STORAGE_LOCALITY_KEY,
  STORAGE_REGION_KEY,
} from "@/store/slices/locationSlice";
import { getSecureStore } from "@/utils/secureStore";
import { getApiErrorMessage } from "@/utils/apiError";
import CompanyCard from "../components/CompanyCard";
import LocationPickerModal from "../components/LocationPickerModal";
import type { ClientLocation } from "../constants/locations";

const ALL_CATEGORIES = "Усі";
const WARM_TINT = "#FDF1EA";
const ERROR_TINT = "#FDECEC";

export default function CompaniesScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { region, locality, hydrated } = useAppSelector(
    (state) => state.location
  );

  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);

  useEffect(() => {
    if (hydrated) return;

    let active = true;
    async function loadSavedLocation() {
      try {
        const [savedRegion, savedLocality] = await Promise.all([
          getSecureStore(STORAGE_REGION_KEY),
          getSecureStore(STORAGE_LOCALITY_KEY),
        ]);

        if (!active) return;

        if (savedRegion && savedLocality) {
          dispatch(
            hydrateLocation({
              region: savedRegion,
              locality: savedLocality,
            })
          );
        } else {
          dispatch(hydrateLocation(null));
        }
      } catch {
        if (active) {
          dispatch(hydrateLocation(null));
        }
      }
    }

    void loadSavedLocation();
    return () => {
      active = false;
    };
  }, [dispatch, hydrated]);

  const {
    data: companies = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCompaniesQuery(
    { region, locality },
    { skip: !hydrated || !region || !locality }
  );

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const company of companies) {
      if (company.category?.trim()) {
        unique.add(company.category.trim());
      }
    }
    return [ALL_CATEGORIES, ...Array.from(unique)];
  }, [companies]);

  useEffect(() => {
    if (
      selectedCategory !== ALL_CATEGORIES &&
      !categories.includes(selectedCategory)
    ) {
      setSelectedCategory(ALL_CATEGORIES);
    }
  }, [categories, selectedCategory]);

  const filteredCompanies = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return companies.filter((company) => {
      const matchesCategory =
        selectedCategory === ALL_CATEGORIES ||
        company.category?.trim() === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const inName = company.name.toLowerCase().includes(normalizedQuery);
      const inDescription = company.description
        .toLowerCase()
        .includes(normalizedQuery);
      const inCategory =
        company.category?.toLowerCase().includes(normalizedQuery) ?? false;
      const inSubcategory =
        company.subcategory?.toLowerCase().includes(normalizedQuery) ?? false;
      const inBranches = company.branches.some((branch) =>
        branch.address.toLowerCase().includes(normalizedQuery)
      );

      return (
        inName || inDescription || inCategory || inSubcategory || inBranches
      );
    });
  }, [companies, searchQuery, selectedCategory]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== ALL_CATEGORIES;

  const handleSelectLocation = (location: ClientLocation) => {
    dispatch(setLocation(location));
    setSelectedCategory(ALL_CATEGORIES);
    setSearchQuery("");
  };

  const handleOpenCompany = (company: ClientCompany) => {
    router.push({
      pathname: "/company/[id]",
      params: { id: company.id },
    });
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory(ALL_CATEGORIES);
  };

  const showInitialLoader = !hydrated || (isLoading && companies.length === 0);

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: THEME.colors.background }}
    >
      {/* Top Header */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 14,
          backgroundColor: THEME.colors.background,
          borderBottomWidth: 1,
          borderBottomColor: THEME.colors.inputBg,
        }}
      >
        {/* Location Selector */}
        <TouchableOpacity
          onPress={() => setLocationModalVisible(true)}
          activeOpacity={0.75}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flex: 1,
              paddingRight: 10,
            }}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 15,
                backgroundColor: WARM_TINT,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="location"
                size={20}
                color={THEME.colors.primary}
              />
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text
                style={{
                  fontFamily: THEME.fonts.medium,
                  fontSize: 12,
                  lineHeight: 16,
                  color: THEME.colors.textPlaceholder,
                }}
              >
                Доставка у
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 18,
                    lineHeight: 24,
                    color: THEME.colors.headingGreen,
                    flexShrink: 1,
                  }}
                >
                  {locality}
                  <Text
                    style={{
                      fontFamily: THEME.fonts.regular,
                      fontSize: 13,
                      color: THEME.colors.textPlaceholder,
                    }}
                  >
                    {` · ${region}`}
                  </Text>
                </Text>
              </View>
            </View>
          </View>

          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 14,
              backgroundColor: THEME.colors.inputBg,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="chevron-down"
              size={18}
              color={THEME.colors.textPrimary}
            />
          </View>
        </TouchableOpacity>

        {/* Search Input matching AuthInput */}
        <View
          style={{
            height: THEME.layout.inputHeight,
            borderRadius: THEME.layout.inputRadius,
            backgroundColor: THEME.colors.inputBg,
            borderWidth: THEME.layout.inputBorderWidth,
            borderColor: searchFocused
              ? THEME.colors.headingGreen
              : THEME.colors.inputBorder,
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: 16,
            paddingRight: 14,
          }}
        >
          <Ionicons
            name="search-outline"
            size={20}
            color={
              searchFocused
                ? THEME.colors.headingGreen
                : THEME.colors.eyeIcon
            }
          />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Пошук закладів, кухні або адреси..."
            placeholderTextColor={THEME.colors.textPlaceholder}
            returnKeyType="search"
            style={{
              flex: 1,
              marginLeft: 10,
              fontFamily: THEME.fonts.regular,
              fontSize: 15,
              color: THEME.colors.textPrimary,
              paddingVertical: 0,
            }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery("")}
              hitSlop={8}
              accessibilityLabel="Очистити пошук"
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={THEME.colors.eyeIcon}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter Pills */}
      {categories.length > 1 && (
        <View
          style={{
            backgroundColor: THEME.colors.background,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: THEME.colors.inputBg,
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {categories.map((category) => {
              const active = category === selectedCategory;
              return (
                <TouchableOpacity
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  activeOpacity={0.75}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: THEME.layout.buttonRadius,
                    backgroundColor: active
                      ? THEME.colors.headingGreen
                      : THEME.colors.background,
                    borderWidth: 1.5,
                    borderColor: active
                      ? THEME.colors.headingGreen
                      : THEME.colors.inputBorder,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: active
                        ? THEME.fonts.semiBold
                        : THEME.fonts.medium,
                      fontSize: 14,
                      color: active
                        ? THEME.colors.white
                        : THEME.colors.textPrimary,
                    }}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Main Content */}
      {showInitialLoader ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: THEME.layout.screenPaddingX,
          }}
        >
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text
            style={{
              marginTop: 14,
              fontFamily: THEME.fonts.medium,
              fontSize: 15,
              color: THEME.colors.textPlaceholder,
              textAlign: "center",
            }}
          >
            Шукаємо заклади у {locality}...
          </Text>
        </View>
      ) : isError ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: THEME.layout.screenPaddingX,
          }}
        >
          <View
            style={{
              width: 68,
              height: 68,
              borderRadius: 24,
              backgroundColor: ERROR_TINT,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Ionicons
              name="cloud-offline-outline"
              size={32}
              color={THEME.colors.error}
            />
          </View>
          <Text
            style={{
              fontFamily: THEME.fonts.bold,
              fontSize: 20,
              lineHeight: 28,
              color: THEME.colors.headingGreen,
              textAlign: "center",
            }}
          >
            Не вдалося завантажити заклади
          </Text>
          <Text
            style={{
              marginTop: 8,
              fontFamily: THEME.fonts.regular,
              fontSize: 14,
              lineHeight: 20,
              color: THEME.colors.textPlaceholder,
              textAlign: "center",
            }}
          >
            {getApiErrorMessage(error)}
          </Text>
          <PrimaryButton
            title="Спробувати ще раз"
            onPress={() => {
              void refetch();
            }}
            style={{ marginTop: 22 }}
          />
        </View>
      ) : (
        <FlatList
          data={filteredCompanies}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CompanyCard company={item} onPress={handleOpenCompany} />
          )}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 18,
            paddingBottom: 110,
            flexGrow: 1,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => {
                void refetch();
              }}
              tintColor={THEME.colors.primary}
              colors={[THEME.colors.primary]}
            />
          }
          ListHeaderComponent={
            filteredCompanies.length > 0 ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 14,
                }}
              >
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 20,
                    lineHeight: 26,
                    color: THEME.colors.headingGreen,
                  }}
                >
                  Заклади для замовлення
                </Text>
                <View
                  style={{
                    backgroundColor: WARM_TINT,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: THEME.layout.buttonRadius,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: THEME.fonts.semiBold,
                      fontSize: 12,
                      color: THEME.colors.primary,
                    }}
                  >
                    {filteredCompanies.length}
                  </Text>
                </View>
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 16,
                paddingVertical: 48,
              }}
            >
              <View
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 26,
                  backgroundColor: WARM_TINT,
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 18,
                }}
              >
                <Ionicons
                  name={
                    hasActiveFilters ? "search-outline" : "storefront-outline"
                  }
                  size={34}
                  color={THEME.colors.primary}
                />
              </View>
              <Text
                style={{
                  fontFamily: THEME.fonts.bold,
                  fontSize: 20,
                  lineHeight: 28,
                  color: THEME.colors.headingGreen,
                  textAlign: "center",
                }}
              >
                {hasActiveFilters
                  ? "За вашим запитом нічого не знайдено"
                  : `У ${locality} поки немає закладів`}
              </Text>
              <Text
                style={{
                  marginTop: 8,
                  fontFamily: THEME.fonts.regular,
                  fontSize: 14,
                  lineHeight: 21,
                  color: THEME.colors.textPlaceholder,
                  textAlign: "center",
                }}
              >
                {hasActiveFilters
                  ? "Спробуйте змінити пошуковий запит або обрати іншу категорію."
                  : "Оберіть інше місто чи область, щоб переглянути доступні заклади для замовлення."}
              </Text>
              <PrimaryButton
                title={hasActiveFilters ? "Скинути фільтри" : "Змінити локацію"}
                onPress={
                  hasActiveFilters
                    ? handleResetFilters
                    : () => setLocationModalVisible(true)
                }
                style={{ marginTop: 22 }}
              />
            </View>
          }
        />
      )}

      <LocationPickerModal
        visible={locationModalVisible}
        region={region}
        locality={locality}
        onClose={() => setLocationModalVisible(false)}
        onSelect={handleSelectLocation}
      />
    </SafeAreaView>
  );
}
