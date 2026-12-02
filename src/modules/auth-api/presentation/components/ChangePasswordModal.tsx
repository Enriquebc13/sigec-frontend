import { AnimatedNotice } from "@/components/animation/AnimatedNotice";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  MIN_PASSWORD_LENGTH,
  validateCurrentPassword,
  validateNewPassword,
  validatePasswordConfirmation,
} from "../../domain/password-rules";
import { useChangePassword } from "../hooks/use-change-password";
import { AuthInput } from "./AuthInput";

type FieldErrors = {
  current?: string | null;
  password?: string | null;
  confirmation?: string | null;
};

type Props = {
  visible: boolean;
  onClose: () => void;
};

// Ventana flotante para cambiar la contraseña desde el perfil
export function ChangePasswordModal({ visible, onClose }: Props) {
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const { submit, submitting, error, clearError } = useChangePassword();

  const resetForm = () => {
    setCurrent("");
    setPassword("");
    setConfirmation("");
    setErrors({});
    clearError();
  };

  // No se puede cerrar mientras se está guardando
  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const clearField = (field: keyof FieldErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: null } : prev));
    if (error) clearError();
  };

  const handleSubmit = async () => {
    const found: FieldErrors = {
      current: validateCurrentPassword(current),
      password: validateNewPassword(password),
      confirmation: validatePasswordConfirmation(password, confirmation),
    };
    setErrors(found);
    if (found.current || found.password || found.confirmation) return;

    const ok = await submit(current, password, confirmation);
    if (ok) {
      resetForm();
      onClose();
      Alert.alert("Contraseña actualizada", "Tu contraseña se cambió correctamente.");
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        {/* Fondo oscuro translúcido: tocarlo cierra el modal */}
        <Pressable style={styles.backdrop} onPress={handleClose}>
          <Pressable style={styles.card} onPress={() => {}}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.cardContent}
            >
              <View style={styles.header}>
                <View style={styles.iconCircle}>
                  <AntDesign name="lock" size={24} color="#C4B5FD" />
                </View>
                <Pressable
                  onPress={handleClose}
                  hitSlop={12}
                  disabled={submitting}
                  style={styles.closeButton}
                  accessibilityLabel="Cerrar"
                >
                  <AntDesign name="close" size={18} color="#D0C6E5" />
                </Pressable>
              </View>

              <Text style={styles.title}>Cambiar contraseña</Text>
              <Text style={styles.subtitle}>
                Escribe tu contraseña actual y elige una nueva.
              </Text>

              <AuthInput
                label="Contraseña actual"
                icon="lock"
                secure
                placeholder="Tu contraseña actual"
                value={current}
                editable={!submitting}
                onChangeText={(t) => {
                  setCurrent(t);
                  clearField("current");
                }}
                error={errors.current}
              />

              <AuthInput
                label="Nueva contraseña"
                icon="lock"
                secure
                placeholder={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
                value={password}
                editable={!submitting}
                onChangeText={(t) => {
                  setPassword(t);
                  clearField("password");
                }}
                error={errors.password}
              />

              <AuthInput
                label="Confirmar contraseña"
                icon="lock"
                secure
                placeholder="Repite la nueva contraseña"
                value={confirmation}
                editable={!submitting}
                onChangeText={(t) => {
                  setConfirmation(t);
                  clearField("confirmation");
                }}
                onSubmitEditing={handleSubmit}
                returnKeyType="done"
                error={errors.confirmation}
              />

              {!!error && (
                <AnimatedNotice style={styles.errorNotice}>{error}</AnimatedNotice>
              )}

              <TouchableOpacity
                style={[styles.primaryButton, submitting && styles.disabled]}
                onPress={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryText}>Guardar contraseña</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={handleClose}
                disabled={submitting}
              >
                <Text style={styles.secondaryText}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "92%",
    // Morado muy oscuro con transparencia: deja ver un poco el fondo
    backgroundColor: "rgba(30,14,54,0.92)",
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.25)",
    shadowColor: "#8B5CF6",
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
    overflow: "hidden",
  },
  cardContent: { padding: 22 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139,92,246,0.25)",
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.35)",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  title: { color: "#FFFFFF", fontSize: 22, fontWeight: "bold" },
  subtitle: { color: "#D0C6E5", fontSize: 14, marginTop: 6, marginBottom: 22 },
  errorNotice: {
    color: "#FCA5A5",
    backgroundColor: "rgba(239,68,68,0.15)",
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: "#8B5CF6",
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  disabled: { opacity: 0.6 },
  primaryText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  secondaryButton: {
    marginTop: 12,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  secondaryText: { color: "#E5E0F0", fontWeight: "600", fontSize: 15 },
});
