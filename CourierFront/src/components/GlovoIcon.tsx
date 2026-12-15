import React from "react";
import { Image, ImageStyle, StyleProp, useWindowDimensions } from "react-native";
import { THEME } from "@/constants/theme";

interface GlovoIconProps {
  width?: number;
  style?: StyleProp<ImageStyle>;
}

const ASPECT_RATIO = THEME.layout.logoWidth / THEME.layout.logoHeight;

export default function GlovoIcon({ width, style }: GlovoIconProps) {
  const { width: screenWidth } = useWindowDimensions();

  const maxWidth = Math.max(200, screenWidth - THEME.layout.screenPaddingX * 2);
  const resolvedWidth = Math.min(width ?? THEME.layout.logoWidth, maxWidth);
  const resolvedHeight = resolvedWidth / ASPECT_RATIO;

  return (
    <Image
      source={require("../../assets/images/brand-logo.png")}
      resizeMode="contain"
      accessibilityLabel="HopEat logo"
      style={[
        {
          width: resolvedWidth,
          height: resolvedHeight,
        },
        style,
      ]}
    />
  );
}
