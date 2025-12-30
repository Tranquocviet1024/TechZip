# 🛒 FluxStore - Ứng dụng E-Commerce React Native

<p align="center">
  <img src="assets/icon.png" alt="FluxStore Logo" width="120" height="120">
</p>

<p align="center">
  <strong>Ứng dụng mua sắm điện tử đa nền tảng được xây dựng với React Native & Expo</strong>
</p>

<p align="center">
  <a href="#tính-năng">Tính năng</a> •
  <a href="#công-nghệ-sử-dụng">Công nghệ</a> •
  <a href="#cài-đặt">Cài đặt</a> •
  <a href="#cấu-trúc-dự-án">Cấu trúc</a> •
  <a href="#screenshots">Screenshots</a>
</p>

---

## ✨ Tính năng

### 🏠 Trang chủ
- Banner carousel tự động chuyển đổi
- Danh mục sản phẩm
- Sản phẩm nổi bật, mới nhất và phổ biến
- Thanh tìm kiếm thông minh

### 🛍️ Mua sắm
- Xem chi tiết sản phẩm với hình ảnh gallery
- Lựa chọn màu sắc và kích thước
- Thêm vào giỏ hàng
- Quản lý số lượng sản phẩm
- Kiểm tra tồn kho realtime

### ❤️ Yêu thích
- Thêm/xóa sản phẩm yêu thích
- Danh sách sản phẩm yêu thích
- Đồng bộ với tài khoản người dùng

### 🛒 Giỏ hàng & Thanh toán
- Quản lý giỏ hàng
- Cập nhật số lượng
- Tính tổng tiền tự động
- Quy trình thanh toán đầy đủ

### 👤 Tài khoản
- Đăng ký / Đăng nhập
- Đăng nhập bằng Google
- Chỉnh sửa thông tin cá nhân
- Upload ảnh đại diện
- Lịch sử đơn hàng

### 🔍 Tìm kiếm
- Tìm kiếm sản phẩm theo tên
- Lọc theo danh mục
- Hiển thị kết quả realtime

---

## 🛠️ Công nghệ sử dụng

### Frontend
| Công nghệ | Phiên bản | Mô tả |
|-----------|-----------|-------|
| React Native | 0.76.9 | Framework mobile cross-platform |
| Expo | ~52.0.46 | Toolchain & platform |
| React Navigation | 7.x | Điều hướng màn hình |
| Zustand | 5.0.3 | State management |
| Lucide React Native | 0.488.0 | Icon library |

### Backend & Database
| Công nghệ | Mô tả |
|-----------|-------|
| Firebase Authentication | Xác thực người dùng |
| Cloud Firestore | NoSQL Database |
| Firebase Storage | Lưu trữ hình ảnh |
| Firebase Analytics | Phân tích dữ liệu |

### Thư viện khác
- `@react-native-async-storage/async-storage` - Lưu trữ local
- `@react-native-google-signin/google-signin` - Đăng nhập Google
- `react-native-image-picker` - Chọn ảnh từ thiết bị
- `lodash` - Utility functions
- `date-fns` & `moment` - Xử lý ngày tháng

---

## 📦 Cài đặt

### Yêu cầu
- Node.js >= 18
- npm hoặc yarn
- Expo CLI
- Android Studio (cho Android) hoặc Xcode (cho iOS)

### Các bước cài đặt

1. **Clone repository**
```bash
git clone https://github.com/Tranquocviet1024/TechZip.git
cd TechZip
```

2. **Cài đặt dependencies**
```bash
npm install
# hoặc
yarn install
```

3. **Cấu hình Firebase** (Tùy chọn)
   
   Tạo project Firebase và cập nhật config trong `config/firebaseConfig.js`:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID",
};
```

4. **Chạy ứng dụng**
```bash
# Chạy trên Expo Go
npm start

# Chạy trên Android
npm run android

# Chạy trên iOS
npm run ios

# Chạy trên Web
npm run web
```

---

## 📁 Cấu trúc dự án

```
TechZip/
├── 📱 App.js                    # Entry point & Navigation setup
├── 📄 app.json                  # Expo configuration
├── 📄 package.json              # Dependencies
│
├── 📂 assets/                   # Hình ảnh & icon
│
├── 📂 components/               # Reusable components
│   ├── Button.js               # Custom button
│   ├── CartItem.js             # Item trong giỏ hàng
│   ├── CategoryCard.js         # Card danh mục
│   ├── FavoriteItem.js         # Item yêu thích
│   ├── FormInput.js            # Input form
│   ├── Header.js               # Header navigation
│   ├── ProductCard.js          # Card sản phẩm
│   └── SearchBar.js            # Thanh tìm kiếm
│
├── 📂 screens/                  # Màn hình chính
│   ├── HomeScreen.js           # Trang chủ
│   ├── SearchScreen.js         # Tìm kiếm
│   ├── CartScreen.js           # Giỏ hàng
│   ├── ProfileScreen.js        # Tài khoản
│   ├── LoginScreen.js          # Đăng nhập
│   ├── RegisterScreen.js       # Đăng ký
│   ├── ProductDetailScreen.js  # Chi tiết sản phẩm
│   ├── CategoriesScreen.js     # Danh mục
│   ├── CategoryDetailScreen.js # Chi tiết danh mục
│   ├── CheckoutScreen.js       # Thanh toán
│   ├── WishlistScreen.js       # Yêu thích
│   ├── OrderHistoryScreen.js   # Lịch sử đơn hàng
│   ├── EditProfileScreen.js    # Chỉnh sửa profile
│   └── NotFoundScreen.js       # 404
│
├── 📂 store/                    # State management (Zustand)
│   ├── cartStore.js            # Quản lý giỏ hàng
│   ├── favoriteStore.js        # Quản lý yêu thích
│   └── userStore.js            # Quản lý người dùng
│
├── 📂 config/                   # Cấu hình
│   └── firebaseConfig.js       # Firebase setup
│
├── 📂 constants/                # Constants
│   ├── colors.js               # Màu sắc
│   ├── spacing.js              # Spacing values
│   └── typography.js           # Typography
│
├── 📂 types/                    # TypeScript types
│   ├── index.ts
│   └── product.ts
│
└── 📂 android/                  # Native Android code
```

---

## 🎨 Design System

### Colors
```javascript
// constants/colors.js
const colors = {
  primary: '#FF6B6B',      // Màu chính
  secondary: '#4ECDC4',    // Màu phụ
  background: '#F7F7F7',   // Nền
  text: '#2D3436',         // Văn bản
  gray: '#636E72',         // Xám
  white: '#FFFFFF',        // Trắng
  error: '#E74C3C',        // Lỗi
  success: '#27AE60',      // Thành công
};
```

---

## 📱 Screenshots

| Trang chủ | Chi tiết sản phẩm | Giỏ hàng |
|-----------|-------------------|----------|
| ![Home](https://via.placeholder.com/200x400) | ![Product](https://via.placeholder.com/200x400) | ![Cart](https://via.placeholder.com/200x400) |

| Đăng nhập | Profile | Tìm kiếm |
|-----------|---------|----------|
| ![Login](https://via.placeholder.com/200x400) | ![Profile](https://via.placeholder.com/200x400) | ![Search](https://via.placeholder.com/200x400) |

---

## 🗃️ Database Schema (Firestore)

### Collections

#### `users`
```javascript
{
  id: string,
  email: string,
  displayName: string,
  avatar: string,
  phone: string,
  address: {
    street: string,
    city: string,
    state: string,
    zipCode: string,
    country: string
  }
}
```

#### `products`
```javascript
{
  id: string,
  name: string,
  price: number,
  description: string,
  images: string[],
  category: string,
  colors: string[],
  sizes: string[],
  stock: number,
  isFeatured: boolean,
  rating: number
}
```

#### `categories`
```javascript
{
  id: string,
  name: string,
  image: string,
  description: string
}
```

#### `carts`
```javascript
{
  userId: string,
  items: [{
    product: {
      id: string,
      name: string,
      price: number,
      image: string
    },
    quantity: number,
    color: string,
    size: string
  }],
  updatedAt: timestamp
}
```

#### `orders`
```javascript
{
  userId: string,
  items: array,
  total: number,
  status: string,
  shippingAddress: object,
  createdAt: timestamp
}
```

---

## 🚀 Scripts

```bash
# Khởi động development server
npm start

# Build cho Android
npm run android

# Build cho iOS  
npm run ios

# Chạy trên web
npm run web

# Seed dữ liệu categories
node seedCategories.js

# Seed dữ liệu products
node seedProducts.js

# Cập nhật stock sản phẩm
node updateProductsWithStock.js
```

---

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Vui lòng:

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

---

## 📄 License

Dự án này được phân phối dưới giấy phép MIT. Xem file `LICENSE` để biết thêm chi tiết.

---

## 👨‍💻 Tác giả

**Trần Quốc Việt**
- GitHub: [@Tranquocviet1024](https://github.com/Tranquocviet1024)

---

## 🙏 Cảm ơn

- [Expo](https://expo.dev/) - Framework tuyệt vời cho React Native
- [Firebase](https://firebase.google.com/) - Backend services
- [React Navigation](https://reactnavigation.org/) - Navigation library
- [Zustand](https://github.com/pmndrs/zustand) - State management

---

<p align="center">
  Made with ❤️ by Trần Quốc Việt
</p>
