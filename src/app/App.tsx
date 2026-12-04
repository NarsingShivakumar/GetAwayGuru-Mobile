import React from 'react';
import {AppProviders} from './AppProviders';
import {AppBootstrap} from './AppBootstrap';

export default function App() {
  return (
    <AppProviders>
      <AppBootstrap />
    </AppProviders>
  );
}
