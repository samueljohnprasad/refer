import React, { createContext, useContext } from "react";
import Animated from "react-native-reanimated";
import { Ellipse, G, Path } from "react-native-svg";
import { SHADOW } from "../art";

/** the colour of the floor shadows under Happi and her pet: a Den sets it to suit its floor, everywhere else it stays the stage's mint */
export const ShadowTint = createContext(SHADOW);

/** a frozen Happi (the Wardrobe's tiles): every slot holds its frame as plain props, so no part binds an animated handle */
export const StillFrame = createContext(false);

/** the live animated node, or, inside a StillFrame, the plain node with its frame spread on; a hidden layer is dropped */
function stillOr<P extends object>(Plain: React.ComponentType<P>): React.ComponentType<P & { animatedProps?: AnimatedProps }> {
  const Live = Animated.createAnimatedComponent(Plain as React.ComponentType<object>) as React.ComponentType<object>;
  return function Part({ animatedProps, ...rest }) {
    if (!useContext(StillFrame)) return <Live animatedProps={animatedProps} {...rest} />;
    return animatedProps?.opacity === 0 ? null : <Plain {...(rest as unknown as P)} {...animatedProps} />;
  };
}

export const AnimatedGroup = stillOr(G);
export const AnimatedPath = stillOr(Path);
export const AnimatedEllipse = stillOr(Ellipse);
export type AnimatedProps = Record<string, unknown>;
export const IDENTITY: AnimatedProps = {};
/** the clip every pupil sits in: the two eye whites, declared once in HappiRig's Defs */
export const EYE_CLIP = "happi-eye-clip";
/** depth mode: face parts are clipped to the head's live outline, belly and arm outlines to the torso's */
export const HEAD_CLIP = "happi-head-clip";
export const TORSO_CLIP = "happi-torso-clip";
/** depth mode: shoes split at her centre line, so each half rides its own leg */
export const HALF_CLIP = { left: "happi-half-left", right: "happi-half-right" } as const;
/** depth mode: glasses cut at the lens edges (see depth/glasses.ts): each lens rides its own eye, the middle stretches between */
export const LENS_CLIP = { left: "happi-lens-left", centre: "happi-lens-centre", right: "happi-lens-right" } as const;
