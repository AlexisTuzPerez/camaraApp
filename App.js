import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';



export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [hasGalleryPermission, setHasGalleryPermission] = useState(null);
  const [hasMediaLibraryPermission, setHasMediaLibraryPermission] = useState(null);
  const [facing, setFacing] = useState('back');
  const [captureImage, setCaptureImage] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const cameraRef = useRef(null);


  useEffect(() => {
    requestGalleryPermission();
    requestMediaLibraryPermission();
  }, []);

  const requestGalleryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    setHasGalleryPermission(status === 'granted');

    if (status !== 'granted') {
      Alert.alert('Acceso denegado', 'Se necesita acceso a la galería');
    }
  }


  const requestMediaLibraryPermission = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    setHasMediaLibraryPermission(status === 'granted');
  }


  const takePhoto = async () => {
    if (cameraRef.current) {
      try {
         const photo = await cameraRef.current.takePictureAsync({quality:0.8});
          setCaptureImage(photo.uri);
          setShowCamera(false);

      } catch (error) {

        Alert.alert('Error', 'No se pudo tomar la foto');
      }
    }
  }

  const pickImageFromGallery = async () => {
    if(!hasGalleryPermission){
      Alert.alert('Acceso denegado', 'Se necesita accesso a la galería');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        setCaptureImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  }


  const toggleCameraFacing = () => {
    setFacing((currentFacing) => (currentFacing === 'back' ? 'front' : 'back'));
  }


  const saveImage = async () => {
    if (!captureImage) {
      Alert.alert('Error', 'No hay imagen para guardar');
      return;
    }

    try {
      const fileName = `photo_${Date.now()}.jpg`;
      const saveDir = `${FileSystem.documentDirectory}CamaraApp/`;
      
      try {
        await FileSystem.makeDirectoryAsync(saveDir, { intermediates: true });
      } catch (error) {
        // El directorio ya existe, continuar
      }

      const newPath = saveDir + fileName;
      
      await FileSystem.copyAsync({
        from: captureImage,
        to: newPath,
      });

      Alert.alert('Éxito', `Imagen guardada en: ${newPath}`);
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la imagen: ' + error.message);
    }
  }


  const saveToGallery = async () => {
    if (!captureImage) {
      Alert.alert('Error', 'No hay imagen para guardar');
      return;
    }

    if (!hasMediaLibraryPermission) {
      Alert.alert('Acceso denegado', 'Se necesita acceso a la galería');
      return;
    }

    try {
      await MediaLibrary.saveToLibraryAsync(captureImage);
      Alert.alert('Éxito', 'Imagen guardada en la galería');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar en la galería: ' + error.message);
    }
  }


  if(!permission){
    return (
      <View style={styles.container}>
        <Text>Solicitando permiso de cámara...</Text>
      </View>
    )
  }


  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center' }}>
          Se necesita permiso para usar la cámara.
        </Text>
        <TouchableOpacity
          style={[styles.button, styles.clearButton]}
          onPress={requestPermission}
        >
          <Text>Solicitar permiso</Text>
        </TouchableOpacity>

        </View>
    );
  }

  if (showCamera) {
    return (
      <View style={styles.fullscreen}>



        <CameraView
          style={styles.camera}
          facing={facing}
          ref={cameraRef}
          >
            <TouchableOpacity style={[styles.cameraButton, { left: 20 }]} onPress={toggleCameraFacing}>
              <Text style={styles.cameraButtonText}>Voltear</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.cameraButton, { right: 20 }]} onPress={() => setShowCamera(false)}>
              <Text style={styles.cameraButtonText}>Cerrar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.captureButton} onPress={takePhoto}>
              <View style={styles.captureButtonInner}/>
            </TouchableOpacity>

        </CameraView>

      </View>
    
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Camara y galería</Text>
      {captureImage && (
        <Image source={{ uri: captureImage }} style={styles.preview} />
      )}

      <TouchableOpacity style={styles.button} onPress={() => setShowCamera(true)}>
        <Text style={styles.buttonText}>Abrir cámara </Text>
      </TouchableOpacity>

       <TouchableOpacity style={styles.button} onPress={pickImageFromGallery}>
        <Text style={styles.buttonText}>Abrir galería </Text>
      </TouchableOpacity>

      {captureImage && (
        <TouchableOpacity
          style={[styles.button]}
          onPress={() => setCaptureImage(null)}
        >
          <Text style={styles.buttonText}>Limpiar imagen</Text>
        </TouchableOpacity>
      )}

     
      {captureImage && (
        <TouchableOpacity
          style={[styles.button, styles.galleryButton]}
          onPress={saveToGallery}
        >
          <Text style={styles.buttonText}>Guardar en galería</Text>
        </TouchableOpacity>
      )}
    </View>
  );









}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  fullscreen: {
    flex: 1,
  },
  camera: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  preview: {
    width: 200,
    height: 200,
    marginBottom: 20,
    borderRadius: 10,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginVertical: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#f0f0f0',
  },
  saveButton: {
    backgroundColor: '#34C759',
  },
  galleryButton: {
    backgroundColor: '#FF9500',
  },
  cameraButton: {
    position: 'absolute',
    top: 50,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
  },
  cameraButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  captureButtonInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
  },
});