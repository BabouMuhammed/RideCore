import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Icon } from '../../components/ui/Icon';
import { useSession } from '../session/SessionProvider';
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
  const [token, setToken] = useState<string>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    void session
      .run(async (value) => value)
      .then((value) => {
        if (current) setToken(value);
      })
      .catch(() => {
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [session]);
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
      {token && !failed ? (
        <Image
          source={{ uri, headers: { Authorization: `Bearer ${token}` } }}
          onError={() => setFailed(true)}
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
