import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { colors } from './constants/colors';

const IFRAME_ID = 'rork-web-preview';

const webTargetOrigins = [
  'http://localhost:3000',
  'https://rorkai.com',
  'https://rork.app',
];

function sendErrorToIframeParent(error, errorInfo) {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    console.debug('Gửi lỗi đến parent:', {
      error,
      errorInfo,
      referrer: document.referrer,
    });

    const errorMessage = {
      type: 'ERROR',
      error: {
        message: error?.message || error?.toString() || 'Lỗi không xác định',
        stack: error?.stack,
        componentStack: errorInfo?.componentStack,
        timestamp: new Date().toISOString(),
      },
      iframeId: IFRAME_ID,
    };

    try {
      window.parent.postMessage(
        errorMessage,
        webTargetOrigins.includes(document.referrer)
          ? document.referrer
          : '*'
      );
    } catch (postMessageError) {
      console.error('Không thể gửi lỗi đến parent:', postMessageError);
    }
  }
}

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener(
    'error',
    (event) => {
      event.preventDefault();
      const errorDetails = event.error ?? {
        message: event.message ?? 'Lỗi không xác định',
        filename: event.filename ?? 'Tệp không xác định',
        lineno: event.lineno ?? 'Dòng không xác định',
        colno: event.colno ?? 'Cột không xác định',
      };
      sendErrorToIframeParent(errorDetails);
    },
    true
  );

  window.addEventListener(
    'unhandledrejection',
    (event) => {
      event.preventDefault();
      sendErrorToIframeParent(event.reason);
    },
    true
  );

  const originalConsoleError = console.error;
  console.error = (...args) => {
    sendErrorToIframeParent(args.join(' '));
    originalConsoleError.apply(console, args);
  };
}

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    sendErrorToIframeParent(error, errorInfo);
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <View style={styles.content}>
            <Text style={styles.title}>Đã xảy ra lỗi</Text>
            <Text style={styles.subtitle}>{this.state.error?.message}</Text>
            {Platform.OS !== 'web' && (
              <Text style={styles.description}>
                Vui lòng kiểm tra nhật ký thiết bị để biết thêm chi tiết.
              </Text>
            )}
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 36,
    textAlign: 'center',
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.gray[500],
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: colors.gray[500],
    textAlign: 'center',
    marginTop: 8,
  },
});

export default ErrorBoundary;