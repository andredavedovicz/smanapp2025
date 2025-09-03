import { useEffect, useState } from 'react';
import { Slot, useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'userToken';

const getToken = async () => {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error("Erro ao recuperar o token:", error);
    return null;
  }
};

// Hook para gerenciar autenticação
const useAuth = () => {
  const [isSignedIn, setIsSignedIn] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = await getToken();
      setIsSignedIn(!!token); // Se existir token, está logado
    };

    checkAuth();
  }, []);

  return { isSignedIn };
};

const InitialLayout = () => {
  const { isSignedIn } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn === null) return; // Aguarda a verificação do token

    console.log("Usuário autenticado:", isSignedIn);
    const inAuthGroup = segments[0] === "(auth)"; // Está na área autenticada
    const inPublicGroup = segments[0] === "(public)"; // Está na área pública

    if (isSignedIn && !inAuthGroup) {
      router.replace("/(auth)/HomeScreen"); // Redireciona para home se logado
    } else if (!isSignedIn && !inPublicGroup) {
      router.replace("/(public)/Login"); // Redireciona para login se não logado
    }
  }, [isSignedIn]);

  return <Slot />;
};

export default function RootLayout() {
  return <InitialLayout />;
}
