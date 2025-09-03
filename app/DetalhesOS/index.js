import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function DetalhesOS() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const os = params.os ? JSON.parse(params.os) : null;

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={24} color="#FFE600" />
        <Text style={styles.backText}>Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>OS#{os?.id}</Text>
      
      {os?.imagem && (
        <Image 
          source={{ uri: os.imagem }}
          style={styles.imagem}
          resizeMode="cover"
        />
      )}

      <View style={styles.card}>
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color="#FFE600" />
          <Text style={styles.infoText}>Data: {os?.data}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="location" size={20} color="#FFE600" />
          <Text style={styles.infoText}>Local: {os?.local}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="construct" size={20} color="#FFE600" />
          <Text style={styles.infoText}>Objeto: {os?.objeto}</Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="information-circle" size={20} color="#FFE600" />
          <Text style={styles.infoText}>Status: {os?.status}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    padding: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backText: {
    color: '#FFE600',
    fontSize: 16,
    marginLeft: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFE600',
    marginBottom: 20,
  },
  imagem: {
    width: '100%',
    height: 200,
    borderRadius: 15,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#2C2C2C',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    gap: 15,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    color: '#FFF',
    fontSize: 16,
  },
}); 