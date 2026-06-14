import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatBubble } from '@/components/chat-bubble';
import { TextField } from '@/components/text-field';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { getAssistantReply } from '@/lib/chat';
import type { ChatMessage } from '@/types';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: 'Merhaba! Ben senin AI gezi asistanınım. Gitmek istediğin yer, bütçen veya ilgi alanların hakkında bana her şeyi sorabilirsin.',
  createdAt: new Date().toISOString(),
};

export default function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessage = {
      id: `${Date.now()}-user`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setIsSending(true);

    const result = await getAssistantReply(nextMessages);
    setIsSending(false);

    setMessages((current) => [
      ...current,
      {
        id: `${Date.now()}-assistant`,
        role: 'assistant',
        content: result.data ?? result.error ?? 'Şu anda yanıt veremiyorum.',
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="sparkles" size={18} color={Colors.onPrimary} />
        </View>
        <Text style={styles.headerTitle}>AI Sohbet</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ChatBubble message={item} />}
          contentContainerStyle={styles.messages}
        />

        <View style={styles.inputRow}>
          <View style={styles.inputField}>
            <TextField
              value={input}
              onChangeText={setInput}
              placeholder="Bir soru yaz..."
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={handleSend}
            disabled={isSending || !input.trim()}
            style={[styles.sendButton, (isSending || !input.trim()) && styles.sendButtonDisabled]}>
            <Ionicons name="send" size={18} color={Colors.onPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: '800',
    color: Colors.text,
  },
  messages: {
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
  },
  inputField: {
    flex: 1,
  },
  sendButton: {
    width: 52,
    height: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
