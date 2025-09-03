import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback, Alert, Image, SafeAreaView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { TextInput } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import { Audio } from 'expo-av';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as DocumentPicker from 'expo-document-picker';
import * as Permissions from 'expo-permissions';

const schema = yup.object().shape({
  images: yup.string(),
  ambiente_id: yup.string().required('Ambiente é obrigatório'),
  ativo_id: yup.string().required('Ativo é obrigatório'),
  comentario: yup.string().required('Comentário é obrigatório'),
  tipo_servico: yup.string().required('Tipo de serviço é obrigatório'),
  interrompe_atividade: yup.boolean().required('Este campo é obrigatório'),
  urgencia_id: yup.string().required('Urgência é obrigatória'),
});

const NovoServicoScreen = ({ style }) => {
  const [ambientes, setAmbientes] = useState([]);
  const [showAmbientes, setShowAmbientes] = useState(false);
  const [showTipoServico, setShowTipoServico] = useState(false);
  const [showUrgencia, setShowUrgencia] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [recording, setRecording] = useState(null);
  const [audioUri, setAudioUri] = useState(null);
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const tiposServico = [
    "Manutenção",
    "Melhoria",
    "Investimento"
  ];

  const niveisUrgencia = [
    { id: "1", nome: "Baixa" },
    { id: "2", nome: "Média" },
    { id: "3", nome: "Alta" },
    { id: "4", nome: "Crítica" }
  ];

  const { control, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      data_hora_solicitacao: new Date().toISOString(),
      interrompe_atividade: false,
      urgencia_id: ''
    }
  });

  useEffect(() => {
    fetchAmbientes();
    setValue('data_hora_solicitacao', new Date().toISOString());
  }, []);

  const fetchAmbientes = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      if (!token) {
        Alert.alert('Erro', 'Token de autenticação não encontrado. Faça login novamente.');
        return;
      }

      // Testar se o token é válido fazendo uma requisição simples
      try {
        console.log('Testando token de autenticação...');
        const testResponse = await axios.get('http://194.238.29.221:6789/ambiente', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        });
        console.log('Token válido, ambientes carregados:', testResponse.data.success);
        if (testResponse.data.success) {
          setAmbientes(testResponse.data.data);
        }
      } catch (authError) {
        console.error('Erro de autenticação:', authError.response?.status);
        if (authError.response?.status === 401) {
          Alert.alert('Erro de Autenticação', 'Sessão expirada. Faça login novamente.');
          return;
        }
      }
    } catch (error) {
      console.error('Erro ao buscar ambientes:', error);
    }
  };

  const pickImage = async () => {
    try {
      // Solicitar permissão primeiro
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permissão necessária', 'É necessário permitir acesso à galeria para selecionar imagens.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        selectionLimit: 10,
        quality: 1,
        aspect: [4, 3],
      });

      console.log('Resultado do ImagePicker:', result);

      if (!result.canceled && result.assets) {
        const imageUris = result.assets.map(asset => asset.uri);
        setSelectedImages(prevImages => [...prevImages, ...imageUris]);
        console.log('Imagens selecionadas:', imageUris);
      }
    } catch (error) {
      console.error('Erro ao selecionar imagens:', error);
      Alert.alert('Erro', 'Não foi possível acessar a galeria. Tente novamente.');
    }
  };

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permissão necessária', 'É necessário permitir acesso à câmera para tirar fotos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets) {
        const imageUri = result.assets[0].uri;
        setSelectedImages(prevImages => [...prevImages, imageUri]);
        console.log('Foto tirada:', imageUri);
      }
    } catch (error) {
      console.error('Erro ao tirar foto:', error);
      Alert.alert('Erro', 'Não foi possível acessar a câmera. Tente novamente.');
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Selecionar Imagens',
      'Escolha como deseja adicionar imagens:',
      [
        {
          text: 'Galeria',
          onPress: pickImage,
        },
        {
          text: 'Câmera',
          onPress: takePhoto,
        },
        {
          text: 'Cancelar',
          style: 'cancel',
        },
      ]
    );
  };

  const pickAudio = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.type === 'success') {
        setAudioUri(result.uri);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar o áudio.');
    }
  };

  const recordingOptions = {
    android: {
      extension: '.m4a',
      outputFormat: 2, // MPEG_4
      audioEncoder: 3, // AAC
      sampleRate: 44100,
      numberOfChannels: 1,
      bitRate: 192000,
    },
    ios: {
      extension: '.m4a',
      audioQuality: 127, // MAX
      sampleRate: 44100,
      numberOfChannels: 1,
      bitRate: 192000,
      linearPCMBitDepth: 16,
      linearPCMIsBigEndian: false,
      linearPCMIsFloat: false,
    },
  };

  const onSubmit = async (data) => {
    try {
      console.log('Iniciando envio do formulário...');
      console.log('Dados do formulário:', data);
      console.log('Imagens selecionadas:', selectedImages.length);

      // Validação adicional
      if (!data.ambiente_id) {
        Alert.alert('Erro', 'Por favor, selecione um ambiente.');
        return;
      }

      if (!data.ativo_id) {
        Alert.alert('Erro', 'Por favor, informe o ID do ativo.');
        return;
      }

      if (!data.comentario) {
        Alert.alert('Erro', 'Por favor, informe um comentário.');
        return;
      }

      if (!data.tipo_servico) {
        Alert.alert('Erro', 'Por favor, selecione o tipo de serviço.');
        return;
      }

      if (!data.urgencia_id) {
        Alert.alert('Erro', 'Por favor, selecione o nível de urgência.');
        return;
      }

      const token = await SecureStore.getItemAsync('userToken');
      console.log('Token obtido:', token ? 'Sim' : 'Não');

      if (!token) {
        Alert.alert('Erro', 'Token de autenticação não encontrado. Faça login novamente.');
        return;
      }

      const formData = new FormData();

      // Adiciona as imagens se existirem
      if (selectedImages.length > 0) {
        selectedImages.forEach((image, index) => {
          formData.append('images', {
            uri: image,
            type: 'image/jpeg',
            name: `image${index + 1}.jpg`
          });
        });
        console.log(`${selectedImages.length} imagens adicionadas ao FormData`);
      }

      // Adiciona o áudio se existir
      if (audioUri) {
        formData.append('audio', {
          uri: audioUri,
          type: 'audio/m4a',
          name: 'audio.m4a'
        });
        console.log('Áudio adicionado ao FormData:', audioUri);
      }

      // Adiciona a data atual automaticamente
      formData.append('data_hora_solicitacao', new Date().toISOString());

      // Adiciona os outros campos
      formData.append('ambiente_id', data.ambiente_id);
      formData.append('ativo_id', data.ativo_id);
      formData.append('comentario', data.comentario);
      formData.append('tipo_servico', data.tipo_servico);
      formData.append('interrompe_atividade', data.interrompe_atividade);
      formData.append('urgencia_id', data.urgencia_id);

      console.log('FormData preparado, enviando para:', 'http://194.238.29.221:6789/ordens');

      // Log detalhado do FormData
      console.log('Conteúdo do FormData:');
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      // Primeiro, tentar enviar sem imagens como JSON para testar
      const jsonData = {
        data_hora_solicitacao: new Date().toISOString(),
        ambiente_id: data.ambiente_id,
        ativo_id: data.ativo_id,
        comentario: data.comentario,
        tipo_servico: data.tipo_servico,
        interrompe_atividade: data.interrompe_atividade,
        urgencia_id: data.urgencia_id
      };

      console.log('Tentando enviar como JSON primeiro...');
      console.log('Dados JSON:', jsonData);

      let response;
      try {
        // Tentar primeiro como JSON
        response = await axios.post(
          'http://194.238.29.221:6789/ordens',
          jsonData,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            timeout: 30000,
          }
        );
        console.log('Sucesso com JSON no endpoint /ordens');
      } catch (jsonError) {
        console.log('Erro com JSON no endpoint /ordens:', jsonError.response?.status, jsonError.response?.data);
        
        // Se falhar, tentar com FormData
        try {
          console.log('Tentando com FormData no endpoint /ordens...');
          response = await axios.post(
            'http://194.238.29.221:6789/ordens',
            formData,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
              },
              timeout: 30000,
            }
          );
          console.log('Sucesso com FormData no endpoint /ordens');
        } catch (formDataError) {
          console.log('Erro com FormData no endpoint /ordens:', formDataError.response?.status, formDataError.response?.data);
          console.log('Tentando endpoint /ordem-servico...');
          
          // Se falhar, tentar o endpoint /ordem-servico
          response = await axios.post(
            'http://194.238.29.221:6789/ordem-servico',
            formData,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
              },
              timeout: 30000,
            }
          );
          console.log('Sucesso com endpoint /ordem-servico');
        }
      }

      console.log('Resposta do servidor:', response.status, response.data);

      if (response.data.success) {
        Alert.alert('Sucesso', 'Ordem de serviço criada com sucesso!');
        // Limpar formulário após sucesso
        setSelectedImages([]);
        // Resetar formulário
        // Você pode adicionar reset do formulário aqui se necessário
      } else {
        Alert.alert('Erro', response.data.message || 'Erro ao criar ordem de serviço');
      }
    } catch (error) {
      console.error('Erro detalhado ao enviar formulário:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        config: error.config
      });

      if (error.response?.status === 401) {
        Alert.alert('Erro de Autenticação', 'Sessão expirada. Faça login novamente.');
      } else if (error.response?.status === 400) {
        Alert.alert('Erro de Validação', error.response.data.message || 'Dados inválidos');
      } else if (error.code === 'ECONNABORTED') {
        Alert.alert('Erro de Conexão', 'Tempo limite excedido. Verifique sua conexão.');
      } else if (error.message.includes('Network Error')) {
        Alert.alert('Erro de Rede', 'Não foi possível conectar ao servidor. Verifique sua conexão.');
      } else {
        Alert.alert('Erro', 'Não foi possível criar a ordem de serviço. Tente novamente.');
      }
    }
  };

  const removeImage = (index) => {
    setSelectedImages(prevImages => prevImages.filter((_, i) => i !== index));
  };

  const clearAllImages = () => {
    setSelectedImages([]);
  };

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão negada', 'É necessário permitir acesso ao microfone.');
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: false,
      });
      const { recording } = await Audio.Recording.createAsync(recordingOptions);
      setRecording(recording);
    } catch (err) {
      console.error('Erro ao iniciar gravação:', err);
    }
  };

  const stopRecording = async () => {
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setAudioUri(uri);
      setRecording(null);
    } catch (err) {
      console.error('Erro ao parar gravação:', err);
    }
  };

  const removeAudio = () => {
    setAudioUri(null);
  };

  const playAudio = async () => {
    if (!audioUri) return;
    try {
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }
      const { sound: newSound } = await Audio.Sound.createAsync({ uri: audioUri });
      setSound(newSound);
      setIsPlaying(true);
      await newSound.playAsync();
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          newSound.unloadAsync();
          setSound(null);
        }
      });
    } catch (err) {
      console.error('Erro ao tocar áudio:', err);
    }
  };

  const stopAudio = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
      setIsPlaying(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, style]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0} // ajuste conforme necessário
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView 
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>Nova Ordem de Serviço</Text>

            <TouchableOpacity style={styles.imageButton} onPress={showImageOptions}>
              <Text style={styles.buttonText}>
                {selectedImages.length > 0 
                  ? `${selectedImages.length} imagem${selectedImages.length > 1 ? 'ns' : ''} selecionada${selectedImages.length > 1 ? 's' : ''}` 
                  : 'Selecionar Imagens'}
              </Text>
            </TouchableOpacity>

            {selectedImages.length > 0 && (
              <View style={styles.selectedImagesContainer}>
                <View style={styles.selectedImagesHeader}>
                  <Text style={styles.selectedImagesTitle}>Imagens Selecionadas:</Text>
                  <TouchableOpacity onPress={clearAllImages} style={styles.clearButton}>
                    <Text style={styles.clearButtonText}>Limpar Todas</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScrollView}>
                  {selectedImages.map((imageUri, index) => (
                    <View key={index} style={styles.imageContainer}>
                      <Image source={{ uri: imageUri }} style={styles.selectedImage} />
                      <TouchableOpacity 
                        style={styles.removeImageButton}
                        onPress={() => removeImage(index)}
                      >
                        <Text style={styles.removeImageText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            <Controller
              control={control}
              name="ambiente_id"
              render={({ field: { onChange, value } }) => (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Ambiente</Text>
                  <TouchableOpacity 
                    style={styles.select}
                    onPress={() => setShowAmbientes(!showAmbientes)}
                  >
                    <Text style={styles.selectText}>
                      {value ? ambientes.find(amb => amb._id === value)?.nome || 'Selecione' : 'Selecione o ambiente'}
                    </Text>
                  </TouchableOpacity>
                  {showAmbientes && (
                    <View style={styles.dropdown}>
                      {ambientes.map((ambiente) => (
                        <TouchableOpacity
                          key={ambiente._id}
                          style={styles.dropdownItem}
                          onPress={() => {
                            onChange(ambiente._id);
                            setShowAmbientes(false);
                          }}
                        >
                          <Text style={styles.dropdownText}>{ambiente.nome}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  {errors.ambiente_id && (
                    <Text style={styles.errorText}>{errors.ambiente_id.message}</Text>
                  )}
                </View>
              )}
            />

            <Controller
              control={control}
              name="ativo_id"
              render={({ field: { onChange, value } }) => (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Ativo</Text>
                  <TextInput
                    style={styles.input}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Digite o ID do ativo"
                    placeholderTextColor="#666"
                  />
                  {errors.ativo_id && (
                    <Text style={styles.errorText}>{errors.ativo_id.message}</Text>
                  )}
                </View>
              )}
            />

            <Controller
              control={control}
              name="tipo_servico"
              render={({ field: { onChange, value } }) => (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Tipo de Serviço</Text>
                  <TouchableOpacity 
                    style={styles.select}
                    onPress={() => setShowTipoServico(!showTipoServico)}
                  >
                    <Text style={styles.selectText}>
                      {value || 'Selecione o tipo de serviço'}
                    </Text>
                  </TouchableOpacity>
                  
                  {showTipoServico && (
                    <View style={styles.dropdown}>
                      {tiposServico.map((tipo) => (
                        <TouchableOpacity
                          key={tipo}
                          style={styles.dropdownItem}
                          onPress={() => {
                            onChange(tipo);
                            setShowTipoServico(false);
                          }}
                        >
                          <Text style={styles.dropdownText}>{tipo}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  {errors.tipo_servico && (
                    <Text style={styles.errorText}>{errors.tipo_servico.message}</Text>
                  )}
                </View>
              )}
            />

            <Controller
              control={control}
              name="urgencia_id"
              render={({ field: { onChange, value } }) => (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Nível de Urgência</Text>
                  <TouchableOpacity 
                    style={styles.select}
                    onPress={() => setShowUrgencia(!showUrgencia)}
                  >
                    <Text style={styles.selectText}>
                      {value ? niveisUrgencia.find(urg => urg.id === value)?.nome || 'Selecione' : 'Selecione o nível de urgência'}
                    </Text>
                  </TouchableOpacity>
                  
                  {showUrgencia && (
                    <View style={styles.dropdown}>
                      {niveisUrgencia.map((urgencia) => (
                        <TouchableOpacity
                          key={urgencia.id}
                          style={styles.dropdownItem}
                          onPress={() => {
                            onChange(urgencia.id);
                            setShowUrgencia(false);
                          }}
                        >
                          <Text style={styles.dropdownText}>{urgencia.nome}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                  {errors.urgencia_id && (
                    <Text style={styles.errorText}>{errors.urgencia_id.message}</Text>
                  )}
                </View>
              )}
            />

            <View style={{ marginBottom: 15 }}>
              <Text style={styles.label}>Áudio (opcional)</Text>
              {!recording && (
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity style={styles.audioButton} onPress={startRecording}>
                    <Text style={styles.buttonText}>Gravar Áudio</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.audioButton} onPress={pickAudio}>
                    <Text style={styles.buttonText}>Selecionar Áudio</Text>
                  </TouchableOpacity>
                </View>
              )}
              {recording && (
                <TouchableOpacity style={styles.audioButton} onPress={stopRecording}>
                  <Text style={styles.buttonText}>Parar Gravação</Text>
                </TouchableOpacity>
              )}
              {audioUri && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, backgroundColor: '#363636', borderRadius: 12, padding: 12, marginBottom: 10 }}>
                  <TouchableOpacity onPress={isPlaying ? stopAudio : playAudio} style={{
                    width: 44, height: 44, borderRadius: 22, backgroundColor: '#FAFF00', justifyContent: 'center', alignItems: 'center', marginRight: 16
                  }}>
                    <Ionicons name={isPlaying ? 'pause' : 'play'} size={28} color="#262626" />
                  </TouchableOpacity>
                  <Text style={{ color: '#fff', fontWeight: 'bold', flex: 1 }}>Áudio selecionado</Text>
                  <TouchableOpacity onPress={removeAudio} style={{ marginLeft: 8, padding: 6 }}>
                    <Ionicons name="trash" size={22} color="#FF4444" />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <Controller
              control={control}
              name="comentario"
              render={({ field: { onChange, value } }) => (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Comentário</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    onChangeText={onChange}
                    value={value}
                    multiline
                    numberOfLines={4}
                    placeholder="Digite o comentário"
                    placeholderTextColor="#666"
                  />
                  {errors.comentario && (
                    <Text style={styles.errorText}>{errors.comentario.message}</Text>
                  )}
                </View>
              )}
            />

            <Controller
              control={control}
              name="interrompe_atividade"
              render={({ field: { onChange, value } }) => (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Interrompe Atividade?</Text>
                  <TouchableOpacity 
                    style={[styles.toggleButton, value ? styles.toggleActive : styles.toggleInactive]}
                    onPress={() => onChange(!value)}
                  >
                    <Text style={[styles.toggleText, value ? styles.toggleTextActive : styles.toggleTextInactive]}>
                      {value ? 'Sim' : 'Não'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            />

            <TouchableOpacity 
              style={styles.submitButton}
              onPress={handleSubmit(onSubmit)}
            >
              <Text style={styles.submitButtonText}>Criar Ordem de Serviço</Text>
            </TouchableOpacity>

            <View style={styles.bottomSpacing} />
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#262626',
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    color: '#FAFF00',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    color: '#FAFF00',
    marginBottom: 5,
    fontSize: 16,
  },
  input: {
    backgroundColor: '#363636',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  errorText: {
    color: '#ff4444',
    fontSize: 12,
    marginTop: 5,
  },
  imageButton: {
    backgroundColor: '#FAFF00',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  buttonText: {
    color: '#262626',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  select: {
    backgroundColor: '#363636',
    borderRadius: 8,
    padding: 12,
  },
  selectText: {
    color: '#fff',
    fontSize: 16,
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#363636',
    borderRadius: 8,
    marginTop: 5,
    zIndex: 1000,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  dropdownText: {
    color: '#fff',
    fontSize: 16,
  },
  toggleButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: '#FAFF00',
  },
  toggleInactive: {
    backgroundColor: '#363636',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '500',
  },
  toggleTextActive: {
    color: '#262626',
  },
  toggleTextInactive: {
    color: '#fff',
  },
  submitButton: {
    backgroundColor: '#FAFF00',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonText: {
    color: '#262626',
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bottomSpacing: {
    height: 100,
  },
  selectedImagesContainer: {
    marginBottom: 15,
  },
  selectedImagesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  selectedImagesTitle: {
    color: '#FAFF00',
    fontSize: 16,
  },
  clearButton: {
    backgroundColor: '#FF4444',
    padding: 8,
    borderRadius: 8,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  imagesScrollView: {
    height: 120,
    paddingHorizontal: 10,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 10,
  },
  selectedImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FAFF00',
  },
  removeImageButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF4444',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  removeImageText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  audioButton: {
    backgroundColor: '#FAFF00',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
});

export default NovoServicoScreen; 