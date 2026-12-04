/** Shared native-stack options for both navigators. */
export const stackScreenOptions = (background: string) =>
  ({headerShown: false, animation: 'slide_from_right', contentStyle: {backgroundColor: background}}) as const;
