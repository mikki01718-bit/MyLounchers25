import React from 'react';
import { StyleSheet, View, Text, Dimensions, StatusBar } from 'react-native';
// Библиотеки для супер-плавности и жестов
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withRepeat, withTiming, Easing } from 'react-native-reanimated';
// Библиотека для вибрации
import * as Haptics from 'expo-haptics';
// Графический движок Skia для "живого" фона
import { Canvas, Fill, Circle, Blur, Group, LinearGradient, vec } from "@shopify/react-native-skia";

const { width, height } = Dimensions.get('window');

// 1. Компонент "Живого" фона (Fluid Magic Background)
const FluidBackground = ({ touchX, touchY }) => {
  // Автоматическая анимация второго пятна (для объема)
  const animValue = useSharedValue(0);

  React.useEffect(() => {
    animValue.value = withRepeat(
      withTiming(1, { duration: 10000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const animatedCircle2 = useAnimatedStyle(() => ({
    cx: width * 0.8 + Math.sin(animValue.value * Math.PI * 2) * 50,
    cy: height * 0.2 + Math.cos(animValue.value * Math.PI * 2) * 50,
  }));

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <Fill color="#020202" /> {/* Глубокий черный фон AMOLED */}
      
      <Group>
        {/* Пятно 1: Реагирует на палец */}
        <Circle cx={touchX} cy={touchY} r={180}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(200, 200)}
            colors={["#00f2fe", "#4facfe", "rgba(112, 0, 255, 0.5)"]}
          />
          <Blur blur={70} mode="clamp" />
        </Circle>

        {/* Пятно 2: Живет своей жизнью (для глубины) */}
        <Circle cx={width * 0.8} cy={height * 0.3} r={150}>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(150, 150)}
            colors={["#ff0055", "#7000ff", "rgba(0, 242, 254, 0.3)"]}
          />
          <Blur blur={90} mode="clamp" />
        </Circle>
      </Group>
    </Canvas>
  );
};

// 2. Главный компонент Лаунчера
export default function AetherOS() {
  // Координаты для фона
  const touchX = useSharedValue(width / 2);
  const touchY = useSharedValue(height / 2);

  // Состояние иконки
  const scale = useSharedValue(1);
  const iconPressed = useSharedValue(false);

  // Жест для слежения за пальцем по всему экрану (для фона)
  const backgroundGesture = Gesture.Pan()
    .onUpdate((e) => {
      touchX.value = e.absoluteX;
      touchY.value = e.absoluteY;
    });

  // Жест конкретно для иконки
  const iconGesture = Gesture.Tap()
    .onBegin(() => {
      // Идеальный тактильный отклик при касании (Heavy клик)
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      scale.value = withSpring(1.2, { damping: 10, stiffness: 300 }); // "Прыгучая" анимация
      iconPressed.value = true;
    })
    .onFinalize(() => {
      scale.value = withSpring(1);
      iconPressed.value = false;
    });

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: iconPressed.value ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
    borderColor: iconPressed.value ? '#00f2fe' : 'rgba(255,255,255,0.1)',
    shadowOpacity: withSpring(iconPressed.value ? 0.7 : 0.1),
  }));

  // Комбинируем жесты
  const composedGesture = Gesture.Race(iconGesture, backgroundGesture);

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar barStyle="light-content" translucent />
      
      {/* Слой 1: Живой фон (Skia) */}
      <FluidBackground touchX={touchX} touchY={touchY} />

      {/* Слой 2: Интерфейс и Жесты */}
      <GestureDetector gesture={backgroundGesture}>
        <View style={styles.uiOverlay}>
          
          <Animated.Text style={styles.title}>AETHER</Animated.Text>
          
          <View style={styles.grid}>
            {/* Наша идеальная иконка */}
            <GestureDetector gesture={iconGesture}>
              <Animated.View style={[styles.icon, animatedIconStyle]}>
                <View style={styles.iconInner} />
                <Text style={styles.iconTag}>AI</Text>
              </Animated.View>
            </GestureDetector>

            {/* Заглушки для других иконок (чтобы показать сетку) */}
            <View style={[styles.icon, styles.iconPlaceholder]} />
            <View style={[styles.icon, styles.iconPlaceholder]} />
            <View style={[styles.icon, styles.iconPlaceholder]} />
          </View>
          
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  uiOverlay: { 
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center', 
    justifyContent: 'center',
    paddingTop: StatusBar.currentHeight
  },
  title: { 
    color: 'white', 
    fontSize: 20, 
    fontWeight: '100', 
    marginBottom: 80, 
    letterSpacing: 15,
    opacity: 0.6
  },
  grid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'center',
    width: width * 0.9,
  },
  icon: {
    width: 85, 
    height: 85, 
    borderRadius: 28,
    justifyContent: 'center', 
    alignItems: 'center',
    margin: 10,
    // Эффект стекла
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    // Тени для объема
    shadowColor: '#4facfe', 
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 15, 
    elevation: 8,
  },
  iconInner: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#00f2fe', // Акцентный цвет
  },
  iconTag: {
    position: 'absolute',
    bottom: 8,
    color: 'white',
    fontSize: 9,
    fontWeight: 'bold',
    opacity: 0.8
  },
  iconPlaceholder: {
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderWidth: 0,
    elevation: 0,
    shadowOpacity: 0
  }
});

