import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

export type IconName =
  | 'home' | 'book' | 'bookmark' | 'compass' | 'user' | 'search' | 'back' | 'chevronRight' | 'chevronLeft'
  | 'chevronDown' | 'chevronUp' | 'heart' | 'plus' | 'folder' | 'pen' | 'check' | 'moon' | 'play' | 'pause'
  | 'repeat' | 'skipBack' | 'skipForward' | 'back5' | 'fwd5' | 'trash' | 'close' | 'arrowUp' | 'arrowDown' | 'sliders';

type Props = { name: IconName; size?: number; color: string; filled?: boolean };

export function Icon({ name, size = 22, color, filled = false }: Props) {
  const stroke = { stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const solid = { fill: color };
  const body = (() => {
    switch (name) {
      case 'home': return <Path d="M4 10.5L12 4l8 6.5V20h-5v-6h-6v6H4z" {...stroke} />;
      case 'book': return <Path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14" {...stroke} />;
      case 'bookmark': return <Path d="M6 3h12v18l-6-4-6 4z" {...stroke} fill={filled ? color : 'none'} />;
      case 'compass': return <><Circle cx={12} cy={12} r={9} {...stroke} /><Path d="M15.5 8.5l-2 5-5 2 2-5z" {...stroke} /></>;
      case 'user': return <><Circle cx={12} cy={8} r={4} {...stroke} /><Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" {...stroke} /></>;
      case 'search': return <><Circle cx={11} cy={11} r={7} {...stroke} /><Path d="M20 20l-3.5-3.5" {...stroke} /></>;
      case 'back': return <Path d="M19 12H5M11 6l-6 6 6 6" {...stroke} />;
      case 'chevronRight': return <Path d="M9 6l6 6-6 6" {...stroke} />;
      case 'chevronLeft': return <Path d="M15 6l-6 6 6 6" {...stroke} />;
      case 'chevronDown': return <Path d="M6 9l6 6 6-6" {...stroke} />;
      case 'chevronUp': return <Path d="M6 15l6-6 6 6" {...stroke} />;
      case 'heart': return <Path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" {...stroke} fill={filled ? color : 'none'} />;
      case 'plus': return <Path d="M12 5v14M5 12h14" {...stroke} />;
      case 'folder': return <><Rect x={4} y={4} width={16} height={16} rx={3} {...stroke} /><Path d="M12 8v8M8 12h8" {...stroke} /></>;
      case 'pen': return <Path d="M4 20h4L19 9l-4-4L4 16z" {...stroke} />;
      case 'check': return <><Circle cx={12} cy={12} r={9} {...stroke} fill={filled ? color : 'none'} /><Path d="M8 12l3 3 5-6" {...stroke} stroke={filled ? '#FFFFFF' : color} /></>;
      case 'moon': return <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" {...stroke} />;
      case 'play': return <Path d="M7 4.5v15l12-7.5z" {...solid} />;
      case 'pause': return <><Rect x={6} y={5} width={4} height={14} rx={1} {...solid} /><Rect x={14} y={5} width={4} height={14} rx={1} {...solid} /></>;
      case 'repeat': return <Path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3" {...stroke} />;
      case 'skipBack': return <Path d="M6 5h2v14H6zM20 5v14L9 12z" {...solid} />;
      case 'skipForward': return <Path d="M16 5h2v14h-2zM4 5v14l11-7z" {...solid} />;
      case 'back5': return <><Path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" {...stroke} /><SvgText x={12} y={15.5} fontSize={7.5} fill={color} textAnchor="middle">5</SvgText></>;
      case 'fwd5': return <><Path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4" {...stroke} /><SvgText x={12} y={15.5} fontSize={7.5} fill={color} textAnchor="middle">5</SvgText></>;
      case 'trash': return <Path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" {...stroke} />;
      case 'close': return <Path d="M6 6l12 12M18 6L6 18" {...stroke} />;
      case 'arrowUp': return <Path d="M12 19V5M6 11l6-6 6 6" {...stroke} />;
      case 'arrowDown': return <Path d="M12 5v14M6 13l6 6 6-6" {...stroke} />;
      case 'sliders': return <><Path d="M4 7h10M18 7h2M4 17h4M12 17h8" {...stroke} /><Circle cx={16} cy={7} r={2} {...stroke} /><Circle cx={10} cy={17} r={2} {...stroke} /></>;
    }
  })();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {body}
    </Svg>
  );
}

/** Leaf-vine flourish used either side of section labels. */
export function Vine({ color, flip = false }: { color: string; flip?: boolean }) {
  return (
    <Svg width={54} height={14} viewBox="0 0 54 14" style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M2 7h40" stroke={color} strokeWidth={1.1} strokeLinecap="round" fill="none" />
      <Path d="M12 7c2-4 6-5 9-4-2 3-6 4-9 4zM12 7c2 4 6 5 9 4-2-3-6-4-9-4zM26 7c2-4 6-5 9-4-2 3-6 4-9 4zM26 7c2 4 6 5 9 4-2-3-6-4-9-4z"
        stroke={color} strokeWidth={1.1} fill="none" />
      <Circle cx={47} cy={7} r={2.2} stroke={color} strokeWidth={1.1} fill="none" />
    </Svg>
  );
}

export function Wave({ color }: { color: string }) {
  return (
    <Svg height={8} width="100%" viewBox="0 0 60 8" preserveAspectRatio="none" style={{ flex: 1, marginHorizontal: 10 }}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d="M0 4q3.75-4 7.5 0t7.5 0 7.5 0 7.5 0 7.5 0 7.5 0 7.5 0 7.5 0" stroke={color} strokeWidth={1.2} fill="none" />
    </Svg>
  );
}
