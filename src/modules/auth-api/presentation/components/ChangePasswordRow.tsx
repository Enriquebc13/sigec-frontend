import AntDesign from "@expo/vector-icons/AntDesign";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ChangePasswordModal } from "./ChangePasswordModal";

// Fila "Cambiar contraseña" para la tarjeta "Información de la cuenta".
// Al presionarla se abre el modal con el formulario.
export function ChangePasswordRow() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Cambiar contraseña"
      >
        <View style={styles.iconCircle}>
          <AntDesign name="lock" size={18} color="#C4B5FD" />
        </View>
        <View style={styles.texts}>
          <Text style={styles.title}>Cambiar contraseña</Text>
          <Text style={styles.subtitle}>Actualiza tu contraseña de acceso</Text>
        </View>
        <AntDesign name="right" size={16} color="#A99CBD" />
      </Pressable>

      <ChangePasswordModal visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(255,255,255,0.18)",
  },
  pressed: { opacity: 0.6 },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139,92,246,0.25)",
  },
  texts: { flex: 1 },
  title: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  subtitle: { color: "#C8C2D2", fontSize: 12, marginTop: 2 },
});
