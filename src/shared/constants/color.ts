const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Color = {
  primary: {
    main: '#11181C',
    hover: '#2E3A42',
    pressed: '#0B1015',
  },
  secondary: {
    main: '#FFFFFF',
    hover: '#E5E5E5',
    pressed: '#C4C4C4',
  },
  tertiary: {
    main: '#999999',
    hover: '#797979',
    pressed: '#474747',
  },
  text: {
    main: '#11181C',
    sub: '#687076',
    disabled: '#9BA1A6',
    white: '#FEFEFE',
  },
  default: {
    background: '#FFFFFF',
    surface: '#F8F8F8',
  },
  accents: {
    blue: tintColorLight,
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FFCC00',
  },
  // 기존 Colors 호환용
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};
