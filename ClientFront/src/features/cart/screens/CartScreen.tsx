import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import PrimaryButton from "@/components/PrimaryButton";
import { THEME } from "@/constants/theme";
import {
  ClientCartItem,
  useClearCartMutation,
  useCreateOrderMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemQuantityMutation,
} from "@/store/service/apiCompanies";
import {
  getApiErrorMessage,
  isMultipleBranchesError,
} from "@/utils/apiError";

const WARM_TINT = "#FDF1EA";
const SOFT_GREEN_TINT = "#EFF7EC";
const ERROR_TINT = "#FDECEC";
const ERROR_BORDER = "#F3B8B8";
const WARNING_TINT = "#FFF7E6";
const WARNING_BORDER = "#F6D59B";
const WARNING_TEXT = "#9A5B00";

interface BranchCartGroup {
  branchId: string;
  companyId: string;
  companyName: string;
  companyIconUrl: string | null;
  branchAddress: string;
  items: ClientCartItem[];
  totalPrice: number;
}

interface OrderErrorState {
  message: string;
  isMultipleBranches: boolean;
}

interface OrderSuccessState {
  companyName: string;
  branchAddress: string;
  itemsCount: number;
  totalPrice: number;
}

function formatPrice(price: number): string {
  return Number.isInteger(price) ? `${price} ₴` : `${price.toFixed(2)} ₴`;
}

function CartItemRow({
  item,
  selected,
  isBusy,
  onToggle,
  onIncrement,
  onDecrement,
  onRemove,
}: {
  item: ClientCartItem;
  selected: boolean;
  isBusy: boolean;
  onToggle: (id: string) => void;
  onIncrement: (item: ClientCartItem) => void;
  onDecrement: (item: ClientCartItem) => void;
  onRemove: (item: ClientCartItem) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(item.product.imageUrl) && !imageFailed;
  const lineTotal = item.product.price * item.quantity;

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        paddingVertical: 14,
        borderTopWidth: 1,
        borderTopColor: THEME.colors.inputBg,
      }}
    >
      {/* Selection Checkbox */}
      <TouchableOpacity
        onPress={() => onToggle(item.id)}
        hitSlop={8}
        activeOpacity={0.7}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        style={{ paddingTop: 2, paddingRight: 10 }}
      >
        <Ionicons
          name={selected ? "checkbox" : "square-outline"}
          size={24}
          color={selected ? THEME.colors.headingGreen : THEME.colors.inputBorder}
        />
      </TouchableOpacity>

      {/* Product Thumbnail */}
      <View
        style={{
          width: 60,
          height: 60,
          borderRadius: 14,
          backgroundColor: WARM_TINT,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {showImage ? (
          <Image
            source={{ uri: item.product.imageUrl! }}
            resizeMode="cover"
            style={{ width: "100%", height: "100%" }}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Ionicons
            name="fast-food-outline"
            size={22}
            color={THEME.colors.primary}
          />
        )}
      </View>

      {/* Details + Controls */}
      <View style={{ flex: 1, marginLeft: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <Text
            numberOfLines={2}
            style={{
              flex: 1,
              paddingRight: 8,
              fontFamily: THEME.fonts.bold,
              fontSize: 15,
              lineHeight: 20,
              color: THEME.colors.textPrimary,
            }}
          >
            {item.product.name}
          </Text>

          <TouchableOpacity
            onPress={() => onRemove(item)}
            disabled={isBusy}
            hitSlop={8}
            accessibilityLabel="Видалити позицію"
            style={{ opacity: isBusy ? 0.45 : 0.8, paddingTop: 2 }}
          >
            <Ionicons
              name="trash-outline"
              size={18}
              color={THEME.colors.textPlaceholder}
            />
          </TouchableOpacity>
        </View>

        <Text
          style={{
            marginTop: 2,
            fontFamily: THEME.fonts.regular,
            fontSize: 12,
            color: THEME.colors.textPlaceholder,
          }}
        >
          {formatPrice(item.product.price)} / шт.
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 10,
          }}
        >
          <Text
            style={{
              fontFamily: THEME.fonts.bold,
              fontSize: 16,
              color: THEME.colors.primary,
            }}
          >
            {formatPrice(lineTotal)}
          </Text>

          {/* Quantity Stepper */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: WARM_TINT,
              borderRadius: THEME.layout.buttonRadius,
              paddingHorizontal: 4,
              paddingVertical: 3,
              minWidth: 102,
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              onPress={() => onDecrement(item)}
              disabled={isBusy}
              activeOpacity={0.7}
              hitSlop={6}
              accessibilityLabel="Зменшити кількість"
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: THEME.colors.white,
                alignItems: "center",
                justifyContent: "center",
                opacity: isBusy ? 0.5 : 1,
              }}
            >
              <Ionicons
                name={item.quantity === 1 ? "trash-outline" : "remove"}
                size={15}
                color={
                  item.quantity === 1
                    ? THEME.colors.error
                    : THEME.colors.primary
                }
              />
            </TouchableOpacity>

            <View
              style={{
                minWidth: 28,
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
                    fontSize: 14,
                    color: THEME.colors.headingGreen,
                  }}
                >
                  {item.quantity}
                </Text>
              )}
            </View>

            <TouchableOpacity
              onPress={() => onIncrement(item)}
              disabled={isBusy}
              activeOpacity={0.7}
              hitSlop={6}
              accessibilityLabel="Збільшити кількість"
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: THEME.colors.primary,
                alignItems: "center",
                justifyContent: "center",
                opacity: isBusy ? 0.5 : 1,
              }}
            >
              <Ionicons name="add" size={15} color={THEME.colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const router = useRouter();
  const {
    data: cart,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCartQuery();

  const [updateCartItemQuantity] = useUpdateCartItemQuantityMutation();
  const [removeCartItem] = useRemoveCartItemMutation();
  const [clearCart, { isLoading: isClearing }] = useClearCartMutation();
  const [createOrder, { isLoading: isOrdering }] = useCreateOrderMutation();

  const cartItems = cart?.items ?? [];

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<OrderErrorState | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<OrderSuccessState | null>(
    null
  );

  // Sync selection with server cart: auto-select newly added items, prune removed ones
  useEffect(() => {
    const currentIds = new Set(cartItems.map((item) => item.id));
    const newlyAddedIds = cartItems
      .filter((item) => !seenIdsRef.current.has(item.id))
      .map((item) => item.id);

    seenIdsRef.current = currentIds;

    setSelectedIds((prev) => {
      const kept = prev.filter((id) => currentIds.has(id));
      const merged = [...kept, ...newlyAddedIds];
      if (
        merged.length === prev.length &&
        merged.every((id, index) => id === prev[index])
      ) {
        return prev;
      }
      return merged;
    });
  }, [cartItems]);

  const groups = useMemo<BranchCartGroup[]>(() => {
    const map = new Map<string, BranchCartGroup>();
    for (const item of cartItems) {
      const existing = map.get(item.branchId);
      const lineTotal = item.product.price * item.quantity;
      if (existing) {
        existing.items.push(item);
        existing.totalPrice += lineTotal;
      } else {
        map.set(item.branchId, {
          branchId: item.branchId,
          companyId: item.companyId,
          companyName: item.companyName || "Заклад",
          companyIconUrl: item.companyIconUrl,
          branchAddress: item.branchAddress,
          items: [item],
          totalPrice: lineTotal,
        });
      }
    }
    return Array.from(map.values());
  }, [cartItems]);

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedItems = useMemo(
    () => cartItems.filter((item) => selectedIdSet.has(item.id)),
    [cartItems, selectedIdSet]
  );

  const selectedBranchIds = useMemo(
    () => Array.from(new Set(selectedItems.map((item) => item.branchId))),
    [selectedItems]
  );

  const selectedSummary = useMemo(() => {
    let totalQuantity = 0;
    let totalPrice = 0;
    for (const item of selectedItems) {
      totalQuantity += item.quantity;
      totalPrice += item.product.price * item.quantity;
    }
    return { totalQuantity, totalPrice };
  }, [selectedItems]);

  const totalCartQuantity = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleToggleItem = (id: string) => {
    setOrderError(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  const handleSelectOnlyGroup = (group: BranchCartGroup) => {
    setOrderError(null);
    setSelectedIds(group.items.map((item) => item.id));
  };

  const handleToggleGroup = (group: BranchCartGroup) => {
    setOrderError(null);
    const groupIds = group.items.map((item) => item.id);
    const allSelected = groupIds.every((id) => selectedIdSet.has(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !groupIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...groupIds])));
    }
  };

  const handleIncrement = async (item: ClientCartItem) => {
    if (busyItemId) return;
    setOrderError(null);
    setBusyItemId(item.id);
    try {
      await updateCartItemQuantity({
        cartItemId: item.id,
        quantity: item.quantity + 1,
      }).unwrap();
    } catch (err) {
      Alert.alert("Помилка оновлення кошика", getApiErrorMessage(err));
    } finally {
      setBusyItemId(null);
    }
  };

  const handleDecrement = async (item: ClientCartItem) => {
    if (busyItemId) return;
    setOrderError(null);
    setBusyItemId(item.id);
    try {
      if (item.quantity <= 1) {
        await removeCartItem(item.id).unwrap();
      } else {
        await updateCartItemQuantity({
          cartItemId: item.id,
          quantity: item.quantity - 1,
        }).unwrap();
      }
    } catch (err) {
      Alert.alert("Помилка оновлення кошика", getApiErrorMessage(err));
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRemove = async (item: ClientCartItem) => {
    if (busyItemId) return;
    setOrderError(null);
    setBusyItemId(item.id);
    try {
      await removeCartItem(item.id).unwrap();
    } catch (err) {
      Alert.alert("Не вдалося видалити товар", getApiErrorMessage(err));
    } finally {
      setBusyItemId(null);
    }
  };

  const handleClearCart = () => {
    if (cartItems.length === 0 || isClearing) return;
    Alert.alert(
      "Очистити кошик?",
      "Усі додані позиції будуть видалені з кошика.",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Очистити",
          style: "destructive",
          onPress: async () => {
            setOrderError(null);
            try {
              await clearCart().unwrap();
            } catch (err) {
              Alert.alert("Помилка", getApiErrorMessage(err));
            }
          },
        },
      ]
    );
  };

  const handlePlaceOrder = async () => {
    if (selectedItems.length === 0 || isOrdering) return;

    setOrderError(null);
    const idsToOrder = selectedItems.map((item) => item.id);
    const orderedSnapshot = {
      companyName: selectedItems[0]?.companyName || "Заклад",
      branchAddress: selectedItems[0]?.branchAddress || "",
      itemsCount: selectedSummary.totalQuantity,
      totalPrice: selectedSummary.totalPrice,
    };

    try {
      await createOrder(idsToOrder).unwrap();
      setOrderSuccess(orderedSnapshot);
    } catch (err) {
      const multipleBranches = isMultipleBranchesError(err);
      const message = getApiErrorMessage(err);

      setOrderError({
        message,
        isMultipleBranches: multipleBranches,
      });
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });

      Alert.alert(
        multipleBranches
          ? "Замовлення лише з одного закладу"
          : "Не вдалося оформити замовлення",
        message
      );
    }
  };

  const hasMultipleBranchesSelected = selectedBranchIds.length > 1;
  const hasMultipleGroupsInCart = groups.length > 1;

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
            Кошик
          </Text>
          {totalCartQuantity > 0 ? (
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
                {totalCartQuantity} шт.
              </Text>
            </View>
          ) : null}
        </View>

        {cartItems.length > 0 ? (
          <TouchableOpacity
            onPress={handleClearCart}
            disabled={isClearing}
            activeOpacity={0.7}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: THEME.layout.buttonRadius,
              backgroundColor: ERROR_TINT,
              opacity: isClearing ? 0.5 : 1,
            }}
          >
            <Ionicons
              name="trash-outline"
              size={15}
              color={THEME.colors.error}
            />
            <Text
              style={{
                marginLeft: 5,
                fontFamily: THEME.fonts.semiBold,
                fontSize: 13,
                color: THEME.colors.error,
              }}
            >
              Очистити
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Main Body */}
      {isLoading && cartItems.length === 0 ? (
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
            Завантажуємо кошик...
          </Text>
        </View>
      ) : isError && cartItems.length === 0 ? (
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
            Не вдалося завантажити кошик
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
      ) : cartItems.length === 0 ? (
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
              name="cart-outline"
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
            Кошик порожній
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
            Оберіть заклад та додайте улюблені страви, щоб оформити замовлення.
          </Text>
          <PrimaryButton
            title="Переглянути заклади"
            onPress={() => router.replace("/(tabs)")}
            style={{ marginTop: 24 }}
          />
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView
            ref={scrollViewRef}
            style={{ flex: 1 }}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 24,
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
            {/* Non-blocking informational notice when items from >1 restaurant/branch are selected */}
            {hasMultipleBranchesSelected && !orderError ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  backgroundColor: WARNING_TINT,
                  borderWidth: 1.5,
                  borderColor: WARNING_BORDER,
                  borderRadius: 18,
                  padding: 14,
                  marginBottom: 14,
                }}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={WARNING_TEXT}
                  style={{ marginTop: 1 }}
                />
                <Text
                  style={{
                    flex: 1,
                    marginLeft: 10,
                    fontFamily: THEME.fonts.medium,
                    fontSize: 13,
                    lineHeight: 19,
                    color: WARNING_TEXT,
                  }}
                >
                  Обрано товари з {selectedBranchIds.length} різних закладів
                  (філій). Одне замовлення можна оформити лише з одного закладу
                  — скористайтеся кнопкою «Обрати лише цей» на потрібному
                  закладі.
                </Text>
              </View>
            ) : null}

            {/* Backend Error Banner (prominently handles "Only one branch is allowed" & other API errors) */}
            {orderError ? (
              <View
                style={{
                  backgroundColor: ERROR_TINT,
                  borderWidth: 1.5,
                  borderColor: ERROR_BORDER,
                  borderRadius: 20,
                  padding: 16,
                  marginBottom: 16,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "flex-start",
                      flex: 1,
                      paddingRight: 8,
                    }}
                  >
                    <Ionicons
                      name="alert-circle"
                      size={22}
                      color={THEME.colors.error}
                      style={{ marginTop: 1 }}
                    />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text
                        style={{
                          fontFamily: THEME.fonts.bold,
                          fontSize: 15,
                          lineHeight: 20,
                          color: THEME.colors.error,
                        }}
                      >
                        {orderError.isMultipleBranches
                          ? "Замовлення лише з одного закладу"
                          : "Помилка оформлення замовлення"}
                      </Text>
                      <Text
                        style={{
                          marginTop: 4,
                          fontFamily: THEME.fonts.regular,
                          fontSize: 13,
                          lineHeight: 19,
                          color: THEME.colors.textPrimary,
                        }}
                      >
                        {orderError.message}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => setOrderError(null)}
                    hitSlop={8}
                    accessibilityLabel="Закрити повідомлення про помилку"
                  >
                    <Ionicons
                      name="close"
                      size={20}
                      color={THEME.colors.error}
                    />
                  </TouchableOpacity>
                </View>

                {orderError.isMultipleBranches && groups.length > 1 ? (
                  <View
                    style={{
                      flexDirection: "row",
                      flexWrap: "wrap",
                      gap: 8,
                      marginTop: 12,
                    }}
                  >
                    {groups.map((group) => (
                      <TouchableOpacity
                        key={group.branchId}
                        onPress={() => handleSelectOnlyGroup(group)}
                        activeOpacity={0.75}
                        style={{
                          backgroundColor: THEME.colors.white,
                          borderWidth: 1,
                          borderColor: ERROR_BORDER,
                          borderRadius: THEME.layout.buttonRadius,
                          paddingHorizontal: 12,
                          paddingVertical: 6,
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: THEME.fonts.semiBold,
                            fontSize: 12,
                            color: THEME.colors.headingGreen,
                          }}
                        >
                          Обрати: {group.companyName}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* Branch Groups */}
            {groups.map((group) => {
              const allGroupSelected = group.items.every((item) =>
                selectedIdSet.has(item.id)
              );

              return (
                <View
                  key={group.branchId}
                  style={{
                    backgroundColor: THEME.colors.white,
                    borderRadius: 24,
                    borderWidth: 1.5,
                    borderColor: THEME.colors.inputBg,
                    paddingHorizontal: 16,
                    paddingTop: 16,
                    paddingBottom: 4,
                    marginBottom: 16,
                    shadowColor: "#121212",
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.04,
                    shadowRadius: 8,
                    elevation: 2,
                  }}
                >
                  {/* Group Header */}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => handleToggleGroup(group)}
                      activeOpacity={0.75}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        flex: 1,
                        paddingRight: 8,
                      }}
                    >
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 14,
                          backgroundColor: THEME.colors.headingGreen,
                          alignItems: "center",
                          justifyContent: "center",
                          overflow: "hidden",
                        }}
                      >
                        {group.companyIconUrl ? (
                          <Image
                            source={{ uri: group.companyIconUrl }}
                            resizeMode="cover"
                            style={{ width: "100%", height: "100%" }}
                          />
                        ) : (
                          <Text
                            style={{
                              fontFamily: THEME.fonts.bold,
                              fontSize: 17,
                              color: THEME.colors.white,
                            }}
                          >
                            {group.companyName.trim().charAt(0).toUpperCase() ||
                              "H"}
                          </Text>
                        )}
                      </View>

                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: THEME.fonts.bold,
                            fontSize: 16,
                            lineHeight: 22,
                            color: THEME.colors.headingGreen,
                          }}
                        >
                          {group.companyName}
                        </Text>
                        {group.branchAddress ? (
                          <Text
                            numberOfLines={1}
                            style={{
                              fontFamily: THEME.fonts.regular,
                              fontSize: 12,
                              color: THEME.colors.textPlaceholder,
                            }}
                          >
                            {group.branchAddress}
                          </Text>
                        ) : null}
                      </View>
                    </TouchableOpacity>

                    {hasMultipleGroupsInCart ? (
                      <TouchableOpacity
                        onPress={() => handleSelectOnlyGroup(group)}
                        activeOpacity={0.75}
                        style={{
                          backgroundColor:
                            allGroupSelected && selectedBranchIds.length === 1
                              ? THEME.colors.headingGreen
                              : SOFT_GREEN_TINT,
                          paddingHorizontal: 11,
                          paddingVertical: 6,
                          borderRadius: THEME.layout.buttonRadius,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: THEME.fonts.semiBold,
                            fontSize: 12,
                            color:
                              allGroupSelected && selectedBranchIds.length === 1
                                ? THEME.colors.white
                                : THEME.colors.headingGreen,
                          }}
                        >
                          {allGroupSelected && selectedBranchIds.length === 1
                            ? "Обрано"
                            : "Лише цей"}
                        </Text>
                      </TouchableOpacity>
                    ) : (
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
                            fontFamily: THEME.fonts.bold,
                            fontSize: 13,
                            color: THEME.colors.primary,
                          }}
                        >
                          {formatPrice(group.totalPrice)}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Group Items */}
                  {group.items.map((item) => (
                    <CartItemRow
                      key={item.id}
                      item={item}
                      selected={selectedIdSet.has(item.id)}
                      isBusy={busyItemId === item.id || isOrdering}
                      onToggle={handleToggleItem}
                      onIncrement={handleIncrement}
                      onDecrement={handleDecrement}
                      onRemove={handleRemove}
                    />
                  ))}
                </View>
              );
            })}
          </ScrollView>

          {/* Checkout Footer */}
          <View
            style={{
              paddingHorizontal: 20,
              paddingTop: 14,
              paddingBottom: 104,
              backgroundColor: THEME.colors.white,
              borderTopWidth: 1,
              borderTopColor: THEME.colors.inputBg,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <View>
                <Text
                  style={{
                    fontFamily: THEME.fonts.medium,
                    fontSize: 13,
                    color: THEME.colors.textPlaceholder,
                  }}
                >
                  Обрано товарів: {selectedSummary.totalQuantity}
                </Text>
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 22,
                    lineHeight: 28,
                    color: THEME.colors.headingGreen,
                  }}
                >
                  {formatPrice(selectedSummary.totalPrice)}
                </Text>
              </View>

              <PrimaryButton
                title="Замовити"
                onPress={handlePlaceOrder}
                disabled={selectedItems.length === 0}
                loading={isOrdering}
                width={176}
              />
            </View>
          </View>
        </View>
      )}

      {/* Order Success Modal */}
      <Modal
        visible={orderSuccess !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOrderSuccess(null)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(18, 18, 18, 0.48)",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 24,
          }}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: THEME.colors.white,
              borderRadius: 28,
              padding: 24,
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 24,
                backgroundColor: SOFT_GREEN_TINT,
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 16,
              }}
            >
              <Ionicons
                name="checkmark-circle"
                size={42}
                color={THEME.colors.headingGreen}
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
              Замовлення оформлено!
            </Text>

            {orderSuccess ? (
              <View
                style={{
                  width: "100%",
                  backgroundColor: "#F7F7F7",
                  borderRadius: 18,
                  padding: 14,
                  marginTop: 16,
                }}
              >
                <Text
                  style={{
                    fontFamily: THEME.fonts.bold,
                    fontSize: 15,
                    color: THEME.colors.textPrimary,
                    textAlign: "center",
                  }}
                >
                  {orderSuccess.companyName}
                </Text>
                {orderSuccess.branchAddress ? (
                  <Text
                    style={{
                      marginTop: 2,
                      fontFamily: THEME.fonts.regular,
                      fontSize: 13,
                      color: THEME.colors.textPlaceholder,
                      textAlign: "center",
                    }}
                  >
                    {orderSuccess.branchAddress}
                  </Text>
                ) : null}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: 12,
                    paddingTop: 10,
                    borderTopWidth: 1,
                    borderTopColor: THEME.colors.inputBg,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: THEME.fonts.medium,
                      fontSize: 14,
                      color: THEME.colors.textPlaceholder,
                    }}
                  >
                    Позицій: {orderSuccess.itemsCount}
                  </Text>
                  <Text
                    style={{
                      fontFamily: THEME.fonts.bold,
                      fontSize: 15,
                      color: THEME.colors.primary,
                    }}
                  >
                    {formatPrice(orderSuccess.totalPrice)}
                  </Text>
                </View>
              </View>
            ) : null}

            <PrimaryButton
              title="Мої замовлення"
              onPress={() => {
                setOrderSuccess(null);
                router.replace("/(tabs)/orders");
              }}
              style={{ width: "100%", marginTop: 20 }}
            />

            <TouchableOpacity
              onPress={() => {
                setOrderSuccess(null);
                if (cartItems.length === 0) {
                  router.replace("/(tabs)");
                }
              }}
              activeOpacity={0.7}
              style={{ marginTop: 14, paddingVertical: 6 }}
            >
              <Text
                style={{
                  fontFamily: THEME.fonts.semiBold,
                  fontSize: 14,
                  color: THEME.colors.headingGreen,
                }}
              >
                {cartItems.length > 0
                  ? `Повернутися до кошика (${totalCartQuantity})`
                  : "До закладів"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
