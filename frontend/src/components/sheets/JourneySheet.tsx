import { useEffect, type PropsWithChildren } from 'react';
import { useWindowDimensions } from 'react-native';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/tokens';
export function JourneySheet({
  children,
  onHeight,
  snapPoints = ['55%', '90%'],
  initialIndex = 0,
}: PropsWithChildren<{
  onHeight?(height: number): void;
  snapPoints?: string[];
  initialIndex?: number;
}>) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const initialSnap = Number.parseFloat(snapPoints[initialIndex] ?? '55');
  useEffect(() => {
    onHeight?.(height * initialSnap / 100);
  }, [height, initialSnap, onHeight]);
  return (
    <BottomSheet
      index={initialIndex}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      enablePanDownToClose={false}
      topInset={insets.top + 50}
      keyboardBehavior="interactive"
      android_keyboardInputMode="adjustResize"
      backgroundStyle={{
        backgroundColor: colors.surface,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      }}
      handleIndicatorStyle={{ backgroundColor: colors.border, width: 40 }}
    >
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 24,
          gap: 16,
          paddingBottom: Math.max(insets.bottom, 24),
        }}
      >
        {children}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}
