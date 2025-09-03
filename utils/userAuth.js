import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = 'http://194.238.29.221:6789';

// Credenciais do superadmin
const SUPERADMIN_CREDENTIALS = {
  email: 'smandev2023@gmail.com',
  password: 'S@dev00!'
};

// Função para obter token do superadmin
const getSuperAdminToken = async () => {
  try {
    console.log('Fazendo login com superadmin...');
    const response = await axios.post(`${API_BASE_URL}/app/authentication/authenticate`, SUPERADMIN_CREDENTIALS);
    
    if (response.data && response.data.success && response.data.data?.token) {
      console.log('Token do superadmin obtido com sucesso');
      return response.data.data.token;
    } else {
      console.error('Resposta do login do superadmin não contém token');
      return null;
    }
  } catch (error) {
    console.error('Erro ao fazer login com superadmin:', error.response?.data || error.message);
    return null;
  }
};

// Verifica se o usuário é admin
export const checkIfUserIsAdmin = async (userId) => {
  try {
    console.log('=== VERIFICAÇÃO DE ADMIN ===');
    console.log('ID do usuário a verificar:', userId);
    
    // Obter token do superadmin
    const superAdminToken = await getSuperAdminToken();
    if (!superAdminToken) {
      console.log('❌ Não foi possível obter token do superadmin');
      return false;
    }
    
    console.log('✅ Token do superadmin obtido, consultando lista de admins...');
    
    const response = await axios.get(`${API_BASE_URL}/user-cliente/admins`, {
      headers: {
        'Authorization': `Bearer ${superAdminToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('📋 Lista de admins retornada:', response.data);
    console.log('📋 Tipo da resposta:', typeof response.data);
    console.log('📋 É array?', Array.isArray(response.data));
    
    // A API retorna {success: true, data: [...]}
    const adminsList = response.data.data;
    console.log('📋 Lista de admins extraída:', adminsList);
    console.log('📋 Tipo da lista:', typeof adminsList);
    console.log('📋 É array?', Array.isArray(adminsList));
    
    if (adminsList && Array.isArray(adminsList)) {
      console.log('🔍 Procurando usuário na lista de admins...');
      console.log('🔍 IDs dos admins:', adminsList.map(admin => admin._id));
      
      const isAdmin = adminsList.some(admin => {
        console.log(`🔍 Comparando: admin._id=${admin._id} vs userId=${userId}`);
        return admin._id === userId;
      });
      
      console.log('✅ Resultado da verificação de admin:', isAdmin);
      return isAdmin;
    }
    
    console.log('❌ Resposta da API não é um array válido');
    return false;
  } catch (error) {
    console.error('❌ Erro ao verificar se usuário é admin:', error.response?.data || error.message);
    return false;
  }
};

// Busca o ID do usuário logado
export const getCurrentUserId = async () => {
  try {
    console.log('=== OBTENDO ID DO USUÁRIO ===');
    const token = await SecureStore.getItemAsync('userToken');
    if (!token) {
      console.log('❌ Token não encontrado no SecureStore');
      return null;
    }
    
    console.log('✅ Token encontrado, decodificando...');
    
    // Decodificar o token JWT para obter o ID do usuário
    const payload = JSON.parse(atob(token.split('.')[1]));
    console.log('📋 Payload do token:', payload);
    
    const userId = payload.id || payload.userId || payload.sub;
    console.log('🆔 ID do usuário extraído:', userId);
    
    return userId;
  } catch (error) {
    console.error('❌ Erro ao obter ID do usuário:', error);
    return null;
  }
}; 