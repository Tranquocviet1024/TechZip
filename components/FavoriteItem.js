import React from 'react';
  import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
  import { useNavigation } from '@react-navigation/native';
  import { Trash2 } from 'lucide-react-native';
  import { colors } from '../constants/colors';

  export default function FavoriteItem({ item, onRemove }) {
    const navigation = useNavigation();

    return (
      <View style={styles.itemContainer}>
        <TouchableOpacity
          style={styles.itemContent}
          onPress={() => navigation.navigate('ProductDetail', { id: item.productId })}
        >
          <Image
            source={{ uri: item.productImage }}
            style={styles.itemImage}
            resizeMode="cover"
          />
          <View style={styles.itemInfo}>
            <Text style={styles.itemName} numberOfLines={2}>
              {item.productName}
            </Text>
            <Text style={styles.itemPrice}>${item.productPrice.toFixed(2)}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => onRemove(item)}
        >
          <Trash2 size={20} color={colors.gray[500]} />
        </TouchableOpacity>
      </View>
    );
  }

  const styles = StyleSheet.create({
    itemContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      borderRadius: 12,
      marginBottom: 12,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    itemContent: {
      flex: 1,
      flexDirection: 'row',
      padding: 12,
    },
    itemImage: {
      width: 80,
      height: 80,
      borderRadius: 8,
    },
    itemInfo: {
      flex: 1,
      marginLeft: 12,
      justifyContent: 'center',
    },
    itemName: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.text,
      marginBottom: 4,
    },
    itemPrice: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.primary,
    },
    removeButton: {
      padding: 12,
    },
  });