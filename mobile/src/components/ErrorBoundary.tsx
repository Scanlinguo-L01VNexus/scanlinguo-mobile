// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import * as Sentry from '@sentry/react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { track } from '../lib/analytics';
import { colors, font, spacing } from '../theme';
import { Button } from './ui';

type State = { error: Error | null };

/** Bắt lỗi render để không văng app; báo về Sentry (nếu bật) và backend metrics. */
export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    Sentry.captureException(error);
    void track('app_error', { where: 'render', message: error.message.slice(0, 120) });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={styles.root}>
        <Text style={{ fontSize: 48 }}>😵</Text>
        <Text style={[font.h2, { marginTop: spacing.md }]}>Đã xảy ra lỗi</Text>
        <Text style={[font.muted, { textAlign: 'center', marginVertical: spacing.md }]}>
          Dữ liệu flashcard của bạn vẫn được lưu trên máy. Hãy thử mở lại màn hình.
        </Text>
        <Button title="Thử lại" onPress={() => this.setState({ error: null })} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.background },
});
