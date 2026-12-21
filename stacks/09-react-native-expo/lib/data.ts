// Sample content for the proof screens — labelled as sample in the UI.
// Replace with real data; never present these rows as real records.
import type { CardStatus } from '../components/GoldenCard';

export interface ProofItem {
  id: string;
  title: string;
  subtitle: string;
  status: CardStatus;
  statusLabel: string;
  detail: string;
}

export const proofItems: ProofItem[] = [
  {
    id: 'theme-toggle',
    title: 'Theme toggle',
    subtitle: 'System first, explicit choice persisted, tokens swap as a pair',
    status: 'success',
    statusLabel: 'Working pattern',
    detail: 'The header toggle flips light/dark, names the next state for screen readers, and the choice survives an app restart via AsyncStorage.',
  },
  {
    id: 'safe-area',
    title: 'Safe areas',
    subtitle: 'Header, list and sticky actions respect notch and home indicator',
    status: 'info',
    statusLabel: 'Layout rule',
    detail: 'Screens render inside SafeAreaView from react-native-safe-area-context; sticky bottom actions add the bottom inset instead of a fixed padding guess.',
  },
  {
    id: 'gesture-card',
    title: 'Gesture card',
    subtitle: 'Drag the card on the detail screen; it springs back on release',
    status: 'warning',
    statusLabel: 'Try it',
    detail: 'Gesture Handler pan + Reanimated spring on the UI thread. With reduced motion enabled the card stays put and the content remains fully readable.',
  },
];
