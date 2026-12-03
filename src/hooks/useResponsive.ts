import { useWindowDimensions } from 'react-native';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  isSmallPhone: boolean;
  isProMaxOrLarge: boolean;
  isTablet: boolean;
  cardColumns: number;
  horizontalPadding: number;
}

export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  const isSmallPhone = width < 375;
  const isProMaxOrLarge = width >= 414;
  const isTablet = width >= 768;
  const cardColumns = isTablet ? 4 : 2;
  const horizontalPadding = isSmallPhone ? 14 : 18;

  return {
    width,
    height,
    isSmallPhone,
    isProMaxOrLarge,
    isTablet,
    cardColumns,
    horizontalPadding,
  };
}