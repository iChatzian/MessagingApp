import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { HeaderButton } from 'react-navigation-header-buttons';

import colors from '../constants/colors';

const CustomHeaderButton = props => {
   return <HeaderButton
               { ...props }
               IconComponent={Ionicons}
               iconSize={23}
               color={props.color ?? colors.blue}
            // ?? means if props.color is null or empty then use colors.blue instead
          />
};

export default CustomHeaderButton;