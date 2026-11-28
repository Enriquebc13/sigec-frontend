
import { PressableScale } from '@/components/animation/PressableScale';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Href, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Image,
  ImageSourcePropType,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { completeOnboarding } from './onboarding-services';
import { ONBOARDING_SLIDES, OnboardingSlide } from './onboarding-slides';

// Fotografías del onboarding
const SLIDE_IMAGES: ImageSourcePropType[] = [
  require('@/assets/intro_carrusel/01_img.png'),
  require('@/assets/intro_carrusel/02_img.jpg'),
  require('@/assets/intro_carrusel/03_img.png'),
  require('@/assets/intro_carrusel/04_img.jpg'),
];

// Iconos y etiquetas de cada diapositiva
const SLIDE_FEATURES = [
  {
    icon: 'business-outline',
    label: 'ESPACIOS COMERCIALES',
    color: '#8B5CF6',
  },
  {
    icon: 'search-outline',
    label: 'EXPLORA PROPIEDADES',
    color: '#7C5CDB',
  },
  {
    icon: 'document-text-outline',
    label: 'ENVÍA SOLICITUDES',
    color: '#6D4BC3',
  },
  {
    icon: 'time-outline',
    label: 'LISTA DE ESPERA',
    color: '#9270DC',
  },
] as const;

const BG = '#10091D';

const FADE_COLORS = [
  'rgba(16,9,29,0.05)',
  'rgba(16,9,29,0.05)',
  'rgba(16,9,29,0.35)',
  'rgba(16,9,29,0.88)',
  '#10091D',
] as const;

const FADE_LOCATIONS = [0, 0.35, 0.57, 0.82, 1] as const;

export default function OnboardingView() {
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const isReplay = replay === '1';

  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const listRef = useRef<FlatList<OnboardingSlide>>(null);
  const finishing = useRef(false);

  const scrollX = useSharedValue(0);
  const glow = useSharedValue(0);

  const [index, setIndex] = useState(0);
  const [footerHeight, setFooterHeight] = useState(190);

  const last = ONBOARDING_SLIDES.length - 1;
  const isFirst = index === 0;
  const isLast = index === last;

  useEffect(() => {
    glow.value = withRepeat(
      withTiming(1, {
        duration: 2600,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [glow]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.1 + glow.value * 0.13,
    transform: [{ scale: 0.9 + glow.value * 0.1 }],
  }));

  const goTo = useCallback(
    (next: number) => {
      if (next < 0 || next > last) return;

      listRef.current?.scrollToIndex({
        index: next,
        animated: true,
      });

      setIndex(next);
    },
    [last],
  );

  const finish = useCallback(async () => {
    if (finishing.current) return;

    finishing.current = true;

    try {
      if (isReplay) {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/' as Href);
        }

        return;
      }

      await completeOnboarding.execute();
      router.replace('/login' as Href);
    } catch (error) {
      finishing.current = false;
      console.error('Error al finalizar el onboarding:', error);
    }
  }, [isReplay]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (index > 0) {
          goTo(index - 1);
          return true;
        }

        return false;
      },
    );

    return () => subscription.remove();
  }, [index, goTo]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollX.set(event.nativeEvent.contentOffset.x);
  };

  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const nextIndex = Math.round(
      event.nativeEvent.contentOffset.x / width,
    );

    setIndex(nextIndex);
  };

  const onFooterLayout = (event: LayoutChangeEvent) => {
    setFooterHeight(event.nativeEvent.layout.height);
  };

  return (
    <View style={styles.container}>
      {/* Fondo animado */}
      <LinearGradient
        colors={['#5E35B1', '#281447', '#12091F', '#000000']}
        locations={[0, 0.35, 0.72, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.topGlow, glowStyle]} />
      <View style={styles.bottomGlow} />

      {/* Carrusel de imágenes */}
      <FlatList
        ref={listRef}
        data={ONBOARDING_SLIDES}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        getItemLayout={(_, itemIndex) => ({
          length: width,
          offset: width * itemIndex,
          index: itemIndex,
        })}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={onMomentumScrollEnd}
        style={StyleSheet.absoluteFill}
        renderItem={({ item, index: slideIndex }) => (
          <Slide
            slide={item}
            image={SLIDE_IMAGES[slideIndex]}
            feature={SLIDE_FEATURES[slideIndex]}
            position={slideIndex}
            width={width}
            height={height}
            footerHeight={footerHeight}
            scrollX={scrollX}
          />
        )}
      />

      {/* Encabezado */}
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top + 10 },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Ionicons name="business" size={18} color="#FFFFFF" />
          </View>

          <Text style={styles.brandText}>SIGEC</Text>
        </View>

        <Pressable
          onPress={finish}
          disabled={isLast}
          hitSlop={12}
          style={[styles.skip, isLast && styles.hidden]}
          accessibilityRole="button"
          accessibilityLabel="Omitir introducción"
        >
          <Text style={styles.skipText}>
            {isReplay ? 'Cerrar' : 'Omitir'}
          </Text>

          <Ionicons
            name="arrow-forward"
            size={15}
            color="#FFFFFF"
          />
        </Pressable>
      </View>

      {/* Controles inferiores */}
      <View
        onLayout={onFooterLayout}
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
      >
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            DESCUBRE SIGEC
          </Text>

          <Text style={styles.progressPercent}>
            {index + 1} / {ONBOARDING_SLIDES.length}
          </Text>
        </View>

        {/* Indicadores */}
        <View style={styles.dots}>
          {ONBOARDING_SLIDES.map((slide, i) => (
            <Dot
              key={slide.id}
              position={i}
              width={width}
              scrollX={scrollX}
            />
          ))}
        </View>

        {/* Botones */}
        <View style={styles.buttons}>
          {!isFirst && (
            <PressableScale
              style={[styles.button, styles.buttonSecondary]}
              onPress={() => goTo(index - 1)}
              accessibilityRole="button"
            >
              <Ionicons
                name="arrow-back"
                size={18}
                color="#FFFFFF"
              />

              <Text style={styles.buttonText}>Atrás</Text>
            </PressableScale>
          )}

          <PressableScale
            style={[styles.button, styles.buttonPrimary]}
            onPress={() => (isLast ? finish() : goTo(index + 1))}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              {isLast
                ? isReplay
                  ? 'Listo'
                  : 'Comenzar'
                : 'Siguiente'}
            </Text>

            <Ionicons
              name={
                isLast
                  ? 'checkmark-circle-outline'
                  : 'arrow-forward'
              }
              size={19}
              color="#FFFFFF"
            />
          </PressableScale>
        </View>
      </View>
    </View>
  );
}

// Diapositiva individual
type SlideProps = {
  slide: OnboardingSlide;
  image?: ImageSourcePropType;
  feature?: (typeof SLIDE_FEATURES)[number];
  position: number;
  width: number;
  height: number;
  footerHeight: number;
  scrollX: SharedValue<number>;
};

function Slide({
  slide,
  image,
  feature,
  position,
  width,
  height,
  footerHeight,
  scrollX,
}: SlideProps) {
  const imageStyle = useAnimatedStyle(() => {
    const range = [
      (position - 1) * width,
      position * width,
      (position + 1) * width,
    ];

    return {
      transform: [
        {
          translateX: interpolate(
            scrollX.get(),
            range,
            [-width * 0.1, 0, width * 0.1],
            Extrapolation.CLAMP,
          ),
        },
        {
          scale: interpolate(
            scrollX.get(),
            range,
            [1.2, 1, 1.2],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const textStyle = useAnimatedStyle(() => {
    const range = [
      (position - 1) * width,
      position * width,
      (position + 1) * width,
    ];

    return {
      opacity: interpolate(
        scrollX.get(),
        range,
        [0, 1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        {
          translateY: interpolate(
            scrollX.get(),
            range,
            [20, 0, 20],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  const badgeStyle = useAnimatedStyle(() => {
    const range = [
      (position - 1) * width,
      position * width,
      (position + 1) * width,
    ];

    return {
      opacity: interpolate(
        scrollX.get(),
        range,
        [0, 1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        {
          translateY: interpolate(
            scrollX.get(),
            range,
            [12, 0, 12],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  return (
    <View style={{ width, height, backgroundColor: BG }}>
      {/* Fotografía a pantalla completa */}
      <Animated.View
        style={[StyleSheet.absoluteFill, imageStyle]}
      >
        {image && (
          <Image
            source={image}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        )}
      </Animated.View>

      {/* Degradado para integrar la fotografía con el contenido */}
      <LinearGradient
        colors={FADE_COLORS}
        locations={FADE_LOCATIONS}
        style={StyleSheet.absoluteFill}
      />

      {/* Etiqueta de funcionalidad */}
      <Animated.View
        style={[
          styles.featureBadge,
          { top: 100 },
          badgeStyle,
        ]}
      >
        <LinearGradient
          colors={[
            feature?.color ?? '#6846A8',
            '#39205F',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.featureIcon}
        >
          <Ionicons
            name={feature?.icon ?? 'business-outline'}
            size={21}
            color="#FFFFFF"
          />
        </LinearGradient>

        <View style={styles.featureInfo}>
          <Text style={styles.featureOverline}>
            FUNCIONALIDAD
          </Text>

          <Text style={styles.featureLabel}>
            {feature?.label ?? 'SIGEC'}
          </Text>
        </View>

        <Ionicons
          name="checkmark-circle"
          size={17}
          color="#B99AFF"
          style={styles.featureCheck}
        />
      </Animated.View>

      {/* Texto en la zona inferior */}
      <Animated.View
        style={[
          styles.textBlock,
          {
            top: height * 0.57,
            bottom: footerHeight + 25,
          },
          textStyle,
        ]}
      >
        <Text style={styles.welcome}>
          Bienvenido a
        </Text>

        <Text style={styles.title}>
          {slide.title}
        </Text>

        <View style={styles.titleLine} />

        <Text style={styles.description}>
          {slide.description}
        </Text>
      </Animated.View>
    </View>
  );
}

// Indicador animado
function Dot({
  position,
  width,
  scrollX,
}: {
  position: number;
  width: number;
  scrollX: SharedValue<number>;
}) {
  const style = useAnimatedStyle(() => {
    const range = [
      (position - 1) * width,
      position * width,
      (position + 1) * width,
    ];

    return {
      width: interpolate(
        scrollX.get(),
        range,
        [7, 25, 7],
        Extrapolation.CLAMP,
      ),
      opacity: interpolate(
        scrollX.get(),
        range,
        [0.3, 1, 0.3],
        Extrapolation.CLAMP,
      ),
    };
  });

  return <Animated.View style={[styles.dot, style]} />;
}

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    overflow: 'hidden',
  },

  topGlow: {
    position: 'absolute',
    width: 330,
    height: 330,
    borderRadius: 165,
    backgroundColor: '#A78BFA',
    top: -220,
    alignSelf: 'center',
  },

  bottomGlow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(94,53,177,0.2)',
    bottom: -220,
    alignSelf: 'center',
  },

  // Encabezado
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 5,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  brandIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(26,11,46,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 2,
  },

  skip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(26,11,46,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },

  skipText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  hidden: {
    opacity: 0,
  },

  // Etiqueta de funcionalidad
  featureBadge: {
    position: 'absolute',
    left: 25,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 9,
    paddingLeft: 9,
    paddingRight: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(26,11,46,0.86)',
    borderWidth: 1,
    borderColor: 'rgba(215,201,255,0.3)',
    zIndex: 3,
  },

  featureIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },

  featureInfo: {
    gap: 3,
  },

  featureOverline: {
    color: '#B99AFF',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.3,
  },

  featureLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  featureCheck: {
    marginLeft: 3,
  },

  // Texto principal
  textBlock: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 28,
    justifyContent: 'flex-end',
    paddingBottom: 12,
  },

  welcome: {
    color: '#D7C9FF',
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 5,
    letterSpacing: 0.3,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 41,
    letterSpacing: -0.5,
  },

  titleLine: {
    width: 43,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#B99AFF',
    marginTop: 13,
    marginBottom: 12,
  },

  description: {
    color: '#E0D9EA',
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '400',
    letterSpacing: 0.15,
  },

  // Pie de pantalla
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 25,
    paddingTop: 13,
    backgroundColor: 'rgba(16,9,29,0.55)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
    zIndex: 5,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 11,
  },

  progressLabel: {
    color: '#B9A9D0',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  progressPercent: {
    color: '#D7C9FF',
    fontSize: 11,
    fontWeight: '700',
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginBottom: 18,
  },

  dot: {
    height: 7,
    borderRadius: 5,
    backgroundColor: '#D7C9FF',
  },

  // Botones
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },

  button: {
    flex: 1,
    minHeight: 53,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1,
  },

  buttonPrimary: {
    backgroundColor: '#6846A8',
    borderColor: 'rgba(215,201,255,0.45)',
  },

  buttonSecondary: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.2)',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
