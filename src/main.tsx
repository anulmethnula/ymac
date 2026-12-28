import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadPublishedCatalogue } from './data';
import './styles.css';
const root = createRoot(document.getElementById('root')!);
root.render(<App />);
void loadPublishedCatalogue().then(loaded => {
  if (loaded) root.render(<App />);
}).catch(() => {
  // The bundled catalogue is available if the server is unreachable.
});
