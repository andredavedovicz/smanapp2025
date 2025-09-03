import { Platform } from 'react-native';
import apiConfig from '../apiConfig.json';

export const getBaseURL = () => {
  if (Platform.OS === 'android' && __DEV__) {
    return "http://10.0.2.2:6789";
  }
  return apiConfig.baseURL;
};

export const getEndpoint = (section, endpoint, params = {}) => {
  let url = `${getBaseURL()}${apiConfig.endpoints[section][endpoint]}`;
  
  // Substitui parâmetros na URL
  Object.keys(params).forEach(key => {
    url = url.replace(`{${key}}`, params[key]);
  });
  
  return url;
};

export const getHeaders = (token = null) => {
  const headers = { ...apiConfig.headers };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const login = async (email, password) => {
  try {
    const response = await fetch(
      getEndpoint('auth', 'login'),
      {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password })
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Erro no login: ${response.status} - ${errorData.message || response.statusText}`
      );
    }

    return await response.json();
  } catch (error) {
    console.error('Detalhes do erro:', {
      message: error.message,
      url: getEndpoint('auth', 'login'),
      status: error.status
    });
    throw error;
  }
};

// Função para testar a conexão
export const testConnection = async () => {
  try {
    const response = await fetch(getBaseURL() + '/health'); // ou qualquer endpoint que retorne 200
    console.log('Status da conexão:', response.status);
    return response.ok;
  } catch (error) {
    console.error('Erro na conexão:', {
      message: error.message,
      url: getBaseURL(),
      error: error
    });
    return false;
  }
};

// Exemplo de uso:
// const loginURL = getEndpoint('auth', 'login');
// const ordemURL = getEndpoint('ordens', 'buscarPorId', { id: 123 }); 