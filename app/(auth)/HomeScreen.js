import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  RefreshControl,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Alert,
  Modal
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Audio } from 'expo-av';
import { checkIfUserIsAdmin, getCurrentUserId } from '../../utils/userAuth';
import AdminBadge from '../../components/AdminBadge';
import AdminActions from '../../components/AdminActions';

const HomeScreen = ({ style }) => {
  const [ordens, setOrdens] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [ambientes, setAmbientes] = useState([]);
  const [selectedOrdem, setSelectedOrdem] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState(null);
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [modalImageUri, setModalImageUri] = useState(null);
  const [imageErrorCount, setImageErrorCount] = useState(0);
  const [imageRetryCount, setImageRetryCount] = useState(0);
  const [failedImages, setFailedImages] = useState(new Set());
  const MAX_RETRY_ATTEMPTS = 3;
  const [audioSound, setAudioSound] = useState(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  // Função para buscar ordens
  const fetchOrdens = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      
      const response = await axios.get('http://194.238.29.221:6789/ordem-servico', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        setOrdens(response.data.data);
      } else {
        console.error('Erro na resposta da API:', response.data);
      }
    } catch (error) {
      console.error('Erro ao buscar ordens:', error.response?.data || error.message);
    }
  };

  // Função para buscar ambientes
  const fetchAmbientes = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const response = await axios.get('http://194.238.29.221:6789/ambiente', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.data.success) {
        setAmbientes(response.data.data);
      }
    } catch (error) {
      console.error('Erro ao buscar ambientes:', error);
    }
  };

  // Função para verificar se o usuário é admin
  const checkAdminStatus = async () => {
    try {
      const currentUserId = await getCurrentUserId();
      if (currentUserId) {
        setUserId(currentUserId);
        const adminStatus = await checkIfUserIsAdmin(currentUserId);
        setIsAdmin(adminStatus);
      }
    } catch (error) {
      console.error('Erro ao verificar status de admin:', error);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    fetchOrdens();
    fetchAmbientes();
    checkAdminStatus();
  }, []);

  // Função para limpar cache de imagens falhadas (útil para refresh)
  const clearImageCache = useCallback(() => {
    setFailedImages(new Set());
    setImageRetryCount(0);
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    clearImageCache(); // Limpar cache ao fazer refresh
    Promise.all([fetchOrdens(), fetchAmbientes(), checkAdminStatus()]).then(() => setRefreshing(false));
  }, [clearImageCache]);

  const showOrdemDetails = async (ordem) => {
    // Resetar contadores ao abrir nova OS
    setImageRetryCount(0);
    setFailedImages(new Set());
    
    try {
      const token = await SecureStore.getItemAsync('userToken');

      const response = await axios.get(`http://194.238.29.221:6789/ordem-servico/id/${ordem._id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        setSelectedOrdem(response.data.data);
      } else {
        setSelectedOrdem(ordem);
      }
    } catch (error) {
      setSelectedOrdem(ordem);
    }
    
    setShowDetails(true);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedOrdem(null);
    setImageRetryCount(0);
    setFailedImages(new Set());
  };

  // Função para aceitar OS (passo_id: 1)
  const handleAcceptOS = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      
      // Atualizar a OS completa com o novo passo_id
      const updatedOrdem = {
        ...selectedOrdem,
        passo_id: 1
      };
      
      const response = await axios.patch(
        `http://194.238.29.221:6789/ordem-servico/${selectedOrdem._id}`,
        updatedOrdem,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        Alert.alert('Sucesso', 'OS aceita com sucesso!');
        closeDetails();
        fetchOrdens(); // Atualiza a lista
      } else {
        Alert.alert('Erro', 'Não foi possível aceitar a OS.');
      }
    } catch (error) {
      console.error('Erro ao aceitar OS:', error.response?.data || error.message);
      Alert.alert('Erro', 'Ocorreu um erro ao aceitar a OS.');
    }
  };

  // Função para recusar OS (passo_id: 100)
  const handleRejectOS = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      
      // Atualizar a OS completa com o novo passo_id
      const updatedOrdem = {
        ...selectedOrdem,
        passo_id: 100
      };
      
      const response = await axios.patch(
        `http://194.238.29.221:6789/ordem-servico/${selectedOrdem._id}`,
        updatedOrdem,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        Alert.alert('Sucesso', 'OS recusada com sucesso!');
        closeDetails();
        fetchOrdens(); // Atualiza a lista
      } else {
        Alert.alert('Erro', 'Não foi possível recusar a OS.');
      }
    } catch (error) {
      console.error('Erro ao recusar OS:', error.response?.data || error.message);
      Alert.alert('Erro', 'Ocorreu um erro ao recusar a OS.');
    }
  };

  // Função otimizada para recarregar imagens com limite de tentativas
  const reloadOrdemImages = useCallback(async (imageUrl) => {
    // Verificar se já tentamos muitas vezes
    if (imageRetryCount >= MAX_RETRY_ATTEMPTS) {
      setFailedImages(prev => new Set([...prev, imageUrl]));
      return;
    }

    // Verificar se esta imagem específica já falhou
    if (failedImages.has(imageUrl)) {
      return;
    }

    setImageRetryCount(prev => prev + 1);

    if (selectedOrdem && selectedOrdem._id) {
      try {
        const token = await SecureStore.getItemAsync('userToken');
        const response = await axios.get(`http://194.238.29.221:6789/ordem-servico/id/${selectedOrdem._id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (response.data.success) {
          setSelectedOrdem(response.data.data);
          setImageErrorCount(prev => prev + 1);
        }
      } catch (error) {
        // Marcar imagem como falhada após erro
        setFailedImages(prev => new Set([...prev, imageUrl]));
      }
    }
  }, [selectedOrdem, imageRetryCount, failedImages]);

  // Função para tocar ou pausar o áudio
  const handleAudioPress = async (audioUrl) => {
    try {
      if (audioSound) {
        if (isAudioPlaying) {
          await audioSound.pauseAsync();
          setIsAudioPlaying(false);
        } else {
          await audioSound.playAsync();
          setIsAudioPlaying(true);
        }
      } else if (audioUrl) {
        setIsAudioLoading(true);
        const { sound } = await Audio.Sound.createAsync({ uri: audioUrl }, { shouldPlay: true });
        setAudioSound(sound);
        setIsAudioPlaying(true);
        setIsAudioLoading(false);
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.didJustFinish) {
            setIsAudioPlaying(false);
          }
        });
      }
    } catch (error) {
      setIsAudioLoading(false);
      Alert.alert('Erro', 'Não foi possível reproduzir o áudio.');
    }
  };

  // Limpar áudio ao fechar modal
  useEffect(() => {
    if (!showDetails && audioSound) {
      audioSound.unloadAsync();
      setAudioSound(null);
      setIsAudioPlaying(false);
    }
  }, [showDetails]);

  // Componente de imagem com fallback otimizado
  const ImageWithFallback = React.memo(({ source, style, onPress, isMain = false }) => {
    const [hasError, setHasError] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const handleError = () => {
      setHasError(true);
      setIsLoading(false);
      reloadOrdemImages(source.uri);
    };

    const handleLoad = () => {
      setIsLoading(false);
    };

    if (hasError || failedImages.has(source.uri)) {
      return (
        <TouchableOpacity onPress={onPress} style={[style, styles.imageFallback]}>
          <Ionicons name="image-outline" size={isMain ? 48 : 32} color="#666" />
          <Text style={{ color: '#666', fontSize: isMain ? 12 : 10, marginTop: 4, textAlign: 'center' }}>
            Imagem não disponível
          </Text>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity onPress={onPress}>
        <Image
          source={source}
          style={style}
          resizeMode="cover"
          onError={handleError}
          onLoad={handleLoad}
        />
        {isLoading && (
          <View style={[style, styles.imageLoading]}>
            <Text style={{ color: '#FAFF00', fontSize: 12 }}>Carregando...</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  });

  return (
    <SafeAreaView style={[styles.container, style]}>
          <View style={styles.header}>
            <View style={styles.headerContent}>
            <Text style={styles.title}>Minhas OS's</Text>
              <AdminBadge isAdmin={isAdmin} />
            </View>
          </View>

          <ScrollView 
            style={styles.scrollView}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {ordens.map((ordem) => (
      <TouchableOpacity 
        key={ordem._id} 
        style={styles.ordemCard}
        onPress={() => showOrdemDetails(ordem)}
        activeOpacity={0.7}
      >
                <View style={styles.cardHeader}>
                  <Text style={styles.ordemId}>OS#{ordem.id_unico}</Text>
                  <View style={[
                    styles.statusBadge, 
                    { backgroundColor: getStatusColor(ordem.passo_id) }
                  ]}>
                    <Text style={styles.statusText}>{getStatusByPassoId(ordem.passo_id)}</Text>
                  </View>
                </View>
                
                <View style={styles.cardDivider} />
                
                <View style={styles.cardContent}>
                  <View style={styles.infoRow}>
                    <Ionicons name="calendar-outline" size={18} color="#FAFF00" />
                    <Text style={styles.infoText}>
                      Data: {new Date(ordem.data_hora_solicitacao).toLocaleDateString()}
                    </Text>
                  </View>
                  
                  <View style={styles.infoRow}>
                    <Ionicons name="location-outline" size={18} color="#FAFF00" />
                    <Text style={styles.infoText}>
                      Local: SALA {ordem.ambiente_id}
                    </Text>
                  </View>
                  
                  <View style={styles.infoRow}>
                    <Ionicons name="construct-outline" size={18} color="#FAFF00" />
                    <Text style={styles.infoText}>
                      Objeto: {ordem.tipo_servico}
                    </Text>
                  </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="chevron-forward" size={16} color="#FAFF00" />
          <Text style={styles.tapToViewText}>Toque para ver detalhes</Text>
                </View>
        
        {/* Ações de Admin */}
        {isAdmin && ordem.status === 'Pendente' && (
          <AdminActions 
            ordem={ordem} 
            onActionComplete={fetchOrdens}
          />
        )}
              </View>
    </TouchableOpacity>
            ))}
          </ScrollView>

      {/* Modal de Detalhes da OS */}
      {showDetails && selectedOrdem && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalhes da OS #{selectedOrdem.id_unico}</Text>
              <TouchableOpacity onPress={closeDetails} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#FAFF00" />
              </TouchableOpacity>
            </View>

            <ScrollView style={{flexGrow: 1}} contentContainerStyle={{paddingBottom: 30}} showsVerticalScrollIndicator={true}>
              {/* IMAGEM PRINCIPAL */}
              {selectedOrdem.imageUrls && selectedOrdem.imageUrls.length > 0 && (
                <View style={{alignItems: 'center', marginBottom: 18}}>
                  <ImageWithFallback
                    source={{ uri: selectedOrdem.imageUrls[0] }}
                    style={{ width: 220, height: 220, borderRadius: 16, borderWidth: 3, borderColor: '#FAFF00', marginTop: 2, backgroundColor: '#222' }}
                    onPress={() => { setModalImageUri(selectedOrdem.imageUrls[0]); setImageModalVisible(true); }}
                    isMain={true}
                  />
                </View>
              )}

              {/* INFORMAÇÕES BÁSICAS */}
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Informações da OS</Text>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>ID Único:</Text><Text style={styles.detailValue}>#{selectedOrdem.id_unico || 'N/A'}</Text></View>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>Status:</Text><Text style={styles.detailValue}>{getStatusByPassoId(selectedOrdem.passo_id)}</Text></View>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>Data:</Text><Text style={styles.detailValue}>{selectedOrdem.data_hora_solicitacao ? new Date(selectedOrdem.data_hora_solicitacao).toLocaleDateString() : 'N/A'}</Text></View>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>Ambiente:</Text><Text style={styles.detailValue}>{selectedOrdem.ambiente_id || 'N/A'}</Text></View>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>Ativo:</Text><Text style={styles.detailValue}>{selectedOrdem.ativo_id || 'N/A'}</Text></View>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>Tipo:</Text><Text style={styles.detailValue}>{selectedOrdem.tipo_servico || 'N/A'}</Text></View>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>Urgência:</Text><Text style={styles.detailValue}>{selectedOrdem.urgencia_id === 1 || selectedOrdem.urgencia_id === '1' ? 'Baixa' : selectedOrdem.urgencia_id === 2 || selectedOrdem.urgencia_id === '2' ? 'Média' : selectedOrdem.urgencia_id === 3 || selectedOrdem.urgencia_id === '3' ? 'Alta' : selectedOrdem.urgencia_id === 4 || selectedOrdem.urgencia_id === '4' ? 'Crítica' : 'Não informada'}</Text></View>
                <View style={styles.detailRow}><Text style={styles.detailLabel}>Interrompe Atividade:</Text><Text style={styles.detailValue}>{selectedOrdem.interrompe_atividade !== undefined ? (selectedOrdem.interrompe_atividade === true || selectedOrdem.interrompe_atividade === 'true' ? 'Sim' : 'Não') : 'N/A'}</Text></View>
              </View>

              {/* COMENTÁRIO */}
              {selectedOrdem.comentario && (
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Comentário</Text>
                  <Text style={styles.commentText}>{selectedOrdem.comentario}</Text>
                </View>
              )}

              {/* GALERIA DE IMAGENS - TODAS AS IMAGENS */}
              {selectedOrdem.imageUrls && selectedOrdem.imageUrls.length > 0 && (
                <View style={styles.detailSection}>
                  <Text style={styles.sectionTitle}>Galeria de Imagens</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop: 8}}>
                    {selectedOrdem.imageUrls.map((img, idx) => (
                      <ImageWithFallback
                        key={img + imageErrorCount}
                        source={{ uri: img }}
                        style={{ width: 90, height: 90, borderRadius: 10, borderWidth: 2, borderColor: '#FAFF00', marginRight: 10, backgroundColor: '#222' }}
                        onPress={() => { setModalImageUri(img); setImageModalVisible(true); }}
                        isMain={false}
                      />
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* PLAYER DE ÁUDIO */}
              {selectedOrdem.audioUrl && (
                <View style={styles.audioContainer}>
                  <View style={styles.audioInfo}>
                    <Ionicons name="musical-notes" size={24} color="#FAFF00" />
                    <Text style={styles.audioText}>Áudio da OS</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.playButton}
                    onPress={() => handleAudioPress(selectedOrdem.audioUrl)}
                    disabled={isAudioLoading}
                  >
                    {isAudioLoading ? (
                      <Ionicons name="sync" size={24} color="#262626" />
                    ) : isAudioPlaying ? (
                      <Ionicons name="pause" size={24} color="#262626" />
                    ) : (
                      <Ionicons name="play" size={24} color="#262626" />
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {/* Botões de Admin no Modal */}
              {isAdmin && selectedOrdem.passo_id === 0 && (
                <View style={styles.adminActionsSection}>
                  <Text style={styles.sectionTitle}>Ações de Admin</Text>
                  <View style={styles.adminButtonsContainer}>
                    <TouchableOpacity
                      style={[styles.adminButton, styles.acceptButton]}
                      onPress={handleAcceptOS}
                    >
                      <Ionicons name="checkmark-circle" size={24} color="#fff" />
                      <Text style={styles.adminButtonText}>Aceitar OS</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[styles.adminButton, styles.rejectButton]}
                      onPress={handleRejectOS}
                    >
                      <Ionicons name="close-circle" size={24} color="#fff" />
                      <Text style={styles.adminButtonText}>Recusar OS</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
          </ScrollView>
          </View>

          {/* Modal de Imagem em Tela Cheia */}
          <Modal visible={imageModalVisible} transparent={true} animationType="fade" onRequestClose={() => setImageModalVisible(false)}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center' }}>
              <TouchableOpacity style={{ position: 'absolute', top: 40, right: 20, zIndex: 2 }} onPress={() => setImageModalVisible(false)}>
                <Ionicons name="close-circle" size={44} color="#FAFF00" />
              </TouchableOpacity>
              {modalImageUri && (
                <ImageWithFallback
                  source={{ uri: modalImageUri }}
                  style={{ width: '90%', height: '70%', borderRadius: 16, borderWidth: 3, borderColor: '#FAFF00', backgroundColor: '#222' }}
                  onPress={() => setImageModalVisible(false)}
                  isMain={true}
                />
              )}
            </View>
          </Modal>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#262626',
  },
  header: {
    padding: 16,
    backgroundColor: '#262626',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 28,
    color: '#FAFF00',
    fontWeight: 'bold',
  },
  scrollView: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  ordemCard: {
    backgroundColor: '#363636',
    borderRadius: 12,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#2A2A2A',
  },
  ordemId: {
    fontSize: 18,
    color: '#FAFF00',
    fontWeight: 'bold',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    color: '#262626',
    fontWeight: 'bold',
    fontSize: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#404040',
  },
  cardContent: {
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 16,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: '#262626',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxHeight: '85%',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#404040',
  },
  modalTitle: {
    fontSize: 22,
    color: '#FAFF00',
    fontWeight: 'bold',
    flex: 1,
  },
  closeButton: {
    backgroundColor: '#FF4444',
    padding: 8,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    flex: 1,
  },
  detailSection: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#363636',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#FAFF00',
    fontWeight: 'bold',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#404040',
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 4,
  },
  detailLabel: {
    color: '#FAFF00',
    fontWeight: 'bold',
    marginRight: 10,
    minWidth: 120,
    fontSize: 14,
  },
  detailValue: {
    color: '#fff',
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
  },
  commentText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 22,
    backgroundColor: '#404040',
    padding: 12,
    borderRadius: 6,
    fontWeight: 'bold',
  },
  imageContainer: {
    width: 120,
    height: 120,
    marginRight: 10,
    marginBottom: 10,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FAFF00',
    position: 'relative',
  },
  detailImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  adminActionsSection: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#363636',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FAFF00',
  },
  adminButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 12,
  },
  adminButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  rejectButton: {
    backgroundColor: '#EF4444',
  },
  adminButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tapToViewText: {
    color: '#FAFF00',
    fontSize: 14,
    fontWeight: 'bold',
  },
  imageFallback: {
    backgroundColor: '#404040',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageLoading: {
    position: 'absolute',
    backgroundColor: '#404040',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  imageNumber: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: '#FAFF00',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  audioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    padding: 12,
    backgroundColor: '#404040',
    borderRadius: 8,
  },
  audioInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  audioText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
  },
  playButton: {
    padding: 10,
    borderRadius: 25,
    backgroundColor: '#FAFF00',
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// Função para obter o status baseado no passo_id
const getStatusByPassoId = (passoId) => {
  switch (passoId) {
    case 0:
      return 'Aguardando Aprovação';
    case 1:
      return 'OS Aprovada';
    case 100:
      return 'OS Recusada';
    default:
      return 'Status Desconhecido';
  }
};

// Função para definir as cores do status baseado no passo_id
const getStatusColor = (passoId) => {
  switch (passoId) {
    case 0:
      return '#FFC107'; // Amarelo - Aguardando
    case 1:
      return '#4CAF50'; // Verde - Aprovada
    case 100:
      return '#F44336'; // Vermelho - Recusada
    default:
      return '#757575'; // Cinza - Desconhecido
  }
};

export default HomeScreen;
