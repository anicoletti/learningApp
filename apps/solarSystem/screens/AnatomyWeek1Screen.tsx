import React from 'react';
import AnatomyGenericScreen from './AnatomyGenericScreen';

export default function AnatomyWeek1Screen({ navigation }: any) {
  return <AnatomyGenericScreen navigation={navigation} routeParams={{ week: 1 }} />;
}
