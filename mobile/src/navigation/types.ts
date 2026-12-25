// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Flashcards: { topic?: string } | undefined;
  ScanTab: undefined;
  Progress: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Auth: { fromOnboarding?: boolean; mode?: 'login' | 'register' } | undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Scan: undefined;
  Result: { photoUri: string; startedAt: number };
  Saved: { cardId: string };
  CardDetail: { cardId: string };
  Review: { cardIds?: string[]; title?: string };
  ReviewComplete: { remembered: number; forgottenIds: string[]; total: number };
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
