import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../constants/colors';

// Component hiển thị thẻ danh mục sản phẩm
export default function CategoryCard({ category, size = 'medium' }) {
  const navigation = useNavigation();

  const handlePress = () => {
    console.log('Navigating to CategoryDetail with id:', category.id); // Debug
    navigation.navigate('CategoryDetail', { id: category.id }); // Sửa thành CategoryDetail
  };

  const getCardWidth = () => {
    switch (size) {
      case 'small':
        return (width - 48) / 2.5; // 2.5 thẻ mỗi hàng với padding
      case 'medium':
        return (width - 40) / 2; // 2 thẻ mỗi hàng với padding
      case 'large':
        return width - 32; // Toàn chiều rộng với padding
      default:
        return (width - 40) / 2;
    }
  };

  const getCardHeight = () => {
    switch (size) {
      case 'small':
        return 100;
      case 'medium':
        return 120;
      case 'large':
        return 160;
      default:
        return 120;
    }
  };

  const { width } = Dimensions.get('window');

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          width: getCardWidth(),
          height: getCardHeight(),
        },
      ]}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <ImageBackground
        source={{ uri: category.image }}
        style={styles.imageBackground}
        imageStyle={styles.image}
      >
        <View style={styles.overlay}>
          <Text style={styles.name}>{category.name}</Text>
          <Text style={styles.count}>{category.count} sản phẩm</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  imageBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  image: {
    borderRadius: 16,
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 12,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  count: {
    fontSize: 12,
    color: colors.gray[200],
    marginTop: 2,
  },
});