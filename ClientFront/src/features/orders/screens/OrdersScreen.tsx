import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import { useAppSelector } from "@/store";
import {
  ClientOrder,
  useGetCompaniesQuery,
  useGetMyOrdersQuery,
} from "@/store/service/apiCompanies";
import { getApiErrorMessage } from "@/utils/apiError";
import OrderCard, { type ResolvedOrderBranch } from "../components/OrderCard";
import { isOrderActive } from "../utils/orderStatus";

const WARM_TINT = "#FDF1EA";
const ERROR_TINT = "#FDECEC";

type OrderFilter = "all" | "active" | "completed";

export default function OrdersScreen() {
  const router = useRouter();
  const { region, locality, hydrated } = useAppSelector(
    (state) => state.location
  );

  const [selectedFilter, setSelectedFilter] = useState<OrderFilter>("all");

  const {
    data: orders = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyOrdersQuery();

  const { data: companies = [] } = useGetCompaniesQuery(
    { region, locality },
    { skip: !hydrated || !region || !locality }
  );

  // Refetch when returning to this tab so status changes appear automatically
  const isFirstFocusRef = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocusRef.current) {
        isFirstFocusRef.current = false;
        return;
      }
      void refetch();
    }, [refetch])
  );

  const branchLookup = useMemo(() => {
    const map = new Map<string, ResolvedOrderBranch>();
    for (const company of companies) {
      for (const branch of company.branches) {
        map.set(branch.id, {
          companyId: company.id,
          companyName: company.name,
          companyIconUrl: company.iconUrl,
          branchAddress: branch.address,
        });
      }
    }
    return map;
  }, [companies]);

  const sortedOrders = useMemo<ClientOrder[]>(() => {
    return [...orders].sort((a, b) => {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      const safeA = Number.isNaN(timeA) ? 0 : timeA;
      const safeB = Number.isNaN(timeB) ? 0 : timeB;
      return safeB - safeA;
    });
  }, [orders]);

  const counts = useMemo(() => {
    let active = 0;
    let completed = 0;
    for (const order of sortedOrders) {
      if (isOrderActive(order.status)) {
        active += 1;
      } else {
        completed += 1;
      }
    }
    return {
      all: sortedOrders.length,
      active,
      completed,
    };
  }, [sortedOrders]);

  const filteredOrders = useMemo(() => {
    if (selectedFilter === "active") {
      return sortedOrders.filter((order) => isOrderActive(order.status));
    }
    if (selectedFilter === "completed") {
      return sortedOrders.filter((order) => !isOrderActive(order.status));
    }
    return sortedOrders;
  }, [sortedOrders, selectedFilter]);

  const filterOptions: { key: OrderFilter; label: string; count: number }[] = [
    { key: "all", label: "Усі", count: counts.all },
    { key: "active", label: "Активні", count: counts.active },
    { key: "completed", label: "Завершені", count: counts.completed },
  ];

  const handleOpenCompany = useCallback(
    (companyId: string) => {
      router.push({
        pathname: "/company/[id]",
        params: { id: companyId },
      });
    },
    [router]
  );

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: THEME.colors.background }}
    >
      {/* Header */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 14,
          paddingBottom: 14,
          borderBottomWidth: 1,
          borderBottomColor: THEME.colors.inputBg,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text
            style={{
              fontFamily: THEME.fonts.bold,
              fontSize: 24,
              lineHeight: 30,
              color: THEME.colors.headingGreen,
            }}
          >
            Замовлення
          </Text>
          {counts.all > 0 ? (
            <View
              style={{
                marginLeft: 10,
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
                {counts.all}
              </Text>
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          onPress={() => {
            void refetch();
          }}
          disabled={isFetching}
          activeOpacity={0.7}
          accessibilityLabel="Оновити список замовлень"
          style={{
            width: 38,
            height: 38,
            borderRadius: 14,
            backgroundColor: THEME.colors.inputBg,
            alignItems: "center",
            justifyContent: "center",
            opacity: isFetching ? 0.6 : 1,
          }}
        >
          {isFetching && !isLoading ? (
            <ActivityIndicator size="small" color={THEME.colors.primary} />
          ) : (
            <Ionicons
              name="refresh-outline"
              size={19}
              color={THEME.colors.headingGreen}
            />
          )}
        </TouchableOpacity>
      </View>

      {/* Filter Pills */}
      {counts.all > 0 ? (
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
            {filterOptions.map((option) => {
              const active = selectedFilter === option.key;
              return (
                <TouchableOpacity
                  key={option.key}
                  onPress={() => setSelectedFilter(option.key)}
                  activeOpacity={0.75}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 15,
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
                    {option.label}
                  </Text>
                  <View
                    style={{
                      marginLeft: 6,
                      minWidth: 20,
                      paddingHorizontal: 6,
                      paddingVertical: 1,
                      borderRadius: 99,
                      backgroundColor: active
                        ? "rgba(255, 255, 255, 0.22)"
                        : THEME.colors.inputBg,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: THEME.fonts.semiBold,
                        fontSize: 11,
                        color: active
                          ? THEME.colors.white
                          : THEME.colors.textPlaceholder,
                      }}
                    >
                      {option.count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Main Content */}
      {isLoading && sortedOrders.length === 0 ? (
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
            }}
          >
            Завантажуємо ваші замовлення...
          </Text>
        </View>
      ) : isError && sortedOrders.length === 0 ? (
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
            Не вдалося завантажити замовлення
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
      ) : sortedOrders.length === 0 ? (
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: THEME.layout.screenPaddingX,
            paddingBottom: 100,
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
        >
          <View
            style={{
              width: 82,
              height: 82,
              borderRadius: 28,
              backgroundColor: WARM_TINT,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 18,
            }}
          >
            <Ionicons
              name="receipt-outline"
              size={38}
              color={THEME.colors.primary}
            />
          </View>
          <Text
            style={{
              fontFamily: THEME.fonts.bold,
              fontSize: 22,
              lineHeight: 28,
              color: THEME.colors.headingGreen,
              textAlign: "center",
            }}
          >
            Замовлень ще немає
          </Text>
          <Text
            style={{
              marginTop: 8,
              fontFamily: THEME.fonts.regular,
              fontSize: 15,
              lineHeight: 22,
              color: THEME.colors.textPlaceholder,
              textAlign: "center",
            }}
          >
            Тут зʼявиться історія ваших замовлень та їх актуальний статус
            доставки.
          </Text>
          <PrimaryButton
            title="Переглянути заклади"
            onPress={() => router.replace("/(tabs)")}
            style={{ marginTop: 24 }}
          />
        </ScrollView>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              branchInfo={
                item.branchId ? branchLookup.get(item.branchId) : undefined
              }
              onOpenCompany={handleOpenCompany}
            />
          )}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 16,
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
                  width: 72,
                  height: 72,
                  borderRadius: 24,
                  backgroundColor: WARM_TINT,
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                }}
              >
                <Ionicons
                  name={
                    selectedFilter === "active"
                      ? "time-outline"
                      : "checkmark-done-outline"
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
                {selectedFilter === "active"
                  ? "Немає активних замовлень"
                  : "Немає завершених замовлень"}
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
                {selectedFilter === "active"
                  ? "Усі ваші попередні замовлення вже завершено."
                  : "Ваші поточні замовлення ще в процесі виконання."}
              </Text>
              <PrimaryButton
                title="Показати всі замовлення"
                onPress={() => setSelectedFilter("all")}
                style={{ marginTop: 22 }}
              />
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
