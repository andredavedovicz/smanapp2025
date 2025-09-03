import { Stack } from "expo-router";

export default function PublicLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#262626",
        },
        headerTintColor: "#FAFF00",
      }}
    >
      <Stack.Screen
        name="Login"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Register"
        options={{
          headerTitle: "Criar Conta",
        }}
      />
    </Stack>
  );
}
