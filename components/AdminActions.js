import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Modal, 
  TextInput,
  Alert
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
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
    const response = await axios.post(`${API_BASE_URL}/app/authentication/authenticate`, SUPERADMIN_CREDENTIALS);
    
    if (response.data && response.data.success && response.data.data?.token) {
      return response.data.data.token;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Erro ao fazer login com superadmin:', error.response?.data || error.message);
    return null;
  }
};

const AdminActions = ({ ordem, onActionComplete }) => {
  const [showModal, setShowModal] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [observacao, setObservacao] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAction = async (type) => {
    setActionType(type);
    setShowModal(true);
  };

  const confirmAction = async () => {
    if (!observacao.trim()) {
      Alert.alert('Erro', 'Por favor, adicione uma observação.');
      return;
    }

    setLoading(true);
    try {
      // Obter token do superadmin para a ação
      const superAdminToken = await getSuperAdminToken();
      if (!superAdminToken) {
        Alert.alert('Erro', 'Não foi possível autenticar para realizar a ação.');
        return;
      }

      const newStatus = actionType === 'approve' ? 'Aprovada' : 'Negada';
      
      const response = await axios.put(
        `${API_BASE_URL}/ordem-servico/${ordem._id}/status`,
        {
          status: newStatus,
          observacao: observacao.trim()
        },
        {
          headers: {
            'Authorization': `Bearer ${superAdminToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        Alert.alert(
          'Sucesso', 
          `OS ${actionType === 'approve' ? 'aprovada' : 'negada'} com sucesso!`
        );
        setShowModal(false);
        setObservacao('');
        if (onActionComplete) {
          onActionComplete();
        }
      } else {
        Alert.alert('Erro', 'Não foi possível processar a ação.');
      }
    } catch (error) {
      console.error('Erro ao processar ação:', error.response?.data || error.message);
      Alert.alert('Erro', 'Ocorreu um erro ao processar a ação.');
    } finally {
      setLoading(false);
    }
  };

  const cancelAction = () => {
    setShowModal(false);
    setObservacao('');
    setActionType(null);
  };

  return (
    <>
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.approveButton]}
          onPress={() => handleAction('approve')}
        >
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Aprovar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.denyButton]}
          onPress={() => handleAction('deny')}
        >
          <Ionicons name="close-circle" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Negar</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showModal}
        transparent={true}
        animationType="slide"
        onRequestClose={cancelAction}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {actionType === 'approve' ? 'Aprovar' : 'Negar'} OS #{ordem.id_unico}
              </Text>
              <TouchableOpacity onPress={cancelAction} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#FAFF00" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <Text style={styles.modalLabel}>
                Observação (obrigatória):
              </Text>
              <TextInput
                style={styles.textInput}
                value={observacao}
                onChangeText={setObservacao}
                placeholder="Digite uma observação..."
                placeholderTextColor="#666"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={cancelAction}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.modalButton, 
                  actionType === 'approve' ? styles.confirmApproveButton : styles.confirmDenyButton
                ]}
                onPress={confirmAction}
                disabled={loading}
              >
                <Text style={styles.confirmButtonText}>
                  {loading ? 'Processando...' : 'Confirmar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  approveButton: {
    backgroundColor: '#10B981',
  },
  denyButton: {
    backgroundColor: '#EF4444',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FAFF00',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 16,
    color: '#FAFF00',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#374151',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#4B5563',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#6B7280',
  },
  confirmApproveButton: {
    backgroundColor: '#10B981',
  },
  confirmDenyButton: {
    backgroundColor: '#EF4444',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AdminActions; 