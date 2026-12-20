// ponytail: prototype `.field`: filled #f7f7f7, radius 18, no focus ring (L11). Focus tells the flow Happi should step
// aside (`typing`); the flag is cleared on blur and on unmount so a field removed while focused cannot leave it stuck.
import React, { useEffect } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { useHatchFlow } from '../../containers/HatchFlowContext';

// ponytail: deliberately a touch darker than the prototype's label-3 (#767676, 4.2:1 on the #f7f7f7 field): the placeholder is
// the only visible label of H5/H7, so it must reach 4.5:1
const PLACEHOLDER = '#6b6b6b';

export interface HatchFieldProps extends Pick<
  TextInputProps,
  'value' | 'onChangeText' | 'placeholder' | 'maxLength' | 'autoComplete' | 'returnKeyType' | 'onSubmitEditing' | 'autoFocus' | 'accessibilityLabel'
> {
  /** the optional-note composer: auto-grows to 7rem, bottom-aligned */
  multiline?: boolean;
  /** extra layout classes (margin-top only: padding/alignment are owned here) */
  className?: string;
}

const MAX_NOTE_HEIGHT = 119; // 7rem at 17px

export function HatchField({ multiline = false, className = '', ...input }: HatchFieldProps): React.JSX.Element {
  const { setTyping } = useHatchFlow();
  useEffect(() => () => setTyping(false), [setTyping]);
  return (
    <View
      className={`min-h-[58px] flex-row pl-4 pr-2 rounded-[18px] bg-happy-surface-2 ${multiline ? 'items-end pb-1.5' : 'items-center'} ${className}`}
    >
      <TextInput
        {...input}
        multiline={multiline}
        onFocus={() => setTyping(true)}
        onBlur={() => setTyping(false)}
        placeholderTextColor={PLACEHOLDER}
        className={`font-body flex-1 min-w-0 py-3 text-t-body text-happy-label ${multiline ? 'font-semibold' : 'font-bold'}`}
        style={multiline ? { minHeight: 44, maxHeight: MAX_NOTE_HEIGHT, lineHeight: 23 } : undefined}
      />
    </View>
  );
}
