import React, { useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "@/constants/theme";
import PrimaryButton from "@/components/PrimaryButton";
import { useMarkOrderPaidMutation, type ClientOrder } from "@/store/service/apiCompanies";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  formatOrderDate,
  formatOrderPrice,
  formatShortOrderNumber,
  getOrderItemsCount,
  getOrderStatusMeta,
  getOrderTotalPrice,
  ORDER_PROGRESS_STEPS,
} from "../utils/orderStatus";

const WARM_TINT = "#FDF1EA";
const MAX_COLLAPSED_ITEMS = 3;

export interface ResolvedOrderBranch {
  companyId: string;
  companyName: string;
  companyIconUrl: string | null;
  branchAddress: string;
}

interface OrderCardProps {
  order: ClientOrder;
  branchInfo?: ResolvedOrderBranch;
  onOpenCompany?: (companyId: string) => void;
}

export default function OrderCard({
  order,
  branchInfo,
  onOpenCompany,
}: OrderCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [markOrderPaid, { isLoading: isPaying }] = useMarkOrderPaidMutation();

  const statusMeta = getOrderStatusMeta(order.status);
  const totalPrice = getOrderTotalPrice(order);
  const totalQuantity = getOrderItemsCount(order);
  const items = order.items ?? [];
  const hasMoreItems = items.length > MAX_COLLAPSED_ITEMS;
  const visibleItems = expanded ? items : items.slice(0, MAX_COLLAPSED_ITEMS);
  const hiddenCount = items.length - MAX_COLLAPSED_ITEMS;
  const formattedDate = formatOrderDate(order.createdAt);
  const shortNumber = formatShortOrderNumber(order.id);
  const showCompanyIcon = Boolean(branchInfo?.companyIconUrl) && !iconFailed;

  const titleText = branchInfo?.companyName
    ? branchInfo.companyName
    : `Замовлення ${shortNumber}`;

  const subtitleParts: string[] = [];
  if (branchInfo?.companyName) {
    subtitleParts.push(shortNumber);
  }
  if (formattedDate) {
    subtitleParts.push(formattedDate);
  }

  return (
    <View
      style={{
        backgroundColor: THEME.colors.white,
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: THEME.colors.inputBg,
        padding: 16,
        marginBottom: 14,
        shadowColor: "#121212",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {/* Top Row: Order / Company Info + Status Pill */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <TouchableOpacity
          activeOpacity={branchInfo && onOpenCompany ? 0.75 : 1}
          disabled={!branchInfo || !onOpenCompany}
          onPress={() => {
            if (branchInfo && onOpenCompany) {
              onOpenCompany(branchInfo.companyId);
            }
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            flex: 1,
          }}
        >
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 14,
              backgroundColor: branchInfo
                ? THEME.colors.headingGreen
                : WARM_TINT,
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {showCompanyIcon ? (
              <Image
                source={{ uri: branchInfo!.companyIconUrl! }}
                resizeMode="cover"
                style={{ width: "100%", height: "100%" }}
                onError={() => setIconFailed(true)}
              />
            ) : branchInfo?.companyName ? (
              <Text
                style={{
                  fontFamily: THEME.fonts.bold,
                  fontSize: 17,
                  color: THEME.colors.white,
                }}
              >
                {branchInfo.companyName.trim().charAt(0).toUpperCase() || "H"}
              </Text>
            ) : (
              <Ionicons
                name="receipt-outline"
                size={20}
                color={THEME.colors.primary}
              />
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
              {titleText}
            </Text>
            {subtitleParts.length > 0 ? (
              <Text
                numberOfLines={1}
                style={{
                  marginTop: 2,
                  fontFamily: THEME.fonts.regular,
                  fontSize: 12,
                  color: THEME.colors.textPlaceholder,
                }}
              >
                {subtitleParts.join(" · ")}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>

        {/* Status Badge */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: statusMeta.backgroundColor,
            paddingHorizontal: 10,
            paddingVertical: 5,
            borderRadius: THEME.layout.buttonRadius,
            maxWidth: "48%",
          }}
        >
          <Ionicons
            name={statusMeta.icon}
            size={14}
            color={statusMeta.color}
          />
          <Text
            numberOfLines={1}
            style={{
              marginLeft: 5,
              fontFamily: THEME.fonts.semiBold,
              fontSize: 12,
              color: statusMeta.color,
              flexShrink: 1,
            }}
          >
            {statusMeta.label}
          </Text>
        </View>
      </View>

      {statusMeta.key === "AwaitingPayment" ? (
        <View style={{ marginTop: 14 }}>
          <PrimaryButton
            title="Підтвердити оплату (тест)"
            loading={isPaying}
            onPress={async () => {
              setPaymentError(null);
              try {
                await markOrderPaid(order.id).unwrap();
              } catch (error) {
                setPaymentError(getApiErrorMessage(error));
              }
            }}
          />
          {paymentError ? <Text style={{ color: THEME.colors.error, marginTop: 8 }}>{paymentError}</Text> : null}
        </View>
      ) : null}

      {statusMeta.key === "Cancelled" && order.cancellationReason ? (
        <Text style={{ color: THEME.colors.error, marginTop: 8 }}>
          Причина скасування: {order.cancellationReason}
        </Text>
      ) : null}

      {/* Branch address if resolved */}
      {branchInfo?.branchAddress ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: 10,
          }}
        >
          <Ionicons
            name="location-outline"
            size={14}
            color={THEME.colors.textPlaceholder}
          />
          <Text
            numberOfLines={1}
            style={{
              marginLeft: 5,
              flex: 1,
              fontFamily: THEME.fonts.regular,
              fontSize: 12,
              color: THEME.colors.textPlaceholder,
            }}
          >
            {branchInfo.branchAddress}
          </Text>
        </View>
      ) : null}

      {/* Progress Bar for Active Orders */}
      {statusMeta.isActive && statusMeta.progressStep !== null ? (
        <View
          style={{
            marginTop: 12,
            backgroundColor: "#F8F8F8",
            borderRadius: 16,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        >
          <Text
            style={{
              fontFamily: THEME.fonts.medium,
              fontSize: 12,
              color: THEME.colors.textPrimary,
              marginBottom: 8,
            }}
          >
            {statusMeta.description}
          </Text>

          <View style={{ flexDirection: "row", gap: 6 }}>
            {ORDER_PROGRESS_STEPS.map((stepLabel, index) => {
              const reached = index <= statusMeta.progressStep!;
              const isCurrent = index === statusMeta.progressStep!;
              return (
                <View key={stepLabel} style={{ flex: 1 }}>
                  <View
                    style={{
                      height: 4,
                      borderRadius: 99,
                      backgroundColor: reached
                        ? isCurrent
                          ? THEME.colors.primary
                          : THEME.colors.headingGreen
                        : THEME.colors.inputBg,
                    }}
                  />
                  <Text
                    numberOfLines={1}
                    style={{
                      marginTop: 5,
                      fontFamily: isCurrent
                        ? THEME.fonts.semiBold
                        : THEME.fonts.regular,
                      fontSize: 10,
                      color: reached
                        ? isCurrent
                          ? THEME.colors.primary
                          : THEME.colors.headingGreen
                        : THEME.colors.textPlaceholder,
                    }}
                  >
                    {stepLabel}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Ordered Items List */}
      {items.length > 0 ? (
        <View
          style={{
            marginTop: 12,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: THEME.colors.inputBg,
          }}
        >
          {visibleItems.map((item, idx) => {
            const lineTotal = item.unitPrice * item.quantity;
            return (
              <View
                key={item.id || `${order.id}-${idx}`}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: idx === visibleItems.length - 1 ? 0 : 8,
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
                      minWidth: 26,
                      height: 22,
                      paddingHorizontal: 6,
                      borderRadius: 8,
                      backgroundColor: WARM_TINT,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: THEME.fonts.bold,
                        fontSize: 12,
                        color: THEME.colors.primary,
                      }}
                    >
                      {item.quantity}×
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{
                      marginLeft: 8,
                      flex: 1,
                      fontFamily: THEME.fonts.medium,
                      fontSize: 14,
                      color: THEME.colors.textPrimary,
                    }}
                  >
                    {item.name}
                  </Text>
                </View>

                <Text
                  style={{
                    fontFamily: THEME.fonts.semiBold,
                    fontSize: 14,
                    color: THEME.colors.textPrimary,
                  }}
                >
                  {formatOrderPrice(lineTotal)}
                </Text>
              </View>
            );
          })}

          {hasMoreItems ? (
            <TouchableOpacity
              onPress={() => setExpanded((prev) => !prev)}
              activeOpacity={0.7}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 10,
                paddingVertical: 6,
                borderRadius: 12,
                backgroundColor: "#F7F7F7",
              }}
            >
              <Text
                style={{
                  fontFamily: THEME.fonts.semiBold,
                  fontSize: 12,
                  color: THEME.colors.headingGreen,
                }}
              >
                {expanded
                  ? "Згорнути список"
                  : `Показати ще ${hiddenCount} ${
                      hiddenCount === 1
                        ? "позицію"
                        : hiddenCount >= 2 && hiddenCount <= 4
                          ? "позиції"
                          : "позицій"
                    }`}
              </Text>
              <Ionicons
                name={expanded ? "chevron-up" : "chevron-down"}
                size={15}
                color={THEME.colors.headingGreen}
                style={{ marginLeft: 4 }}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      {/* Footer: Total Items & Total Price */}
      <View
        style={{
          marginTop: 12,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: THEME.colors.inputBg,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontFamily: THEME.fonts.medium,
            fontSize: 13,
            color: THEME.colors.textPlaceholder,
          }}
        >
          Позицій: {totalQuantity}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
          <Text
            style={{
              fontFamily: THEME.fonts.medium,
              fontSize: 13,
              color: THEME.colors.textPlaceholder,
            }}
          >
            Разом:
          </Text>
          <Text
            style={{
              fontFamily: THEME.fonts.bold,
              fontSize: 18,
              color: THEME.colors.primary,
            }}
          >
            {formatOrderPrice(totalPrice)}
          </Text>
        </View>
      </View>
    </View>
  );
}
