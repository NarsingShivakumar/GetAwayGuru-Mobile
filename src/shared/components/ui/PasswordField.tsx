import React, {useState} from 'react';
import {Pressable} from 'react-native';
import {Eye, EyeOff} from 'lucide-react-native';
import {TextField} from './TextField';
import {useTheme} from '../../../theme/useTheme';

type Props = Omit<React.ComponentProps<typeof TextField>, 'secureTextEntry' | 'right'>;

/** Password input with a show / hide toggle. */
export function PasswordField(props: Props) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <TextField
      {...props}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      right={
        <Pressable
          onPress={() => setVisible(v => !v)}
          hitSlop={8}
          style={{width: 44, height: 44, alignItems: 'center', justifyContent: 'center'}}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}>
          <Icon size={20} color={theme.colors.textSecondary} />
        </Pressable>
      }
    />
  );
}
