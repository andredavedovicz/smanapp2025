import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Layout() {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            ...styles.tabBar,
            height: 50 + insets.bottom,
            paddingBottom: insets.bottom + 5,
          },
          tabBarItemStyle: {
            paddingBottom: 0,
            marginBottom: 0,
          },
          tabBarActiveTintColor: '#FFE600',
          tabBarInactiveTintColor: '#666',
        }}
      >
        <Tabs.Screen
          name="HomeScreen"
          options={{
            tabBarLabel: 'Home',
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={24}
                color={focused ? '#FFE600' : '#666'}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="NovoServicoScreen"
          options={{
            headerShown: false,
            tabBarLabel: '',
            tabBarIcon: ({ focused }) => (
              <View style={styles.centerButton}>
                <Ionicons name="apps-sharp" size={24} color="#1C1C1C" />
              </View>
            ),
          }}
        />

        <Tabs.Screen
          name="SettingsScreen"
          options={{
            headerShown: false,
            tabBarLabel: 'Configurações',
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name="settings-outline"
                size={24}
                color={focused ? '#FFE600' : '#666'}
              />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    backgroundColor: '#1C1C1C',
    borderTopWidth: 0,
    elevation: 0,
    height: 40,
    bottom: 16,
    left: 10,
    right: 10,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingBottom: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerButton: {
    width: 65,
    height: 65,
    backgroundColor: '#FFE600',
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: -15,
    left: '50%',
    transform: [{ translateX: -32.5 }],
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
