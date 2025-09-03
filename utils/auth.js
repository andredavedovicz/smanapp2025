import { getEndpoint, getHeaders } from './api';

export const loginUser = async (email, password) => {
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
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erro ao fazer login');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erro no login:', error);
    throw error;
  }
};

export const registerUser = async (userData) => {
  try {
    const response = await fetch(
      getEndpoint('auth', 'register'),
      {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(userData)
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Erro ao registrar');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erro no registro:', error);
    throw error;
  }
}; 