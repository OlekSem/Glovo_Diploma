import React, { useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "@/constants/theme";
import type { ClientCompany } from "@/store/service/apiCompanies";

interface CompanyCardProps {
  company: ClientCompany;
  onPress: (company: ClientCompany) => void;
}

const WARM_TINT = "#FDF1EA";
const SOFT_GREEN_TINT = "#EFF7EC";

function formatBranchesLabel(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return `${count} філія поруч`;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${count} філії поруч`;
  }
  return `${count} філій поруч`;
}

export default function CompanyCard({ company, onPress }: CompanyCardProps) {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  const showBanner = Boolean(company.bannerUrl) && !bannerFailed;
  const showIcon = Boolean(company.iconUrl) && !iconFailed;
  const primaryBranch = company.branches[0];
  const localBranchesCount = company.branches.length;

  const categoryLine = [company.category, company.subcategory]
    .filter(Boolean)
    .join(" · ");

  return (
    <TouchableOpacity
      onPress={() => onPress(company)}
      activeOpacity={0.85}
      style={{
        backgroundColor: THEME.colors.white,
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: THEME.colors.inputBg,
        overflow: "hidden",
        marginBottom: 16,
        shadowColor: "#121212",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
      }}
    >
      {/* Banner + Floating Logo */}
      <View
        style={{
          position: "relative",
          height: 144,
          width: "100%",
          backgroundColor: WARM_TINT,
        }}
      >
        {showBanner ? (
          <Image
            source={{ uri: company.bannerUrl! }}
            resizeMode="cover"
            style={{ height: "100%", width: "100%" }}
            onError={() => setBannerFailed(true)}
          />
        ) : (
          <View
            style={{
              height: "100%",
              width: "100%",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: WARM_TINT,
            }}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 20,
                backgroundColor: THEME.colors.white,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="storefront-outline"
                size={28}
                color={THEME.colors.primary}
              />
            </View>
          </View>
        )}

        {/* Top-right category badge */}
        {company.category ? (
          <View
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              backgroundColor: "rgba(255, 255, 255, 0.94)",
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
              {company.category}
            </Text>
          </View>
        ) : null}

        {/* Bottom-left company icon */}
        <View
          style={{
            position: "absolute",
            bottom: -24,
            left: 16,
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: THEME.colors.white,
            borderWidth: 3,
            borderColor: THEME.colors.white,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            shadowColor: "#121212",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 3,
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
                  fontSize: 22,
                  color: THEME.colors.white,
                }}
              >
                {company.name.trim().charAt(0).toUpperCase() || "H"}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Card Body */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 32,
          paddingBottom: 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: THEME.fonts.bold,
                fontSize: 18,
                lineHeight: 24,
                color: THEME.colors.headingGreen,
              }}
            >
              {company.name}
            </Text>
            {categoryLine ? (
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: THEME.fonts.semiBold,
                  fontSize: 13,
                  lineHeight: 18,
                  color: THEME.colors.primary,
                  marginTop: 2,
                }}
              >
                {categoryLine}
              </Text>
            ) : null}
          </View>

          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 12,
              backgroundColor: THEME.colors.inputBg,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="chevron-forward"
              size={18}
              color={THEME.colors.textPrimary}
            />
          </View>
        </View>

        {company.description ? (
          <Text
            numberOfLines={2}
            style={{
              fontFamily: THEME.fonts.regular,
              fontSize: 14,
              lineHeight: 20,
              color: THEME.colors.textPlaceholder,
              marginTop: 8,
            }}
          >
            {company.description}
          </Text>
        ) : null}

        {/* Branches footer */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 12,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: THEME.colors.inputBg,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flex: 1,
              paddingRight: 12,
            }}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: SOFT_GREEN_TINT,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="location-outline"
                size={14}
                color={THEME.colors.headingGreen}
              />
            </View>
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                marginLeft: 8,
                fontFamily: THEME.fonts.medium,
                fontSize: 13,
                color: THEME.colors.textPlaceholder,
              }}
            >
              {localBranchesCount === 1 && primaryBranch
                ? primaryBranch.address
                : localBranchesCount > 1
                  ? `${formatBranchesLabel(localBranchesCount)}${primaryBranch ? ` · ${primaryBranch.address}` : ""}`
                  : `${company.branchesCount} філій`}
            </Text>
          </View>

          <View
            style={{
              backgroundColor: WARM_TINT,
              paddingHorizontal: 12,
              paddingVertical: 5,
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
              Меню
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
