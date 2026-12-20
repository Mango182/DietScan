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
export default function SwipeCarousel({ renderPage, onChange, ref }: Props) {
  const [width, setWidth] = useState(0);
  // Absolute index of the current page (JS side, decides what each slot renders)
  const [center, setCenter] = useState(0);
  const pageWidth = useSharedValue(0);
  // Same index on the UI side (decides where the track sits)
  const index = useSharedValue(0);
  const offset = useSharedValue(0);
  const animating = useSharedValue(false);

  // Worklets call back into JS through a stable function, which reads the latest prop
  const onChangeRef = useRef(onChange);
  useLayoutEffect(() => {
    onChangeRef.current = onChange;
  });
  const emitChange = (delta: -1 | 1) => {
    setCenter(c => c + delta);
    onChangeRef.current(delta);
  };

  // Once the new neighbours have rendered, allow the next swipe
  useLayoutEffect(() => {
    animating.set(false);
  }, [center, animating]);

  // Settle the carousel to the next or previous page with an animation
  const settle = (delta: -1 | 1) => {
    'worklet';
    animating.set(true);
    offset.set(withTiming(-delta * pageWidth.get(), { duration: DURATION }, finished => {
      if (finished) {
        // Move the track to the new page in the same frame, so nothing waits on React
        index.set(index.get() + delta);
        offset.set(0);
        scheduleOnRN(emitChange, delta);
      } else animating.set(false);
    }));
  };

  useImperativeHandle(ref, () => ({
    next: () => !animating.get() && settle(1),
    prev: () => !animating.get() && settle(-1),
  }));

  // Pan gesture for the carousel
  const pan = usePanGesture({
    // Only take over clearly horizontal drags, so taps and vertical scrolling still work
    activeOffsetX: [-10, 10],
    failOffsetY: [-10, 10],
    onUpdate: e => {
      'worklet';
      if (animating.get()) return;
      offset.set(e.translationX);
    },
    onDeactivate: e => {
      'worklet';
      if (animating.get()) return;
      const threshold = pageWidth.get() * DISTANCE_THRESHOLD;
      if (!e.canceled && (e.translationX < -threshold || e.velocityX < -VELOCITY_THRESHOLD)) settle(1);
      else if (!e.canceled && (e.translationX > threshold || e.velocityX > VELOCITY_THRESHOLD)) settle(-1);
      else offset.set(withSpring(0));
    },
  });

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() - index.get() * pageWidth.get() }],
  }));

  // Slots are recycled by index mod 3, so pages that stay on screen keep their position and aren't remounted
  const slots = ([-1, 0, 1] as const)
    .map(page => ({ page, abs: center + page, slot: (((center + page) % 3) + 3) % 3 }))
    .sort((a, b) => a.slot - b.slot);

  const onLayout = (e: LayoutChangeEvent) => {
    pageWidth.set(e.nativeEvent.layout.width);
    setWidth(e.nativeEvent.layout.width);
  };

  return (
    <GestureDetector gesture={pan}>
      <View style={styles.viewport} onLayout={onLayout}>
        {width > 0 && (
          <Animated.View style={[styles.track, { width: width * 3 }, trackStyle]}>
            {slots.map(({ page, abs, slot }) => (
              // Each slot sits at row position `slot`; shift it to its absolute page position
              <View key={slot} style={{ width, transform: [{ translateX: (abs - slot) * width }] }}>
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
