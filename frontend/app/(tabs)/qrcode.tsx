import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, Camera } from 'expo-camera';
import QRCode from 'react-native-qrcode-svg';

export default function QRCodeScreen() {
  const { userData } = useAuth();
  const [mode, setMode] = useState<'generate' | 'scan'>('generate');
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (mode === 'scan') {
      requestCameraPermission();
    }
  }, [mode]);

  const requestCameraPermission = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    try {
      const qrData = JSON.parse(data);
      Alert.alert(
        'QR Code Escaneado',
        `Conta: ${qrData.numeroConta}\nNome: ${qrData.nome}\nValor: ${qrData.valor || 'N/A'} ZNT`,
        [
          { text: 'Cancelar', style: 'cancel', onPress: () => setScanned(false) },
          { text: 'Pagar', onPress: () => {
            // Navigate to payment with pre-filled data
            setMode('generate');
            setScanned(false);
          }}
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'QR Code inválido');
      setScanned(false);
    }
  };

  if (!userData) return null;

  const qrData = JSON.stringify({
    numeroConta: userData.numeroConta,
    nome: userData.nome,
    userId: userData.userId,
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>QR Code Zunta</Text>
        </View>

        {/* Mode Toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeButton, mode === 'generate' && styles.modeButtonActive]}
            onPress={() => setMode('generate')}
          >
            <Ionicons
              name="qr-code"
              size={20}
              color={mode === 'generate' ? '#fff' : '#6b7280'}
            />
            <Text style={[styles.modeButtonText, mode === 'generate' && styles.modeButtonTextActive]}>
              Gerar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeButton, mode === 'scan' && styles.modeButtonActive]}
            onPress={() => setMode('scan')}
          >
            <Ionicons
              name="scan"
              size={20}
              color={mode === 'scan' ? '#fff' : '#6b7280'}
            />
            <Text style={[styles.modeButtonText, mode === 'scan' && styles.modeButtonTextActive]}>
              Escanear
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {mode === 'generate' ? (
          <View style={styles.generateContainer}>
            <View style={styles.qrCard}>
              <Text style={styles.qrTitle}>Meu QR Code</Text>
              <Text style={styles.qrSubtitle}>Mostre este QR Code para receber pagamentos</Text>

              <View style={styles.qrCodeContainer}>
                <QRCode
                  value={qrData}
                  size={200}
                  backgroundColor="white"
                  color="#6366f1"
                />
              </View>

              <View style={styles.userInfo}>
                <Text style={styles.userName}>{userData.nome}</Text>
                <Text style={styles.userAccount}>Conta: {userData.numeroConta}</Text>
              </View>

              <Text style={styles.instruction}>
                Aproxime o QR Code para o scanner do pagador
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.scanContainer}>
            {hasPermission === null ? (
              <View style={styles.permissionContainer}>
                <Ionicons name="camera-outline" size={64} color="#9ca3af" />
                <Text style={styles.permissionText}>Solicitando permissão da câmera...</Text>
              </View>
            ) : hasPermission === false ? (
              <View style={styles.permissionContainer}>
                <Ionicons name="close-circle-outline" size={64} color="#ef4444" />
                <Text style={styles.permissionText}>Sem acesso à câmera</Text>
                <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission}>
                  <Text style={styles.permissionButtonText}>Permitir Acesso</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.cameraContainer}>
                <CameraView
                  style={styles.camera}
                  onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                  barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                  }}
                />
                <View style={styles.scanOverlay}>
                  <View style={styles.scanFrame} />
                  <Text style={styles.scanText}>Posicione o QR Code dentro do quadro</Text>
                  {scanned && (
                    <TouchableOpacity
                      style={styles.scanAgainButton}
                      onPress={() => setScanned(false)}
                    >
                      <Text style={styles.scanAgainText}>Escanear Novamente</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modeToggle: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    gap: 8,
  },
  modeButtonActive: {
    backgroundColor: '#6366f1',
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  modeButtonTextActive: {
    color: '#fff',
  },
  generateContainer: {
    flex: 1,
    paddingHorizontal: 24,
  },
  qrCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  qrTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  qrSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 32,
  },
  qrCodeContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 32,
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  userAccount: {
    fontSize: 14,
    color: '#6b7280',
  },
  instruction: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  scanContainer: {
    flex: 1,
    margin: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  permissionText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
    textAlign: 'center',
  },
  permissionButton: {
    marginTop: 24,
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  permissionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  scanOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  scanText: {
    marginTop: 24,
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  scanAgainButton: {
    marginTop: 16,
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  scanAgainText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
