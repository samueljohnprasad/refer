// ponytail: prototype `buzz()` = a short tick on tap (navigator.vibrate(8)); only the controls that call it in the prototype buzz here.
import * as Haptics from 'expo-haptics';

export const buzz = (): void => { void Haptics.selectionAsync(); };
