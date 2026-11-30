import React, { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const VELOCITY_THRESHOLD = 300;
const DISTANCE_THRESHOLD = 0.25;
const DURATION = 220;

export type SwipeCarouselHandle = {
  next: () => void;
  prev: () => void;
};

type Props = {
  renderPage: (offset: -1 | 0 | 1) => React.ReactNode;
  onChange: (delta: -1 | 1) => void;
  pageKey: string;
  ref?: React.Ref<SwipeCarouselHandle>;
};

/**
 * A three-page carousel (previous / current / next) that follows the finger
 * and snaps to the neighbouring page. Built on Gesture Handler + Reanimated,
 * so the drag and the snap animation run on the UI thread.
 */
export default function SwipeCarousel({ renderPage, onChange, pageKey, ref }: Props) {
  const [width, setWidth] = useState(0);
  const pageWidth = useSharedValue(0);
  const offset = useSharedValue(0);
  const animating = useSharedValue(false);

  // Worklets call back into JS through a stable function, which reads the latest prop
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const emitChange = (delta: -1 | 1) => onChangeRef.current(delta);

  // After the parent re-renders with the new current page, jump back to center
  useLayoutEffect(() => {
    offset.value = 0;
    animating.value = false;
  }, [pageKey, width]);

  // Settle the carousel to the next or previous page with an animation
  const settle = (delta: -1 | 1) => {
    'worklet';
    animating.value = true;
    offset.value = withTiming(-delta * pageWidth.value, { duration: DURATION }, finished => {
      if (finished) scheduleOnRN(emitChange, delta);
      else animating.value = false;
    });
  };

  useImperativeHandle(ref, () => ({
    next: () => !animating.value && settle(1),
    prev: () => !animating.value && settle(-1),
  }));

  // Pan gesture for the carousel
  const pan = usePanGesture({
    // Only take over clearly horizontal drags, so taps and vertical scrolling still work
    activeOffsetX: [-10, 10],
    failOffsetY: [-10, 10],
    onUpdate: e => {
      'worklet';
      if (animating.value) return;
      offset.value = e.translationX;
    },
    onDeactivate: e => {
      'worklet';
      if (animating.value) return;
      const threshold = pageWidth.value * DISTANCE_THRESHOLD;
      if (!e.canceled && (e.translationX < -threshold || e.velocityX < -VELOCITY_THRESHOLD)) settle(1);
      else if (!e.canceled && (e.translationX > threshold || e.velocityX > VELOCITY_THRESHOLD)) settle(-1);
      else offset.value = withSpring(0);
    },
  });

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value - pageWidth.value }],
  }));

  const onLayout = (e: LayoutChangeEvent) => {
    pageWidth.value = e.nativeEvent.layout.width;
    setWidth(e.nativeEvent.layout.width);
  };

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.viewport} onLayout={onLayout}>
        {width > 0 && (
          <Animated.View style={[styles.track, { width: width * 3 }, trackStyle]}>
            {([-1, 0, 1] as const).map(page => (
              <View key={page} style={{ width }}>
                {renderPage(page)}
              </View>
            ))}
          </Animated.View>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  viewport: {
    flex: 1,
    overflow: 'hidden',
  },
  track: {
    flexDirection: 'row',
    // Fill the viewport's height when it has one (e.g. full-screen pages with a ScrollView),
    // but still size to content when it doesn't (e.g. the week strip)
    flexGrow: 1,
  },
});
