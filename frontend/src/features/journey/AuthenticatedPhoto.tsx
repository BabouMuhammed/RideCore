import { useEffect, useState } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Icon } from '../../components/ui/Icon';
import { useSession } from '../session/SessionProvider';
import { fetchAuthenticatedImage } from '../../services/authenticated-image';
import { colors } from '../../theme/tokens';

export function AuthenticatedPhoto({
  uri,
  size,
  label,
}: {
  uri: string;
  size: number;
  label: string;
}) {
  const { session } = useSession();
  const [photo, setPhoto] = useState<{
    key: string;
    token?: string;
    webUri?: string;
    failed?: boolean;
  }>();
  useEffect(() => {
    let current = true;
    let objectUrl: string | undefined;
    void session
      .run(async (value, signal) => {
        if (Platform.OS === 'web') {
          const blob = await fetchAuthenticatedImage(uri, value, signal);
          objectUrl = URL.createObjectURL(blob);
          if (current) setPhoto({ key: uri, webUri: objectUrl });
          else URL.revokeObjectURL(objectUrl);
        } else if (current) {
          setPhoto({ key: uri, token: value });
        }
      })
      .catch(() => {
        if (current) setPhoto({ key: uri, failed: true });
      });
    return () => {
      current = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [session, uri]);
  const loaded = photo?.key === uri ? photo : undefined;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={[
        styles.frame,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {(Platform.OS === 'web' ? loaded?.webUri : loaded?.token) &&
      !loaded?.failed ? (
        <Image
          source={
            Platform.OS === 'web'
              ? { uri: loaded?.webUri }
              : {
                  uri,
                  headers: { Authorization: `Bearer ${loaded?.token}` },
                }
          }
          onError={() =>
            setPhoto((previous) =>
              previous?.key === uri ? { ...previous, failed: true } : previous,
            )
          }
          resizeMode="cover"
          style={{ width: size, height: size, borderRadius: size / 2 }}
          accessibilityLabel={label}
        />
      ) : (
        <Icon
          name="account"
          size={Math.round(size * 0.48)}
          color={colors.secondary}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flexShrink: 0,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
