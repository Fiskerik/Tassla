import { memo, useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { weekLandscape, landscapeInk } from '../../theme/week-landscape';

// Original illustration for the weekly recap. Keep the left half clear for live text.
export const WeekLandscape = memo(function WeekLandscape({ evening }: { evening: boolean }) {
  const palette = evening ? weekLandscape.evening : weekLandscape.day;
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const sky = 'sky' + id;
  const haze = 'haze' + id;
  return <Svg width="100%" height="100%" viewBox="0 0 360 112" preserveAspectRatio="xMaxYMax meet"
    accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden={true}>
    <Defs>
      <LinearGradient id={sky} x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0" stopColor={palette.sky} /><Stop offset="0.16" stopColor={palette.zenith} /><Stop offset="0.57" stopColor={palette.middle} />
        <Stop offset="1" stopColor={palette.horizon} />
      </LinearGradient>
      <LinearGradient id={haze} x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset="0" stopColor={palette.sky} /><Stop offset="0.425" stopColor={palette.sky} />
        <Stop offset="0.65" stopColor={palette.sky} stopOpacity={0} />
      </LinearGradient>
    </Defs>
    <Rect width="360" height="112" fill={`url(#${sky})`} />
    <Circle cx="229" cy="42" r="31" fill={palette.glow} opacity={evening ? 0.17 : 0.45} />
    <Circle cx="229" cy="42" r="23" fill={landscapeInk.sun} />
    <Path fill={palette.cloud} d="M126 31q9-6 28-5 8-7 19-4 5-10 21-7 8 1 11 8 14-1 24 6zM310 17q8-4 15-3 8-9 19-6 7 0 10 5l6-1v6z" />
    {evening ? <Path fill={landscapeInk.star} d="M288 4l1.2 4 4 1-4 1-1 4-1.2-4-4-1 4-1zM210 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM315 25l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" /> : null}
    <Path fill="none" stroke={palette.birds} strokeWidth="1.25" strokeLinecap="round" d="M237 18q4-1 6 3 2-5 7-5m1-5q3 0 4 2 2-3 5-3" />
    <Path fill={palette.far} d="M109 65l65-27 28 9q13 5 23 3l37-12 20 3 41-15 37 10v41H109z" />
    <Path fill={palette.mid} d="M118 74l31-31q29-8 47 5l31 12 23-5 35-11 38-7 37-13v51z" />
    <Path fill={palette.near} d="M137 47q34 3 58 13l38 8q28-9 53-11 29-8 46-17l28-11v53H132z" />
    <Path fill={palette.lake} d="M117 66h243v46H117z" />
    <Path fill={palette.light} d="M204 66h70l-25 3-16 1 13 1-24 2 20 2-32 1 11-2-9-2 16-2-23-1zM212 80h23l-11 2zM199 86h23l-13 2z" />
    <Path fill="none" stroke={landscapeInk.glint} strokeWidth="1.5" strokeLinecap="round" d="M179 74h19m35 5h14m-58 4h13m19 4h19m-41 6h13" />
    <Path fill={palette.bank} d="M241 70l40-8 30-10 49-18v38zM118 48q29 1 55 15l37 8-94 1z" />
    <G fill={palette.forest}>
      <Path d="M318 63l7-15-4 1 6-14-2 1 4-14 5 14-2-1 6 13-4-1 6 13zM331 59l9-21-5 1 8-18-4 2 7-23 7 23-4-2 8 18-5-2 8 18v12z" />
      <Path d="M360 51q-24 11-38 20l-28 9-50 9-48 21v2h164z" />
    </G>
    <Path fill={palette.slope} d="M118 97q33 2 63-4l36 4q27-13 48-10 34-10 51-6l44-14v45H118z" />
    <Path fill={palette.meadow} d="M360 79q-30-2-49 10-42 12-73 7-22-3-50 16h172z" />
    <Ellipse cx="289" cy="100" rx="49" ry="5" fill={landscapeInk.shadow} opacity={0.55} />
    <G>
      <Path fill={landscapeInk.tailShade} d="M298 89q14 9 23 0 10-14 20-10-6 1-7 6l4-1q-5 21-41 16z" />
      <Path fill={landscapeInk.tail} d="M300 89q13 7 21-4 10-14 21-7-8 1-10 6-7 16-30 11z" />
      <Path fill={landscapeInk.tailTip} d="M323 83q8-12 19-5-7 1-10 6l-1 3-2-3-3 2z" />
      <Path fill={landscapeInk.farLeg} d="M269 67l13 7-3 23h-19q-1-5 7-6z" />
      <Path fill={landscapeInk.coatShade} d="M266 48l19-6q1 10 10 18l-3-1q22 19 14 36-2 5-10 5h-24l-3-20q-14-9-3-32z" />
      <Path fill={landscapeInk.coat} d="M266 47q-12 22 4 32l1 18 11-1q4-6 10-6 8-10 2-19l5 4q0-9-16-24z" />
      <Path fill={landscapeInk.chest} d="M267 52q-9 11-6 19l2-3q0 8 6 12l2 14q-9 0-8 6h16l-2-7-1-15 3-5-3 2q2-9-3-17z" />
      <Path fill={landscapeInk.thighShade} d="M283 90q-1-13 10-13 13 1 11 14-1 9-11 9h-14q-1-6 8-7z" />
      <Path fill={landscapeInk.thigh} d="M283 89q1-12 10-11 10 1 9 10-1 8-13 8l-9 1q2-4 8-4z" />
      <Path fill={landscapeInk.paw} d="M279 100q0-6 10-5l-2 5z" />
      <Path fill={landscapeInk.scarfShade} d="M284 50q11 1 22-4l-3 5 6 3q-9 3-24 0l-19 10-4-13z" />
      <Path fill={landscapeInk.scarf} d="M264 47l-3 6 5 11 4-7q13 0 19-6l-3-5z" />
      <Path fill={landscapeInk.face} d="M267 53q-13 1-16-8l-2-6 10-1q5-1 7-8 8-13 22-7 8 3 7 13-2 15-15 16z" />
      <Path fill={landscapeInk.muzzle} d="M251 39l11-1 4-7q6-8 13-9-8 6-7 14l-2 4q-3 5 6 12-18 5-24-5z" />
      <Path fill={landscapeInk.nose} d="M249 39q0-2 6-1l1 2q-2 6-4 4z" />
      <Circle cx="269" cy="35" r="2.1" fill={landscapeInk.eye} /><Circle cx="268.4" cy="34.4" r="0.65" fill="white" />
      <Path stroke={landscapeInk.mouth} strokeLinecap="round" strokeWidth="1.25" fill="none" d="M253 46q7 3 12-2" />
      <Path fill={landscapeInk.earShade} d="M282 27q9-9 15 3 1 5 5 10 4 5-3 8-13 5-17-9z" />
      <Path fill={landscapeInk.ear} d="M281 27q7-8 13 1l4 14q-3 7-11 2-6-4-6-17z" />
      <Path fill={landscapeInk.tuft} d="M268 27q4-6 12-6l-2-2q8 0 11 4-8-2-21 4" />
    </G>
    <Path fill={palette.shade} d="M181 112q28-9 50-7l-6-7 8 4-3-12q8 4 10 13l8-6-4 7q28 4 75-2l-5-9 10 5q0-8 6-11l-1 10q8-7 15-8l-7 9 23-9v23z" />
    <Path stroke={landscapeInk.pollen} strokeWidth="2" strokeLinecap="round" d="M223 99l-1-2m24-6 1-2m7 13 1-1m65 1 1-2m20-5 2-3m-6 10 3-2m-126 5-2-2" />
    <Rect width="360" height="112" fill={`url(#${haze})`} />
  </Svg>;
});
