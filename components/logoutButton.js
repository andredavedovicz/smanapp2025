import { Button } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

const TOKEN_KEY = 'userToken';

async function handleLogout(router) {
  try {
    await SecureStore.deleteItemAsync(TOKEN_KEY); // Remove o token
    console.log("Usuário deslogado");
    router.replace('/(public)/Login'); // Redireciona para a tela de login
  } catch (error) {
    console.error("Erro ao fazer logout:", error);
  }
}

export default function LogoutButton() {
  const router = useRouter();

  return (
    <Button title="Sair" color="#FAFF00" onPress={() => handleLogout(router)} />
  );
}
