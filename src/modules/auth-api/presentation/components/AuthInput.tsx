import AntDesign from "@expo/vector-icons/AntDesign";
import { ComponentProps, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";

type Props = TextInputProps & {
  label: string;
  icon: ComponentProps<typeof AntDesign>["name"];
  // Mensaje de error del campo (lo pinta en rojo debajo)
  error?: string | null;
  // Campo de contraseña: oculta el texto y agrega el botón del ojo
  secure?: boolean;
};

export function AuthInput({ label, icon, error, secure, style, ...inputProps }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputContainer, !!error && styles.inputError]}>
        <AntDesign name={icon} size={20} color="#A99CBD" />
        <TextInput
          placeholderTextColor="#A99CBD"
          autoCapitalize="none"
          autoCorrect={false}
          {...inputProps}
          secureTextEntry={secure && !visible}
          style={[styles.input, style]}
        />
        {secure && (
          <TouchableOpacity
            onPress={() => setVisible((v) => !v)}
            hitSlop={10}
            accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <AntDesign
              name={visible ? "eye-invisible" : "eye"}
              size={20}
              color="#A99CBD"
            />
          </TouchableOpacity>
        )}
      </View>
      {!!error && (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { color: "#fff", fontSize: 14, fontWeight: "600", marginBottom: 7 },
  inputContainer: {
    width: "100%",
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.10)",
    borderColor: "rgba(255,255,255,0.25)",
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    gap: 10,
  },
  inputError: { borderColor: "#FCA5A5" },
  input: { flex: 1, height: "100%", color: "#fff" },
  errorText: { color: "#FCA5A5", fontSize: 12, marginTop: 6, marginLeft: 6 },
});
