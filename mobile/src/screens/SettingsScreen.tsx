// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import NetInfo from '@react-native-community/netinfo';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card } from '../components/ui';
import { api } from '../lib/api';
import { flush, pendingEventCount } from '../lib/analytics';
import { API_URL, APP_VERSION, FEEDBACK_URL } from '../lib/config';
import { useCards } from '../state/CardsContext';
import { colors, font, spacing } from '../theme';

type ServerState = 'checking' | 'online' | 'offline';

export default function SettingsScreen() {
  const { cards, sync, syncNow, resetAll } = useCards();
  const [connected, setConnected] = useState<boolean | null>(null);
  const [server, setServer] = useState<ServerState>('checking');
  const pending = cards.filter(c => c.dirty).length;

  useEffect(() => NetInfo.addEventListener(s => setConnected(!!s.isConnected)), []);

  const checkServer = async () => {
    setServer('checking');
    try {
      await api.health();
      setServer('online');
    } catch {
      setServer('offline');
    }
  };
  useEffect(() => { void checkServer(); }, []);

  const doSync = async () => {
    const res = await syncNow();
    await flush();
    Alert.alert(
      res.failed ? 'Đồng bộ chưa xong' : 'Đã đồng bộ',
      res.failed
        ? `${res.failed} thẻ chưa gửi được. Dữ liệu vẫn an toàn trên máy, app sẽ tự thử lại khi có mạng.`
        : `Đã gửi ${res.synced} thẻ lên máy chủ.`,
    );
  };

  const confirmReset = () =>
    Alert.alert('Xóa toàn bộ dữ liệu?', `${cards.length} flashcard, ảnh và lịch sử học trên máy này sẽ bị xóa. Không thể hoàn tác.`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa hết', style: 'destructive', onPress: () => void resetAll() },
    ]);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={font.h1}>Cài đặt</Text>

        <Text style={styles.section}>ĐỒNG BỘ & KẾT NỐI</Text>
        <Card>
          <Row label="Mạng" value={connected == null ? '…' : connected ? 'Đã kết nối' : 'Ngoại tuyến'} ok={connected ?? undefined} />
          <Row
            label="Máy chủ Scanlinguo"
            value={server === 'checking' ? 'Đang kiểm tra…' : server === 'online' ? 'Hoạt động' : 'Không phản hồi'}
            ok={server === 'checking' ? undefined : server === 'online'}
            loading={server === 'checking'}
          />
          <Row label="Thẻ chờ đồng bộ" value={`${pending}`} />
          <Row label="Sự kiện chờ gửi" value={`${pendingEventCount()}`} />
          {sync.lastAt && <Row label="Đồng bộ gần nhất" value={new Date(sync.lastAt).toLocaleTimeString('vi-VN')} />}
          <Text style={[font.muted, { marginTop: spacing.sm }]}>
            Flashcard luôn được lưu trên máy trước, nên bạn vẫn học được khi không có mạng. Máy chủ miễn phí có thể mất khoảng 1 phút để khởi động lần đầu.
          </Text>
          <Button title="Đồng bộ ngay" variant="secondary" onPress={doSync} loading={sync.running} style={{ marginTop: spacing.md }} />
          {server === 'offline' && <Button title="Kiểm tra lại máy chủ" variant="ghost" onPress={checkServer} />}
        </Card>

        <Text style={styles.section}>GÓP Ý</Text>
        <Card>
          <Text style={font.body}>Bạn gặp lỗi hoặc có ý tưởng cải thiện Scanlinguo? Nhóm rất mong nhận được góp ý của bạn.</Text>
          <Button
            title="Gửi góp ý"
            variant="secondary"
            disabled={!FEEDBACK_URL}
            onPress={() => Linking.openURL(FEEDBACK_URL)}
            style={{ marginTop: spacing.md }}
          />
        </Card>

        <Text style={styles.section}>QUYỀN RIÊNG TƯ</Text>
        <Card>
          <Text style={font.body}>
            Ảnh bạn chụp chỉ lưu trên điện thoại. Nhận diện vật thể chạy ngay trên máy (Google ML Kit). Máy chủ chỉ nhận từ vựng và các số liệu sử dụng ẩn danh (ví dụ: đã lưu một thẻ), không có tên, email hay ảnh.
          </Text>
        </Card>

        <Text style={styles.section}>DỮ LIỆU</Text>
        <Card>
          <Button title="Xóa toàn bộ dữ liệu trên máy" variant="dangerSoft" onPress={confirmReset} />
        </Card>

        <Text style={[font.muted, { textAlign: 'center', marginTop: spacing.xl }]}>
          Scanlinguo v{APP_VERSION} · Nhóm Scanlinguo-L01VNexus{'\n'}{API_URL || 'Chưa cấu hình máy chủ'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, ok, loading }: { label: string; value: string; ok?: boolean; loading?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={font.muted}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {loading && <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 6 }} />}
        {ok != null && !loading && (
          <Ionicons name={ok ? 'cloud-done-outline' : 'cloud-offline-outline'} size={16} color={ok ? colors.success : colors.danger} style={{ marginRight: 6 }} />
        )}
        <Text style={font.body}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 120 },
  section: { fontSize: 12, fontWeight: '700', color: colors.textMuted, letterSpacing: 0.6, marginTop: spacing.xl, marginBottom: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7 },
});
