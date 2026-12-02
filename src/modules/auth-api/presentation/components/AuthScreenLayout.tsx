import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";

// Fondo degradado + teclado + scroll, igual que las pantallas de login y registro
export function AuthScreenLayout({ children }: { children: ReactNode }) {
  return (
    <LinearGradient
      colors={["#5E35B1", "#1A0B2E", "#000000"]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.flex}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    padding: 20,
    paddingTop: 30,
    paddingBottom: 40,
  },
  content: {
    width: "100%",
    maxWidth: 400,
  },
});
