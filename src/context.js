import { createContext, useContext } from 'react';

// Konteks aplikasi: store tim, data pribadi, navigasi, toast & modal global
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);
