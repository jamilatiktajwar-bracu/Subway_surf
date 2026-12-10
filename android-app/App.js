import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Asset } from 'expo-asset';
import { WebView } from 'react-native-webview';

export default function App() {
  const webRef = useRef(null);
  const [gameUri, setGameUri] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Asset.loadAsync(require('./assets/game.html'))
      .then(([asset]) => {
        if (active) {
          if (!asset.localUri) throw new Error('Game asset could not be loaded.');
          setGameUri(asset.localUri);
        }
      })
      .catch((e) => active && setError(e.message || 'Unable to load the game.'));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      webRef.current?.goBack();
      return true;
    });
    return () => sub.remove();
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {gameUri ? (
        <WebView
          ref={webRef}
          source={{ uri: gameUri }}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          allowFileAccess
          allowFileAccessFromFileURLs
          allowUniversalAccessFromFileURLs
          mixedContentMode="always"
          setSupportMultipleWindows={false}
          javaScriptCanOpenWindowsAutomatically={false}
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          cacheEnabled
          overScrollMode="never"
          bounces={false}
          scrollEnabled={false}
          style={styles.web}
          onError={(e) => setError(e.nativeEvent.description || 'Game WebView error')}
        />
      ) : (
        <View style={styles.loading}>
          {error ? (
            <>
              <Text style={styles.title}>METRO DASH 3D</Text>
              <Text style={styles.error}>{error}</Text>
            </>
          ) : (
            <>
              <ActivityIndicator size="large" color="#63ead9" />
              <Text style={styles.title}>LOADING METRO DASH…</Text>
              <Text style={styles.subtitle}>Preparing your game</Text>
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#071326' },
  web: { flex: 1, backgroundColor: '#071326' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, backgroundColor: '#071326' },
  title: { marginTop: 18, color: '#e8fbff', fontSize: 18, fontWeight: '900', letterSpacing: 2 },
  subtitle: { marginTop: 8, color: '#8eb4c8', fontSize: 13 },
  error: { marginTop: 14, color: '#ff9ca9', textAlign: 'center' },
});
