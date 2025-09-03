import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

const AdminBadge = ({ isAdmin }) => {
  if (!isAdmin) return null;

  return (
    <View style={styles.badge}>
      <Ionicons name="shield-checkmark" size={16} color="#fff" />
      <Text style={styles.badgeText}>ADMIN</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
});

export default AdminBadge; 