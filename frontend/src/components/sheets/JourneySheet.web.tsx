import { useRef, useState, type PropsWithChildren } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { colors, radius, size } from '../../theme/tokens';
const defaultSnapPoints = ['55%', '90%'];
export function JourneySheet({
  children,
  onHeight,
  snapPoints = defaultSnapPoints,
  initialIndex = 0,
}: PropsWithChildren<{
  onHeight?(height: number): void;
  snapPoints?: string[];
  initialIndex?: number;
}>) {
  const [snapIndex, setSnapIndex] = useState(initialIndex);
  const changeSnap = (direction: 'up' | 'down') => {
    setSnapIndex((current) => {
      const next = Math.max(
        0,
        Math.min(snapPoints.length - 1, current + (direction === 'up' ? 1 : -1)),
      );
      return next;
    });
  };
  const touchStartY = useRef<number | null>(null);
  const didSwipe = useRef(false);
  const snap = snapPoints[snapIndex] ?? snapPoints[0] ?? '55%';
  return (
    <View
      onLayout={(event) => onHeight?.(event.nativeEvent.layout.height)}
      style={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: snap,
        maxWidth: size.contentMax,
        alignSelf: 'center',
        borderTopLeftRadius: radius.sheet,
        borderTopRightRadius: radius.sheet,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={snapIndex === snapPoints.length - 1 ? 'Collapse ride details' : 'Expand ride details'}
        onPress={() => {
          if (didSwipe.current) {
            didSwipe.current = false;
            return;
          }
          changeSnap(snapIndex === snapPoints.length - 1 ? 'down' : 'up');
        }}
        onTouchStart={(event) => {
          touchStartY.current = event.nativeEvent.pageY;
        }}
        onTouchEnd={(event) => {
          const startY = touchStartY.current;
          touchStartY.current = null;
          if (startY == null) return;
          const delta = event.nativeEvent.pageY - startY;
          if (delta < -20) {
            didSwipe.current = true;
            changeSnap('up');
          } else if (delta > 20) {
            didSwipe.current = true;
            changeSnap('down');
          }
        }}
        style={{ minHeight: 32, alignItems: 'center', justifyContent: 'center' }}
      >
        <View
          style={{
            width: 40,
            height: 4,
            borderRadius: 3,
            backgroundColor: colors.border,
          }}
        />
      </Pressable>
      <ScrollView
        style={{ minHeight: 0 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 24, gap: 16 }}
      >
        {children}
      </ScrollView>
    </View>
  );
}
