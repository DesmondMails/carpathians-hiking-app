import { Stack } from 'expo-router'

// Keeps the profile under nested screens opened by URL, so "back" leads to it
export const unstable_settings = {
  initialRouteName: 'index',
}

export default function ProfileLayout() {
  return <Stack screenOptions={{ headerShown: false }} />
}
