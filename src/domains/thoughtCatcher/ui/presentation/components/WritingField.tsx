// ponytail: the three writing surfaces — viewfinder (what happened), thought bubble, fairer-thought frame.
// Rims are inset box-shadows (as in the prototype), so they never change a field's height.
import React from 'react';
import { View, TextInput } from 'react-native';

export type WritingKind = 'viewfinder' | 'bubble' | 'frame';
export type FieldRef = React.RefObject<React.ComponentRef<typeof TextInput> | null>;

export interface WritingFieldProps {
  kind: WritingKind;
  value: string;
  placeholder: string;
  label: string;
  maxLength: number;
  onChange: (v: string) => void;
  autoFocus?: boolean;
  inputRef?: FieldRef;
}

export function WritingField({ kind, value, placeholder, label, maxLength, onChange, autoFocus, inputRef }: WritingFieldProps): React.JSX.Element {
  const input = (
    <TextInput
      ref={inputRef}
      multiline
      autoFocus={autoFocus}
      value={value}
      onChangeText={onChange}
      maxLength={maxLength}
      placeholder={placeholder}
      placeholderTextColor="#6b6b6b"
      accessibilityLabel={label}
      textAlignVertical="top"
      className={`font-nunito-bold text-happy-label ${kind === 'viewfinder' ? 'min-h-[153px] text-t-h leading-[31px]' : 'min-h-[102px] text-t-lead leading-[28px]'}`}
    />
  );
  if (kind === 'viewfinder') return <View className="rounded-3xl bg-happy-surface-2 px-4 pt-4 pb-3">{input}</View>;
  if (kind === 'bubble') {
    return <View className="rounded-[36px] px-6 pt-6 pb-4" style={{ backgroundColor: '#f6ecd8', boxShadow: 'inset 0 -5px 0 #ead7b5' }}>{input}</View>;
  }
  return (
    <View className="rounded-3xl p-3" style={{ backgroundColor: '#ecd496', boxShadow: 'inset 0 -5px 0 #d8b86e' }}>
      <View className="px-4 pt-3 pb-4" style={{ backgroundColor: '#fffaf0', borderRadius: 10 }}>{input}</View>
    </View>
  );
}
