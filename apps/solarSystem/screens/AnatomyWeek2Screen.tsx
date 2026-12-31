import React from 'react';
import AnatomyGenericScreen from './AnatomyGenericScreen';

export default function AnatomyWeek2Screen({ navigation }: any) {
  return <AnatomyGenericScreen navigation={navigation} routeParams={{ week: 2 }} />;
}
