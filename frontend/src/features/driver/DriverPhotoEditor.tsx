import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Button } from '../../components/ui/Button';
import { Text } from '../../components/ui/Text';
import { useDriver } from './DriverProvider';
import { AuthenticatedPhoto } from '../journey/AuthenticatedPhoto';
import { apiUrl } from '../../services/server-config';
import { colors, radius, space } from '../../theme/tokens';

export function DriverPhotoEditor({ compact = false }: { compact?: boolean }) {
  const { controller, state } = useDriver();
  const [problem, setProblem] = useState<string>();
  const [pending, setPending] = useState<{
    uri: string;
    contentType: string;
  } | null>(null);
  async function choose() {
    setProblem(undefined);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setProblem('Allow photo library access to choose a profile photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.88,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset) {
      setProblem('No image was selected. Please try again.');
      return;
    }
    const extension = asset.uri.split('?')[0]?.split('.').pop()?.toLowerCase();
    const contentType =
      asset.mimeType ??
      {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        webp: 'image/webp',
      }[extension ?? ''];
    if (
      !contentType ||
      !['image/jpeg', 'image/png', 'image/webp'].includes(contentType)
    ) {
      setProblem('Choose a JPEG, PNG or WebP image.');
      return;
    }
    if (asset.fileSize != null && asset.fileSize > 5 * 1024 * 1024) {
      setProblem('Choose an image smaller than 5 MB.');
      return;
    }
    setPending({ uri: asset.uri, contentType });
  }

  async function save() {
    if (!pending) return;
    setProblem(undefined);
    try {
      const response = await fetch(pending.uri);
      const image = await response.blob();
      if (image.size < 1 || image.size > 5 * 1024 * 1024) {
        setProblem('Choose an image smaller than 5 MB.');
        return;
      }
      await controller.savePhoto(image, pending.contentType);
      if (!controller.getSnapshot().error) setPending(null);
    } catch {
      setProblem('The photo could not be read. Please choose it again.');
    }
  }

  const size = compact ? 64 : 96;
  return (
    <View style={[styles.wrap, compact && styles.compact]}>
      {pending ? (
        <Image
          source={{ uri: pending.uri }}
          resizeMode="cover"
          style={{ width: size, height: size, borderRadius: size / 2 }}
          accessibilityLabel="Selected driver profile photo preview"
        />
      ) : state.account?.photoAvailable ? (
        <AuthenticatedPhoto
          uri={`${apiUrl()}/drivers/me/photo`}
          size={size}
          label="Your saved driver profile photo"
        />
      ) : (
        <View
          style={[
            styles.empty,
            { width: size, height: size, borderRadius: size / 2 },
          ]}
        >
          <Text variant="caption" tone="secondary">
            No photo
          </Text>
        </View>
      )}
      <View style={styles.details}>
        {!compact && <Text variant="heading">Profile photo</Text>}
        <Text variant="caption" tone="secondary">
          {pending
            ? 'Preview your photo, then save it.'
            : compact
              ? state.account?.photoAvailable
                ? 'Profile photo'
                : 'Add a profile photo to receive rides.'
              : 'Use a clear, recent photo so riders can recognise you. JPEG, PNG or WebP, up to 5 MB.'}
        </Text>
        <Button
          label={
            pending
              ? 'Choose a different photo'
              : state.account?.photoAvailable
                ? 'Update photo'
                : 'Choose photo'
          }
          variant="secondary"
          disabled={state.busy}
          onPress={() => void choose()}
        />
        {pending && (
          <Button
            label="Save profile photo"
            loading={state.busy}
            disabled={state.busy}
            onPress={() => void save()}
          />
        )}
      </View>
      {problem && <Text tone="error">{problem}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.lg,
    padding: space.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
  },
  compact: { padding: space.md, borderRadius: radius.md },
  empty: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.neutral,
    borderWidth: 1,
    borderColor: colors.border,
  },
  details: { flex: 1, minWidth: 170, gap: space.sm },
});
