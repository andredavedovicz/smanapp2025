# Guia Completo para Publicação nas Lojas

## 📱 Publicação no App Store (iOS)

### 1. Preparação Inicial

#### 1.1 Conta Apple Developer
- Crie uma conta Apple Developer ($99/ano) em [developer.apple.com](https://developer.apple.com)
- Acesse o [App Store Connect](https://appstoreconnect.apple.com)

#### 1.2 Configurar App no App Store Connect
1. Acesse [App Store Connect](https://appstoreconnect.apple.com)
2. Clique em "My Apps" → "+" → "New App"
3. Preencha:
   - **Platforms**: iOS
   - **Name**: SmanApp - Gestão de OS
   - **Primary language**: Portuguese (Brazil)
   - **Bundle ID**: com.smandev.smanapp2025
   - **SKU**: smanapp2025-ios
   - **User Access**: Full Access

#### 1.3 Obter IDs Necessários
- **Apple ID**: Seu email da Apple
- **Team ID**: Encontrado em [developer.apple.com/account](https://developer.apple.com/account) → Membership
- **App Store Connect App ID**: ID do app criado no App Store Connect

### 2. Build e Submissão

#### 2.1 Configurar EAS
```bash
# Fazer login no Expo
eas login

# Configurar projeto
eas build:configure
```

#### 2.2 Atualizar eas.json
Substitua os valores no arquivo `eas.json`:
```json
{
  "submit": {
    "production": {
      "ios": {
        "appleId": "seu-apple-id@email.com",
        "ascAppId": "1234567890", // ID do App Store Connect
        "appleTeamId": "ABC123DEF4" // Team ID
      }
    }
  }
}
```

#### 2.3 Build para iOS
```bash
# Build de produção
eas build --platform ios --profile production

# Aguarde o build completar (pode levar 15-30 minutos)
```

#### 2.4 Submissão
```bash
# Submeter para App Store
eas submit --platform ios --profile production
```

### 3. Revisão da Apple
- A Apple pode levar 1-7 dias para revisar
- Certifique-se de que todas as permissões estão justificadas
- Prepare screenshots e descrições em português

---

## 🤖 Publicação no Google Play Store (Android)

### 1. Preparação Inicial

#### 1.1 Conta Google Play Console
- Crie uma conta em [play.google.com/console](https://play.google.com/console)
- Pague a taxa única de $25

#### 1.2 Configurar App no Google Play Console
1. Acesse [Google Play Console](https://play.google.com/console)
2. Clique em "Create app"
3. Preencha:
   - **App name**: SmanApp - Gestão de OS
   - **Default language**: Portuguese (Brazil)
   - **App or game**: App
   - **Free or paid**: Free

#### 1.3 Configurar Service Account
1. No Google Play Console, vá em "Setup" → "API access"
2. Clique em "Create new service account"
3. Baixe o arquivo JSON da service account
4. Salve como `google-service-account.json` na raiz do projeto

### 2. Build e Submissão

#### 2.1 Build para Android
```bash
# Build de produção
eas build --platform android --profile production

# Aguarde o build completar (pode levar 10-20 minutos)
```

#### 2.2 Submissão
```bash
# Submeter para Google Play
eas submit --platform android --profile production
```

### 3. Configuração na Play Store
1. **Store listing**: Adicione descrição, screenshots, ícones
2. **Content rating**: Complete o questionário de classificação
3. **Pricing & distribution**: Configure países e preço
4. **App release**: Faça upload do APK/AAB

---

## 🔧 Configurações Importantes

### 1. Ícones e Imagens
Certifique-se de ter:
- **Icon**: 1024x1024px (PNG)
- **Splash**: 1242x2436px (PNG)
- **Screenshots**: Várias resoluções para cada plataforma

### 2. Permissões
Todas as permissões devem ter justificativas claras:
- **Câmera**: Para tirar fotos das ordens de serviço
- **Microfone**: Para gravar áudio das ordens de serviço
- **Galeria**: Para selecionar imagens existentes

### 3. Política de Privacidade
- Crie uma política de privacidade
- Hoste em um site público
- Adicione o link nas configurações das lojas

---

## 📋 Checklist Final

### iOS (App Store)
- [ ] Conta Apple Developer ativa
- [ ] App criado no App Store Connect
- [ ] Bundle ID configurado
- [ ] Ícones e screenshots preparados
- [ ] Descrição e keywords em português
- [ ] Política de privacidade
- [ ] Build de produção gerado
- [ ] App submetido para revisão

### Android (Play Store)
- [ ] Conta Google Play Console ativa
- [ ] App criado no Play Console
- [ ] Service account configurada
- [ ] Package name configurado
- [ ] Ícones e screenshots preparados
- [ ] Descrição e keywords em português
- [ ] Política de privacidade
- [ ] Build de produção gerado
- [ ] App submetido para revisão

---

## 🚀 Comandos Úteis

```bash
# Verificar status do build
eas build:list

# Baixar build
eas build:download

# Ver logs do build
eas build:view

# Atualizar versão
# Edite app.json e incremente version/buildNumber/versionCode
```

---

## ⚠️ Dicas Importantes

1. **Teste bem antes de publicar**: Use builds internos para testar
2. **Prepare material de marketing**: Screenshots, vídeos, descrições
3. **Monitore reviews**: Responda feedback dos usuários
4. **Atualize regularmente**: Mantenha o app atualizado
5. **Backup**: Mantenha backups dos builds e configurações

---

## 📞 Suporte

- **Expo**: [docs.expo.dev](https://docs.expo.dev)
- **Apple Developer**: [developer.apple.com](https://developer.apple.com)
- **Google Play Console**: [play.google.com/console](https://play.google.com/console) 