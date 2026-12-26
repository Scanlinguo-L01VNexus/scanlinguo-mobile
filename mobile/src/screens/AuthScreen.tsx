// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAvoider, useKeyboardVisible } from '../components/KeyboardAvoider';
import { Button } from '../components/ui';
import { RootScreenProps } from '../navigation/types';
import { authErrorMessage, useAuth } from '../state/AuthContext';
import { colors, font, radius, spacing } from '../theme';

type Mode = 'login' | 'register';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen({ navigation, route }: RootScreenProps<'Auth'>) {
  const fromOnboarding = !!route.params?.fromOnboarding;
  const { login, register } = useAuth();
  const [mode, setMode] = useState<Mode>(route.params?.mode ?? 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  // Bàn phím hiện hoặc chuyển ô -> cuộn để ô đang nhập nằm ngay đầu vùng còn nhìn thấy
  const keyboardVisible = useKeyboardVisible();
  const scrollRef = useRef<ScrollView>(null);
  const [focusedY, setFocusedY] = useState(0);
  useEffect(() => {
    if (!keyboardVisible) return;
    // Chờ vùng cuộn co lại xong rồi mới cuộn
    const timer = setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, focusedY - spacing.sm), animated: true }), 120);
    return () => clearTimeout(timer);
  }, [keyboardVisible, focusedY]);

  const isRegister = mode === 'register';
  /** Gõ lại vào ô nào thì ẩn thông báo lỗi cũ */
  const edit = (set: (v: string) => void) => (v: string) => {
    set(v);
    if (error) setError(null);
  };

  const finish = () => {
    if (fromOnboarding || !navigation.canGoBack()) navigation.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    else navigation.goBack();
  };

  const validate = () => {
    if (!EMAIL_RE.test(email.trim())) return 'Vui lòng nhập email hợp lệ.';
    if (isRegister && password.length < 8) return 'Mật khẩu cần ít nhất 8 ký tự.';
    if (!password) return 'Vui lòng nhập mật khẩu.';
    if (isRegister && password !== confirm) return 'Mật khẩu nhập lại không khớp.';
    return null;
  };

  const submit = async () => {
    const problem = validate();
    setError(problem);
    if (problem) return;
    setLoading(true);
    try {
      if (isRegister) await register(email, password, name);
      else await login(email, password);
      finish();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setConfirm('');
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoider visible={keyboardVisible}>
        <View style={styles.header}>
          {fromOnboarding ? (
            <View style={{ width: 26 }} />
          ) : (
            <Pressable onPress={() => navigation.goBack()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Đóng">
              <Ionicons name="close" size={26} color={colors.text} />
            </Pressable>
          )}
          {fromOnboarding && (
            <Pressable onPress={finish} hitSlop={10} accessibilityRole="button">
              <Text style={styles.skip}>Bỏ qua</Text>
            </Pressable>
          )}
        </View>

        <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logo}><Text style={{ fontSize: 40 }}>☁️</Text></View>
          <Text style={styles.title}>{isRegister ? 'Tạo tài khoản' : 'Chào mừng trở lại'}</Text>
          <Text style={styles.subtitle}>
            {isRegister
              ? 'Sao lưu flashcard và tiếp tục học trên điện thoại khác hoặc trên web.'
              : 'Đăng nhập để lấy lại flashcard đã lưu trong tài khoản.'}
          </Text>

          <View style={styles.segment} accessibilityRole="tablist">
            {(['register', 'login'] as const).map(m => (
              <Pressable
                key={m}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === m }}
                onPress={() => switchMode(m)}
                style={[styles.segmentItem, mode === m && styles.segmentActive]}
              >
                <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
                  {m === 'register' ? 'Đăng ký' : 'Đăng nhập'}
                </Text>
              </Pressable>
            ))}
          </View>

          {isRegister && (
            <Field
              onFocusAt={setFocusedY}
              label="Tên hiển thị (không bắt buộc)"
              icon="person-outline"
              value={name}
              onChangeText={edit(setName)}
              placeholder="Ví dụ: Thảo Nhi"
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
              maxLength={60}
            />
          )}
          <Field
            onFocusAt={setFocusedY}
            ref={emailRef}
            label="Email"
            icon="mail-outline"
            value={email}
            onChangeText={edit(setEmail)}
            placeholder="ban@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            maxLength={254}
          />
          <Field
            onFocusAt={setFocusedY}
            ref={passwordRef}
            label="Mật khẩu"
            icon="lock-closed-outline"
            value={password}
            onChangeText={edit(setPassword)}
            placeholder={isRegister ? 'Ít nhất 8 ký tự' : 'Mật khẩu của bạn'}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            textContentType={isRegister ? 'newPassword' : 'password'}
            returnKeyType={isRegister ? 'next' : 'go'}
            onSubmitEditing={() => (isRegister ? confirmRef.current?.focus() : void submit())}
            maxLength={72}
            right={
              <Pressable
                onPress={() => setShowPassword(v => !v)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
              </Pressable>
            }
          />
          {isRegister && (
            <Field
              onFocusAt={setFocusedY}
              ref={confirmRef}
              label="Nhập lại mật khẩu"
              icon="lock-closed-outline"
              value={confirm}
              onChangeText={edit(setConfirm)}
              placeholder="Nhập lại mật khẩu"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={() => void submit()}
              maxLength={72}
            />
          )}

          {error && (
            <View style={styles.error} accessibilityLiveRegion="polite">
              <Ionicons name="alert-circle" size={18} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <Button
            title={isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
            onPress={submit}
            loading={loading}
            style={{ marginTop: spacing.lg }}
          />

          <Text style={[font.muted, styles.note]}>
            Flashcard tạo khi chưa đăng nhập sẽ được chuyển vào tài khoản này (ảnh được thu nhỏ trước khi gửi).
          </Text>

          {fromOnboarding && (
            <>
              <Button title="Dùng không cần tài khoản" variant="ghost" onPress={finish} style={{ marginTop: spacing.sm }} />
              <Text style={[font.muted, styles.center]}>Bạn có thể đăng nhập sau trong Cài đặt.</Text>
            </>
          )}
        </ScrollView>
      </KeyboardAvoider>
    </SafeAreaView>
  );
}

type FieldProps = TextInputProps & { label: string; icon: keyof typeof Ionicons.glyphMap; right?: React.ReactNode; onFocusAt: (y: number) => void };

const Field = React.forwardRef<TextInput, FieldProps>(function Field({ label, icon, right, style, onFocusAt, ...rest }, ref) {
  const [focused, setFocused] = useState(false);
  const y = useRef(0);
  return (
    <View style={{ marginTop: spacing.md }} onLayout={e => { y.current = e.nativeEvent.layout.y; }}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrap, focused && styles.inputFocused]}>
        <Ionicons name={icon} size={18} color={focused ? colors.primary : colors.textMuted} />
        <TextInput
          ref={ref}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, style]}
          accessibilityLabel={label}
          onFocus={() => { setFocused(true); onFocusAt(y.current); }}
          onBlur={() => setFocused(false)}
          {...rest}
        />
        {right}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  skip: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  logo: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: colors.primarySoft, alignSelf: 'center',
    alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: spacing.md },
  subtitle: { fontSize: 15, color: colors.textMuted, textAlign: 'center', marginTop: 6, lineHeight: 21, marginHorizontal: spacing.md },
  segment: { flexDirection: 'row', backgroundColor: colors.primarySofter, borderRadius: radius.md, padding: 4, marginTop: spacing.xl },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center' },
  segmentActive: { backgroundColor: colors.surface, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  segmentText: { fontSize: 15, fontWeight: '600', color: colors.textMuted },
  segmentTextActive: { color: colors.primary, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    backgroundColor: colors.background, paddingHorizontal: 14, minHeight: 52,
  },
  inputFocused: { borderColor: colors.primary, backgroundColor: colors.surface },
  // Bỏ viền focus mặc định của trình duyệt (bản web); khung ngoài đã đổi màu khi focus
  input: { flex: 1, fontSize: 16, color: colors.text, paddingVertical: 12, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  error: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: colors.dangerSoft, borderRadius: radius.md,
    padding: 12, marginTop: spacing.md,
  },
  errorText: { flex: 1, color: colors.danger, fontSize: 14, lineHeight: 20 },
  note: { textAlign: 'center', marginTop: spacing.md, lineHeight: 19 },
  center: { textAlign: 'center' },
});
