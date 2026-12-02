import { AnimatedNotice } from "@/components/animation/AnimatedNotice";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import {
  MIN_PASSWORD_LENGTH,
  validateEmail,
  validateNewPassword,
  validatePasswordConfirmation,
  validateRequiredText,
} from "../domain/password-rules";
import { AuthInput } from "./components/AuthInput";
import { AuthScreenLayout } from "./components/AuthScreenLayout";
import { useResetPassword } from "./hooks/use-reset-password";

type FieldErrors = {
  email?: string | null;
  name?: string | null;
  lastname?: string | null;
  password?: string | null;
  confirmation?: string | null;
};

export default function ForgotPasswordView() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [lastname, setLastname] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const { submit, submitting, error, clearError } = useResetPassword();

  const clearField = (field: keyof FieldErrors) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: null } : prev));
    if (error) clearError();
  };

  const handleSubmit = async () => {
    const found: FieldErrors = {
      email: validateEmail(email),
      name: validateRequiredText(name, "nombre"),
      lastname: validateRequiredText(lastname, "apellido"),
      password: validateNewPassword(password),
      confirmation: validatePasswordConfirmation(password, confirmation),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    const ok = await submit(
      { email, name, lastname, newPassword: password },
      confirmation,
    );
    if (ok) {
      Alert.alert(
        "Contraseña actualizada",
        "Ya puedes iniciar sesión con tu nueva contraseña.",
        [{ text: "Aceptar", onPress: () => router.replace("/login") }],
        { cancelable: false },
      );
    }
  };

  return (
    <AuthScreenLayout>
      <Text style={styles.title}>Recuperar contraseña</Text>
      <Text style={styles.subtitle}>
        Para confirmar que eres tú, escribe el correo, nombre y apellido con los
        que te registraste y elige tu nueva contraseña.
      </Text>

      <AuthInput
        label="Correo electrónico"
        icon="mail"
        placeholder="ejemplo@correo.com"
        keyboardType="email-address"
        value={email}
        editable={!submitting}
        onChangeText={(t) => {
          setEmail(t);
          clearField("email");
        }}
        error={errors.email}
      />

      <AuthInput
        label="Nombre"
        icon="user"
        placeholder="Tu nombre"
        autoCapitalize="words"
        value={name}
        editable={!submitting}
        onChangeText={(t) => {
          setName(t);
          clearField("name");
        }}
        error={errors.name}
      />

      <AuthInput
        label="Apellido"
        icon="idcard"
        placeholder="Tu apellido"
        autoCapitalize="words"
        value={lastname}
        editable={!submitting}
        onChangeText={(t) => {
          setLastname(t);
          clearField("lastname");
        }}
        error={errors.lastname}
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
        placeholder="Repite la contraseña"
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
          <Text style={styles.primaryText}>Cambiar contraseña</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace("/login")} disabled={submitting}>
        <Text style={styles.backText}>Volver a iniciar sesión</Text>
      </TouchableOpacity>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  title: { color: "#fff", fontSize: 26, fontWeight: "bold", textAlign: "center" },
  subtitle: {
    color: "#ccc",
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 25,
  },
  primaryButton: {
    backgroundColor: "#8B5CF6",
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  disabled: { opacity: 0.6 },
  primaryText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  errorNotice: {
    color: "#FCA5A5",
    backgroundColor: "rgba(239,68,68,0.15)",
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    marginBottom: 12,
  },
  backText: { color: "#A99CBD", fontSize: 14, textAlign: "center", marginTop: 20 },
});
