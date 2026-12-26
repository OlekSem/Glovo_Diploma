import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import { useAppSelector } from "@/store";
import {
  ClientCartItem,
  ClientProduct,
  useAddToCartMutation,
  useGetCartQuery,
  useGetCompaniesQuery,
  useGetCompanyMenuQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemQuantityMutation,
} from "@/store/service/apiCompanies";
import { getApiErrorMessage } from "@/utils/apiError";

const WARM_TINT = "#FDF1EA";
const SOFT_GREEN_TINT = "#EFF7EC";

function formatPrice(price: number): string {
  return Number.isInteger(price) ? `${price} ₴` : `${price.toFixed(2)} ₴`;
}

interface ProductCardProps {
  product: ClientProduct;
  branchProductId: string | null;
  cartItem?: ClientCartItem;
  isBusy: boolean;
  onAdd: (branchProductId: string) => void;
  onIncrement: (cartItem: ClientCartItem) => void;
  onDecrement: (cartItem: ClientCartItem) => void;
}

function ProductCard({
  product,
  branchProductId,
  cartItem,
  isBusy,
  onAdd,
  onIncrement,
  onDecrement,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(product.imageUrl) && !imageFailed;

  const metaParts: string[] = [];
  if (product.weightOrVolume != null) {
    metaParts.push(
      product.weightType
        ? `${product.weightOrVolume} ${product.weightType}`
        : String(product.weightOrVolume)
    );
  }
  if (product.calories != null) {
    metaParts.push(`${product.calories} ккал`);
  }

  return (
    <View
      style={{
        backgroundColor: THEME.colors.white,
        borderRadius: 20,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1.5,
        borderColor: cartItem ? THEME.colors.primary : THEME.colors.inputBg,
        shadowColor: "#121212",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 1,
      }}
    >
      <View style={{ flexDirection: "row" }}>
        <View
          style={{
            flex: 1,
            paddingRight: 12,
            justifyContent: "space-between",
          }}
        >
          <View>
            <Text
              numberOfLines={2}
              style={{
                fontFamily: THEME.fonts.bold,
                fontSize: 16,
                lineHeight: 22,
                color: THEME.colors.textPrimary,
              }}
            >
              {product.name}
            </Text>
            {product.description ? (
              <Text
                numberOfLines={2}
                style={{
                  marginTop: 4,
                  fontFamily: THEME.fonts.regular,
                  fontSize: 13,
                  lineHeight: 18,
                  color: THEME.colors.textPlaceholder,
                }}
              >
                {product.description}
              </Text>
            ) : null}
          </View>

          {metaParts.length > 0 ? (
            <Text
              style={{
                marginTop: 8,
                fontFamily: THEME.fonts.medium,
                fontSize: 12,
                color: THEME.colors.textPlaceholder,
              }}
            >
              {metaParts.join(" · ")}
            </Text>
          ) : null}
        </View>

        <View
          style={{
            width: 88,
            height: 88,
            borderRadius: 18,
            backgroundColor: WARM_TINT,
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {showImage ? (
            <Image
              source={{ uri: product.imageUrl! }}
              resizeMode="cover"
              style={{ width: "100%", height: "100%" }}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <Ionicons
              name="fast-food-outline"
              size={28}
              color={THEME.colors.primary}
            />
          )}
        </View>
      </View>

      {/* Price & Cart Controls */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 12,
          paddingTop: 10,
          borderTopWidth: 1,
          borderTopColor: THEME.colors.inputBg,
        }}
      >
        <Text
          style={{
            fontFamily: THEME.fonts.bold,
            fontSize: 17,
            color: THEME.colors.primary,
          }}
        >
          {formatPrice(product.price)}
        </Text>

        {cartItem ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: WARM_TINT,
              borderRadius: THEME.layout.buttonRadius,
              paddingHorizontal: 4,
              paddingVertical: 4,
              minWidth: 112,
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              onPress={() => onDecrement(cartItem)}
              disabled={isBusy}
              activeOpacity={0.7}
              hitSlop={6}
              accessibilityLabel="Зменшити кількість"
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: THEME.colors.white,
                alignItems: "center",
                justifyContent: "center",
                opacity: isBusy ? 0.5 : 1,
              }}
            >
              <Ionicons
                name={cartItem.quantity === 1 ? "trash-outline" : "remove"}
                size={16}
                color={
                  cartItem.quantity === 1
                    ? THEME.colors.error
                    : THEME.colors.primary
                }
              />
            </TouchableOpacity>

            <View
              style={{
                minWidth: 32,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isBusy ? (
                <ActivityIndicator size="small" color={THEME.colors.primary} />
              ) : (
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 15,
                    color: THEME.colors.headingGreen,
                  }}
                >
                  {cartItem.quantity}
                </Text>
              )}
            </View>

            <TouchableOpacity
              onPress={() => onIncrement(cartItem)}
              disabled={isBusy}
              activeOpacity={0.7}
              hitSlop={6}
              accessibilityLabel="Збільшити кількість"
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: THEME.colors.primary,
                alignItems: "center",
                justifyContent: "center",
                opacity: isBusy ? 0.5 : 1,
              }}
            >
              <Ionicons name="add" size={16} color={THEME.colors.white} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => {
              if (branchProductId) onAdd(branchProductId);
            }}
            disabled={!branchProductId || isBusy}
            activeOpacity={0.8}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: THEME.colors.primary,
              borderRadius: THEME.layout.buttonRadius,
              paddingHorizontal: 16,
              height: 36,
              minWidth: 108,
              opacity: !branchProductId || isBusy ? 0.55 : 1,
            }}
          >
            {isBusy ? (
              <ActivityIndicator size="small" color={THEME.colors.white} />
            ) : (
              <>
                <Ionicons name="add" size={18} color={THEME.colors.white} />
                <Text
                  style={{
                    marginLeft: 4,
                    fontFamily: THEME.fonts.semiBold,
                    fontSize: 14,
                    color: THEME.colors.white,
                  }}
                >
                  Додати
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function CompanyDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const companyId = Array.isArray(id) ? id[0] : id;

  const { region, locality } = useAppSelector((state) => state.location);

  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const [busyBranchProductId, setBusyBranchProductId] = useState<string | null>(
    null
  );

  const { data: companies = [], isLoading: isCompaniesLoading } =
    useGetCompaniesQuery({ region, locality }, { skip: !region || !locality });

  const { data: cart } = useGetCartQuery();
  const [addToCart] = useAddToCartMutation();
  const [updateCartItemQuantity] = useUpdateCartItemQuantityMutation();
  const [removeCartItem] = useRemoveCartItemMutation();

  const cartItems = cart?.items ?? [];

  const cartItemByBranchProductId = useMemo(() => {
    const map = new Map<string, ClientCartItem>();
    for (const item of cartItems) {
      map.set(item.branchProductId, item);
    }
    return map;
  }, [cartItems]);

  const cartBranchIds = useMemo(
    () => new Set(cartItems.map((item) => item.branchId)),
    [cartItems]
  );

  const cartSummary = useMemo(() => {
    let totalQuantity = 0;
    let totalPrice = 0;
    const branches = new Set<string>();
    for (const item of cartItems) {
      totalQuantity += item.quantity;
      totalPrice += item.product.price * item.quantity;
      branches.add(item.branchId);
    }
    return {
      totalQuantity,
      totalPrice,
      uniqueBranchesCount: branches.size,
    };
  }, [cartItems]);

  const company = useMemo(
    () => companies.find((item) => item.id === companyId),
    [companies, companyId]
  );

  const activeBranchIds = useMemo(() => {
    if (!company) return [];
    if (selectedBranchId) return [selectedBranchId];
    return company.branches.map((branch) => branch.id);
  }, [company, selectedBranchId]);

  const {
    data: menu = [],
    isLoading: isMenuLoading,
    isFetching: isMenuFetching,
    isError: isMenuError,
    error: menuError,
    refetch: refetchMenu,
  } = useGetCompanyMenuQuery(activeBranchIds, {
    skip: activeBranchIds.length === 0,
  });

  const resolveBranchProductId = (product: ClientProduct): string | null => {
    const branchProducts = product.branchProducts ?? [];
    if (branchProducts.length === 0) return null;

    if (selectedBranchId) {
      const exact = branchProducts.find(
        (bp) => bp.branchId === selectedBranchId
      );
      if (exact) return exact.branchProductId;
    }

    // Prefer a branch that already has items in the cart
    const inCartBranch = branchProducts.find((bp) =>
      cartBranchIds.has(bp.branchId)
    );
    if (inCartBranch) return inCartBranch.branchProductId;

    return branchProducts[0].branchProductId;
  };

  const handleAddToCart = async (branchProductId: string) => {
    if (busyBranchProductId) return;
    setBusyBranchProductId(branchProductId);
    try {
      await addToCart({ branchProductId, quantity: 1 }).unwrap();
    } catch (err) {
      Alert.alert("Не вдалося додати товар", getApiErrorMessage(err));
    } finally {
      setBusyBranchProductId(null);
    }
  };

  const handleIncrement = async (cartItem: ClientCartItem) => {
    if (busyBranchProductId) return;
    setBusyBranchProductId(cartItem.branchProductId);
    try {
      await updateCartItemQuantity({
        cartItemId: cartItem.id,
        quantity: cartItem.quantity + 1,
      }).unwrap();
    } catch (err) {
      Alert.alert("Помилка оновлення кошика", getApiErrorMessage(err));
    } finally {
      setBusyBranchProductId(null);
    }
  };

  const handleDecrement = async (cartItem: ClientCartItem) => {
    if (busyBranchProductId) return;
    setBusyBranchProductId(cartItem.branchProductId);
    try {
      if (cartItem.quantity <= 1) {
        await removeCartItem(cartItem.id).unwrap();
      } else {
        await updateCartItemQuantity({
          cartItemId: cartItem.id,
          quantity: cartItem.quantity - 1,
        }).unwrap();
      }
    } catch (err) {
      Alert.alert("Помилка оновлення кошика", getApiErrorMessage(err));
    } finally {
      setBusyBranchProductId(null);
    }
  };

  if (isCompaniesLoading && !company) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: THEME.colors.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color={THEME.colors.primary} />
      </SafeAreaView>
    );
  }

  if (!company) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: THEME.colors.background,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: THEME.layout.screenPaddingX,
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
            name="storefront-outline"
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
          Заклад не знайдено
        </Text>
        <Text
          style={{
            marginTop: 6,
            fontFamily: THEME.fonts.regular,
            fontSize: 14,
            color: THEME.colors.textPlaceholder,
            textAlign: "center",
          }}
        >
          Можливо, він недоступний у вибраній локації.
        </Text>
        <PrimaryButton
          title="Повернутися до списку"
          onPress={() => router.back()}
          style={{ marginTop: 22 }}
        />
      </SafeAreaView>
    );
  }

  const showBanner = Boolean(company.bannerUrl) && !bannerFailed;
  const showIcon = Boolean(company.iconUrl) && !iconFailed;
  const categoryLine = [company.category, company.subcategory]
    .filter(Boolean)
    .join(" · ");

  return (
    <View style={{ flex: 1, backgroundColor: THEME.colors.background }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: cartItems.length > 0 ? 128 : 44,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isMenuFetching && !isMenuLoading}
            onRefresh={() => {
              void refetchMenu();
            }}
            tintColor={THEME.colors.primary}
            colors={[THEME.colors.primary]}
          />
        }
      >
        {/* Hero Banner */}
        <View
          style={{
            position: "relative",
            height: 208,
            width: "100%",
            backgroundColor: WARM_TINT,
          }}
        >
          {showBanner ? (
            <Image
              source={{ uri: company.bannerUrl! }}
              resizeMode="cover"
              style={{ width: "100%", height: "100%" }}
              onError={() => setBannerFailed(true)}
            />
          ) : (
            <View
              style={{
                width: "100%",
                height: "100%",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: WARM_TINT,
              }}
            >
              <View
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 24,
                  backgroundColor: THEME.colors.white,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="storefront-outline"
                  size={34}
                  color={THEME.colors.primary}
                />
              </View>
            </View>
          )}

          {/* Back button matching AuthHeader */}
          <SafeAreaView
            edges={["top"]}
            style={{ position: "absolute", top: 0, left: 0, right: 0 }}
          >
            <View
              style={{
                paddingHorizontal: 20,
                paddingTop: 12,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => router.back()}
                activeOpacity={0.7}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Назад"
                style={{
                  width: THEME.layout.backButtonSize,
                  height: THEME.layout.backButtonSize,
                  borderRadius: THEME.layout.backButtonRadius,
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  alignItems: "center",
                  justifyContent: "center",
                  shadowColor: "#121212",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 6,
                  elevation: 3,
                }}
              >
                <Ionicons
                  name="arrow-back"
                  size={20}
                  color={THEME.colors.textPrimary}
                />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          {/* Company Logo */}
          <View
            style={{
              position: "absolute",
              bottom: -30,
              left: 20,
              width: 68,
              height: 68,
              borderRadius: 22,
              backgroundColor: THEME.colors.white,
              borderWidth: 3,
              borderColor: THEME.colors.white,
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              shadowColor: "#121212",
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            {showIcon ? (
              <Image
                source={{ uri: company.iconUrl! }}
                resizeMode="cover"
                style={{ width: "100%", height: "100%" }}
                onError={() => setIconFailed(true)}
              />
            ) : (
              <View
                style={{
                  width: "100%",
                  height: "100%",
                  backgroundColor: THEME.colors.headingGreen,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 26,
                    color: THEME.colors.white,
                  }}
                >
                  {company.name.trim().charAt(0).toUpperCase() || "H"}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Company Details Header */}
        <View
          style={{
            backgroundColor: THEME.colors.background,
            paddingHorizontal: 20,
            paddingTop: 42,
            paddingBottom: 20,
            borderBottomWidth: 1,
            borderBottomColor: THEME.colors.inputBg,
          }}
        >
          <Text
            style={{
              fontFamily: THEME.fonts.bold,
              fontSize: 24,
              lineHeight: 32,
              color: THEME.colors.headingGreen,
            }}
          >
            {company.name}
          </Text>

          {categoryLine ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 8,
              }}
            >
              <View
                style={{
                  backgroundColor: SOFT_GREEN_TINT,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: THEME.layout.buttonRadius,
                }}
              >
                <Text
                  style={{
                    fontFamily: THEME.fonts.semiBold,
                    fontSize: 12,
                    color: THEME.colors.headingGreen,
                  }}
                >
                  {categoryLine}
                </Text>
              </View>
            </View>
          ) : null}

          {company.description ? (
            <Text
              style={{
                marginTop: 12,
                fontFamily: THEME.fonts.regular,
                fontSize: 15,
                lineHeight: 22,
                color: THEME.colors.textPlaceholder,
              }}
            >
              {company.description}
            </Text>
          ) : null}

          {/* Branches */}
          {company.branches.length > 0 && (
            <View
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: THEME.colors.inputBg,
              }}
            >
              <Text
                style={{
                  fontFamily: THEME.fonts.semiBold,
                  fontSize: 13,
                  color: THEME.colors.textPlaceholder,
                  marginBottom: 10,
                }}
              >
                {company.branches.length > 1
                  ? `Філії у ${locality} (${company.branches.length})`
                  : `Адреса у ${locality}`}
              </Text>

              {company.branches.length > 1 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  <TouchableOpacity
                    onPress={() => setSelectedBranchId(null)}
                    activeOpacity={0.75}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      borderRadius: THEME.layout.buttonRadius,
                      backgroundColor:
                        selectedBranchId === null
                          ? THEME.colors.headingGreen
                          : THEME.colors.background,
                      borderWidth: 1.5,
                      borderColor:
                        selectedBranchId === null
                          ? THEME.colors.headingGreen
                          : THEME.colors.inputBorder,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: THEME.fonts.semiBold,
                        fontSize: 13,
                        color:
                          selectedBranchId === null
                            ? THEME.colors.white
                            : THEME.colors.textPrimary,
                      }}
                    >
                      Усі філії
                    </Text>
                  </TouchableOpacity>

                  {company.branches.map((branch) => {
                    const active = selectedBranchId === branch.id;
                    return (
                      <TouchableOpacity
                        key={branch.id}
                        onPress={() => setSelectedBranchId(branch.id)}
                        activeOpacity={0.75}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingHorizontal: 14,
                          paddingVertical: 9,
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
                        <Ionicons
                          name="location-outline"
                          size={14}
                          color={
                            active
                              ? THEME.colors.white
                              : THEME.colors.primary
                          }
                        />
                        <Text
                          style={{
                            marginLeft: 6,
                            fontFamily: active
                              ? THEME.fonts.semiBold
                              : THEME.fonts.medium,
                            fontSize: 13,
                            color: active
                              ? THEME.colors.white
                              : THEME.colors.textPrimary,
                          }}
                        >
                          {branch.address}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              ) : (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "#F7F7F7",
                    borderRadius: 18,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                  }}
                >
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 12,
                      backgroundColor: WARM_TINT,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color={THEME.colors.primary}
                    />
                  </View>
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: THEME.fonts.semiBold,
                        fontSize: 14,
                        color: THEME.colors.textPrimary,
                      }}
                    >
                      {company.branches[0].address}
                    </Text>
                    {company.branches[0].phone ? (
                      <Text
                        style={{
                          marginTop: 2,
                          fontFamily: THEME.fonts.regular,
                          fontSize: 13,
                          color: THEME.colors.textPlaceholder,
                        }}
                      >
                        {company.branches[0].phone}
                      </Text>
                    ) : null}
                  </View>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Menu Section */}
        <View style={{ paddingHorizontal: 20, paddingTop: 22 }}>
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
              Меню
            </Text>
            {menu.length > 0 ? (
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
                  Позицій: {menu.length}
                </Text>
              </View>
            ) : null}
          </View>

          {isMenuLoading ? (
            <View
              style={{
                paddingVertical: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ActivityIndicator size="large" color={THEME.colors.primary} />
              <Text
                style={{
                  marginTop: 12,
                  fontFamily: THEME.fonts.medium,
                  fontSize: 14,
                  color: THEME.colors.textPlaceholder,
                }}
              >
                Завантажуємо меню...
              </Text>
            </View>
          ) : isMenuError ? (
            <View
              style={{
                backgroundColor: THEME.colors.white,
                borderRadius: 24,
                padding: 24,
                alignItems: "center",
                borderWidth: 1.5,
                borderColor: THEME.colors.inputBg,
              }}
            >
              <Ionicons
                name="alert-circle-outline"
                size={34}
                color={THEME.colors.error}
              />
              <Text
                style={{
                  marginTop: 10,
                  fontFamily: THEME.fonts.bold,
                  fontSize: 17,
                  color: THEME.colors.headingGreen,
                  textAlign: "center",
                }}
              >
                Не вдалося завантажити меню
              </Text>
              <Text
                style={{
                  marginTop: 6,
                  fontFamily: THEME.fonts.regular,
                  fontSize: 13,
                  color: THEME.colors.textPlaceholder,
                  textAlign: "center",
                }}
              >
                {getApiErrorMessage(menuError)}
              </Text>
              <PrimaryButton
                title="Спробувати ще раз"
                onPress={() => {
                  void refetchMenu();
                }}
                style={{ marginTop: 18 }}
              />
            </View>
          ) : menu.length === 0 ? (
            <View
              style={{
                backgroundColor: THEME.colors.white,
                borderRadius: 24,
                padding: 28,
                alignItems: "center",
                borderWidth: 1.5,
                borderColor: THEME.colors.inputBg,
              }}
            >
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 20,
                  backgroundColor: WARM_TINT,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ionicons
                  name="restaurant-outline"
                  size={28}
                  color={THEME.colors.primary}
                />
              </View>
              <Text
                style={{
                  marginTop: 14,
                  fontFamily: THEME.fonts.bold,
                  fontSize: 17,
                  color: THEME.colors.headingGreen,
                  textAlign: "center",
                }}
              >
                Меню поки порожнє
              </Text>
              <Text
                style={{
                  marginTop: 6,
                  fontFamily: THEME.fonts.regular,
                  fontSize: 13,
                  lineHeight: 19,
                  color: THEME.colors.textPlaceholder,
                  textAlign: "center",
                }}
              >
                Цей заклад ще не додав доступні позиції у вибраній філії.
              </Text>
            </View>
          ) : (
            menu.map((product) => {
              const branchProductId = resolveBranchProductId(product);
              const cartItem = branchProductId
                ? cartItemByBranchProductId.get(branchProductId)
                : undefined;

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  branchProductId={branchProductId}
                  cartItem={cartItem}
                  isBusy={
                    branchProductId !== null &&
                    busyBranchProductId === branchProductId
                  }
                  onAdd={handleAddToCart}
                  onIncrement={handleIncrement}
                  onDecrement={handleDecrement}
                />
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Floating Cart Bar */}
      {cartItems.length > 0 && (
        <SafeAreaView
          edges={["bottom"]}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: 20,
            paddingTop: 10,
            paddingBottom: 12,
            backgroundColor: "rgba(255, 255, 255, 0.96)",
            borderTopWidth: 1,
            borderTopColor: THEME.colors.inputBg,
          }}
        >
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/cart")}
            activeOpacity={0.85}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: THEME.colors.headingGreen,
              borderRadius: THEME.layout.buttonRadius,
              paddingHorizontal: 18,
              height: 56,
              shadowColor: "#121212",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.14,
              shadowRadius: 10,
              elevation: 5,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  minWidth: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: THEME.colors.primary,
                  paddingHorizontal: 8,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 13,
                    color: THEME.colors.white,
                  }}
                >
                  {cartSummary.totalQuantity}
                </Text>
              </View>
              <View style={{ marginLeft: 12 }}>
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 15,
                    color: THEME.colors.white,
                  }}
                >
                  Перейти до кошика
                </Text>
                {cartSummary.uniqueBranchesCount > 1 ? (
                  <Text
                    style={{
                      fontFamily: THEME.fonts.medium,
                      fontSize: 11,
                      color: "#FBD5BF",
                    }}
                  >
                    Товари з {cartSummary.uniqueBranchesCount} закладів
                  </Text>
                ) : null}
              </View>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{
                  fontFamily: THEME.fonts.bold,
                  fontSize: 16,
                  color: THEME.colors.white,
                }}
              >
                {formatPrice(cartSummary.totalPrice)}
              </Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color={THEME.colors.white}
                style={{ marginLeft: 8 }}
              />
            </View>
          </TouchableOpacity>
        </SafeAreaView>
      )}
    </View>
  );
}
