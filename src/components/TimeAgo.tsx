import React from 'react';
import {Text, TextStyle} from 'react-native';
import {formatTimeAgo} from '../utils/date';

interface Props {
  timestamp: number;
  style?: TextStyle;
  prefix?: string;
}

export default function TimeAgo({timestamp, style, prefix = ''}: Props) {
  return (
    <Text style={style}>
      {prefix}
      {formatTimeAgo(timestamp)}
    </Text>
  );
}
