import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "expo-router";
import { useEffect } from "react";
import LogoutButton from "../../components/logoutButton";
import Ionicons from '@expo/vector-icons/Ionicons';

export default function SettingsScreen() {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerStyle: { backgroundColor: "#181818" } });
  }, [navigation]);

  // Dados fictícios do usuário (pode trocar por dados reais depois)
  const user = {
    name: "Usuário Exemplo",
    email: "usuario@email.com"
  };

  return (
    <View style={styles.container}>
      {/* Card do usuário */}
      <View style={styles.userCard}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person-circle" size={64} color="#FAFF00" />
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>
      </View>

      {/* Separador */}
      <View style={styles.separator} />

      {/* Título */}
      <Text style={styles.title}><Ionicons name="settings" size={22} color="#FAFF00" />  Configurações</Text>

      {/* Botão de logout estilizado */}
      <View style={{ marginTop: 40 }}>
        <LogoutButton/>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181818',
    alignItems: 'center',
    paddingTop: 60,
  },
  userCard: {
    backgroundColor: '#232323',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 30,
    width: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  avatarContainer: {
    marginBottom: 10,
  },
  userName: {
    color: '#FAFF00',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  userEmail: {
    color: '#ccc',
    fontSize: 15,
    marginBottom: 2,
  },
  separator: {
    width: '80%',
    height: 1,
    backgroundColor: '#333',
    marginVertical: 24,
    borderRadius: 2,
  },
  title: {
    color: '#FAFF00',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    letterSpacing: 1,
  },
});
