// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/ui';
import { track } from '../lib/analytics';
import { RootScreenProps } from '../navigation/types';
import { colors, radius, spacing } from '../theme';

export default function ScanScreen({ navigation }: RootScreenProps<'Scan'>) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const camera = useRef<CameraView>(null);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    void track('scan_started');
  }, []);

  useEffect(() => {
    if (permission && !permission.granted && !permission.canAskAgain) void track('camera_permission_denied');
  }, [permission]);

  const goToResult = (photoUri: string) =>
    navigation.replace('Result', { photoUri, startedAt: startedAt.current });

  const capture = async () => {
    if (!camera.current || !ready || busy) return;
    setBusy(true);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.6 });
      if (photo?.uri) goToResult(photo.uri);
    } catch {
      Alert.alert('Không chụp được ảnh', 'Vui lòng thử lại hoặc chọn ảnh từ thư viện.');
    } finally {
      setBusy(false);
    }
  };

  const pickFromLibrary = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    if (!result.canceled && result.assets[0]?.uri) goToResult(result.assets[0].uri);
  };

  const askPermission = async () => {
    const res = await requestPermission();
    if (!res.granted) void track('camera_permission_denied');
  };

  // Trạng thái đang kiểm tra quyền
  if (!permission) {
    return <View style={[styles.root, styles.center]}><ActivityIndicator color="#fff" /></View>;
  }

  // Chưa có quyền camera: giải thích + cho phép thử lại, mở Cài đặt hoặc dùng thư viện ảnh
  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.permission]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeDark} accessibilityLabel="Đóng" hitSlop={10}>
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
        <View style={styles.center}>
          <View style={styles.permIcon}><Ionicons name="camera" size={44} color={colors.primary} /></View>
          <Text style={styles.permTitle}>Scanlinguo cần quyền dùng camera</Text>
          <Text style={styles.permBody}>
            Ứng dụng chỉ dùng camera để chụp đồ vật bạn muốn học. Ảnh được lưu trên máy của bạn và không gửi lên máy chủ.
          </Text>
          {permission.canAskAgain ? (
            <Button title="Cho phép dùng camera" onPress={askPermission} style={styles.permBtn} />
          ) : (
            <Button title="Mở Cài đặt" onPress={() => Linking.openSettings()} style={styles.permBtn} />
          )}
          <Button title="Chọn ảnh từ thư viện" variant="secondary" onPress={pickFromLibrary} style={styles.permBtn} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView ref={camera} style={StyleSheet.absoluteFill} facing={facing} onCameraReady={() => setReady(true)} />
      <SafeAreaView style={styles.overlay} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} accessibilityLabel="Đóng" hitSlop={10}>
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>
          <Text style={styles.topTitle}>Quét vật thể</Text>
          <View style={{ width: 28 }} />
        </View>
        <View style={styles.frameWrap}>
          <View style={styles.pill}><Text style={styles.pillText}>Vật thể · Tiếng Anh</Text></View>
          <View style={styles.frame} />
          <View style={styles.hint}><Text style={styles.hintText}>Đặt vật thể trong khung hình và chạm nút chụp</Text></View>
        </View>
        <View style={styles.controls}>
          <Pressable onPress={pickFromLibrary} style={styles.sideBtn} accessibilityLabel="Chọn ảnh từ thư viện">
            <Ionicons name="images" size={26} color="#fff" />
            <Text style={styles.sideText}>Thư viện</Text>
          </Pressable>
          <Pressable
            onPress={capture}
            disabled={!ready || busy}
            accessibilityRole="button"
            accessibilityLabel="Chụp ảnh"
            style={({ pressed }) => [styles.shutter, pressed && { transform: [{ scale: 0.94 }] }]}
          >
            {busy ? <ActivityIndicator color="#fff" /> : <View style={styles.shutterInner} />}
          </Pressable>
          <Pressable onPress={() => setFacing(f => (f === 'back' ? 'front' : 'back'))} style={styles.sideBtn} accessibilityLabel="Đổi camera">
            <Ionicons name="camera-reverse" size={26} color="#fff" />
            <Text style={styles.sideText}>Đổi camera</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, backgroundColor: 'rgba(0,0,0,0.35)' },
  topTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  frameWrap: { alignItems: 'center' },
  pill: { backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill, marginBottom: spacing.md },
  pillText: { color: '#fff', fontSize: 12 },
  frame: { width: 260, height: 260, borderRadius: 24, borderWidth: 3, borderColor: 'rgba(255,255,255,0.9)' },
  hint: { marginTop: spacing.md, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.md },
  hintText: { color: '#fff', fontSize: 13 },
  controls: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: spacing.lg, backgroundColor: 'rgba(0,0,0,0.55)' },
  sideBtn: { alignItems: 'center', width: 80 },
  sideText: { color: '#fff', fontSize: 11, marginTop: 4 },
  shutter: { width: 78, height: 78, borderRadius: 39, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primary },
  permission: { flex: 1, backgroundColor: colors.surface },
  closeDark: { padding: spacing.lg },
  permIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  permTitle: { fontSize: 20, fontWeight: '800', textAlign: 'center', color: colors.text },
  permBody: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, lineHeight: 21, marginBottom: spacing.xl },
  permBtn: { alignSelf: 'stretch', marginTop: spacing.sm },
});
