// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React, { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform } from 'react-native';

export function useKeyboardVisible(): boolean {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  return visible;
}

/**
 * Vùng nội dung tự co lại khi bàn phím hiện.
 * App bật edge-to-edge nên Android không tự thu nhỏ cửa sổ: phải dùng behavior="padding" cho cả Android.
 * Trên Android chỉ bật khi bàn phím đang hiện, nếu không sẽ còn khoảng trống thừa sau khi đóng bàn phím.
 */
export function KeyboardAvoider({ visible, children }: { visible: boolean; children: React.ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={Platform.OS === 'ios' || visible}>
      {children}
    </KeyboardAvoidingView>
  );
}
