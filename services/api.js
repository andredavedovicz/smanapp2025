import { getEndpoint, getHeaders } from '../utils/api';

// Serviço de Autenticação
export const authService = {
  login: async (credentials) => {
    const response = await fetch(getEndpoint('auth', 'login'), {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(credentials)
    });
    return await response.json();
  },

  refreshToken: async (token) => {
    const response = await fetch(getEndpoint('auth', 'refreshToken'), {
      method: 'POST',
      headers: getHeaders(token)
    });
    return await response.json();
  }
};

// Serviço de Ordens de Serviço
export const ordemService = {
  listar: async (token) => {
    const response = await fetch(getEndpoint('ordens', 'listar'), {
      headers: getHeaders(token)
    });
    return await response.json();
  },

  criar: async (ordem, token) => {
    const response = await fetch(getEndpoint('ordens', 'criar'), {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(ordem)
    });
    return await response.json();
  },

  buscarPorId: async (id, token) => {
    const response = await fetch(getEndpoint('ordens', 'buscarPorId', { id }), {
      headers: getHeaders(token)
    });
    return await response.json();
  },

  atualizar: async (id, ordem, token) => {
    const response = await fetch(getEndpoint('ordens', 'atualizar', { id }), {
      method: 'PUT',
      headers: getHeaders(token),
      body: JSON.stringify(ordem)
    });
    return await response.json();
  },

  deletar: async (id, token) => {
    const response = await fetch(getEndpoint('ordens', 'deletar', { id }), {
      method: 'DELETE',
      headers: getHeaders(token)
    });
    return await response.json();
  },

  buscarPorStatus: async (status, token) => {
    const response = await fetch(getEndpoint('ordens', 'buscarPorStatus', { status }), {
      headers: getHeaders(token)
    });
    return await response.json();
  }
};

// Serviço de Clientes
export const clienteService = {
  listar: async (token) => {
    const response = await fetch(getEndpoint('clientes', 'listar'), {
      headers: getHeaders(token)
    });
    return await response.json();
  },

  criar: async (cliente, token) => {
    const response = await fetch(getEndpoint('clientes', 'criar'), {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(cliente)
    });
    return await response.json();
  },

  buscarPorId: async (id, token) => {
    const response = await fetch(getEndpoint('clientes', 'buscarPorId', { id }), {
      headers: getHeaders(token)
    });
    return await response.json();
  }
};

// Serviço de Técnicos
export const tecnicoService = {
  listar: async (token) => {
    const response = await fetch(getEndpoint('tecnicos', 'listar'), {
      headers: getHeaders(token)
    });
    return await response.json();
  },

  buscarPorEspecialidade: async (especialidade, token) => {
    const response = await fetch(getEndpoint('tecnicos', 'buscarPorEspecialidade', { especialidade }), {
      headers: getHeaders(token)
    });
    return await response.json();
  }
}; 