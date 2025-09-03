import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, Image, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

// Schema de validação com Yup
const schema = yup.object({
  email: yup.string().email("Email Invalido").required("Informe seu Email"),
  password: yup
    .string()
    .min(6, "A senha deve ter pelo menos 6 digitos")
    .required("Informe sua senha"),
});

const TOKEN_KEY = "userToken";

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const handleLogin = async (loginData) => {
    console.log(loginData);
    setLoading(true);

    try {
      const response = await fetch(
        "http://194.238.29.221:6789/app/authentication/authenticate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(loginData),
        }
      );

      const result = await response.json();

      if (result.success && result.data?.token) {
        await SecureStore.setItemAsync(TOKEN_KEY, result.data.token);
        router.replace("/(auth)/HomeScreen"); // Redireciona para a página principal
      } else {
        Alert.alert("Erro", result.errors?.message || "Credenciais inválidas");
      }
    } catch (error) {
      Alert.alert("Erro", "Falha na conexão");
      console.error("Erro ao fazer login:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Envolvendo tudo com KeyboardAvoidingView
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View className="flex-1 justify-center items-center bg-black2 px-6">
        {/* Logo */}
        <Image
          source={require("../../assets/images/smansplash.png")}
          className="w-64 h-64 mb-4"
          resizeMode="contain"
        />

        {/* Nome e Subtítulo */}
        <Text className="text-4xl font-bold text-yellowSman">SMAN</Text>
        <Text className="text-lg text-gray-300 mb-8">Sistema de Manutenção</Text>

        {/* Campo de Email */}
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                placeholder="Digite seu Email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                keyboardType="email-address"
                className={`w-full h-12 border ${
                  errors.email ? "border-red-500" : "border-gray-300"
                } rounded-lg px-4 mb-4 bg-white`}
                placeholderTextColor="#A9A9A9"
              />
              {errors.email && (
                <Text className="text-red-500 text-sm mt-[-15px]">
                  {errors.email.message} {/* Garantir que a mensagem de erro está dentro de <Text> */}
                </Text>
              )}
            </>
          )}
        />

        {/* Campo de Senha */}
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <>
              <TextInput
                placeholder="Digite sua Senha"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry={true}
                className={`w-full h-12 mt-[10px] border ${
                  errors.password ? "border-red-500 border-2" : "border-gray-300"
                } rounded-lg px-4 mb-4 bg-white`}
                placeholderTextColor="#A9A9A9"
              />
              {errors.password && (
                <Text className="text-red-500 text-sm mt-[-15px]">
                  {errors.password.message} {/* Garantir que a mensagem de erro está dentro de <Text> */}
                </Text>
              )}
            </>
          )}
        />

        {/* Botão de Login */}
        <TouchableOpacity
          onPress={handleSubmit(handleLogin)}
          disabled={loading}
          className={`w-full h-12 rounded-lg flex items-center mt-[20px] justify-center ${
            loading ? "bg-gray-400" : "bg-yellowSman"
          }`}
        >
          <Text className="text-black2 font-semibold">
            {loading ? "Entrando..." : "Entrar"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
