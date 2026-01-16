import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import LoginScreen from '../screens/auth/LoginScreen';
import HomeScreen from '../screens/home/HomeScreen';
import ExamsListScreen from '../screens/exams/ExamsListScreen';
import ExamInProgressScreen from '../screens/exams/ExamInProgressScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tab Navigator for Main App
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: { backgroundColor: '#0a0a0a', borderTopColor: '#1a1a1a' },
        tabBarActiveTintColor: '#b8860b',
        tabBarInactiveTintColor: '#666',
        headerStyle: { backgroundColor: '#0a0a0a' },
        headerTintColor: '#ffffff',
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="ExamsList" component={ExamsListScreen} options={{ title: 'Exams' }} />
      {/* Add more tabs: Missions, Venues, Profile */}
    </Tab.Navigator>
  );
}

// Root Navigator
export default function RootNavigator() {
  // In production, check if user is logged in
  const isLoggedIn = false; // Replace with actual auth check

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0a0a0a' },
        headerTintColor: '#ffffff',
      }}
    >
      {!isLoggedIn ? (
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ExamInProgress"
            component={ExamInProgressScreen}
            options={{
              title: 'Exam in Progress',
              headerLeft: () => null, // Prevent back navigation during exam
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
