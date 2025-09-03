#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Iniciando processo de build de produção...\n');

// Verificar se o EAS CLI está instalado
try {
  execSync('eas --version', { stdio: 'pipe' });
  console.log('✅ EAS CLI encontrado');
} catch (error) {
  console.log('❌ EAS CLI não encontrado. Instalando...');
  execSync('npm install -g eas-cli', { stdio: 'inherit' });
}

// Verificar se está logado no Expo
try {
  execSync('eas whoami', { stdio: 'pipe' });
  console.log('✅ Logado no Expo');
} catch (error) {
  console.log('❌ Não logado no Expo. Faça login:');
  console.log('   eas login');
  process.exit(1);
}

// Verificar se os arquivos necessários existem
const requiredFiles = [
  'app.json',
  'eas.json',
  'package.json'
];

for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    console.log(`❌ Arquivo ${file} não encontrado`);
    process.exit(1);
  }
}

console.log('✅ Arquivos de configuração encontrados\n');

// Menu de opções
const args = process.argv.slice(2);
const platform = args[0] || 'both';

console.log('📱 Plataformas disponíveis:');
console.log('   ios     - Build para iOS');
console.log('   android - Build para Android');
console.log('   both    - Build para ambas as plataformas\n');

if (platform === 'ios' || platform === 'both') {
  console.log('🍎 Iniciando build para iOS...');
  try {
    execSync('eas build --platform ios --profile production', { stdio: 'inherit' });
    console.log('✅ Build iOS concluído com sucesso!');
  } catch (error) {
    console.log('❌ Erro no build iOS');
    process.exit(1);
  }
}

if (platform === 'android' || platform === 'both') {
  console.log('🤖 Iniciando build para Android...');
  try {
    execSync('eas build --platform android --profile production', { stdio: 'inherit' });
    console.log('✅ Build Android concluído com sucesso!');
  } catch (error) {
    console.log('❌ Erro no build Android');
    process.exit(1);
  }
}

console.log('\n🎉 Processo de build concluído!');
console.log('\n📋 Próximos passos:');
console.log('1. Verifique os builds em: https://expo.dev/accounts/smandev/projects/smanapp2025-1lnj5ygndbos02rzbdtsd/builds');
console.log('2. Baixe os builds quando estiverem prontos');
console.log('3. Submeta para as lojas usando: eas submit --platform [ios|android] --profile production');
console.log('4. Configure as informações nas lojas (screenshots, descrições, etc.)'); 