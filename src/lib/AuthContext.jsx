import React, { createContext, useContext } from 'react';

// Version statique de Spiritu (GitHub Pages) : pas de compte ni de serveur.
// Le visiteur est anonyme ; l'application ne bloque jamais sur une vérification de connexion.
const AuthContext = createContext();

const noop = () => {};

export const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={{
    user: null,
    isAuthenticated: false,
    isLoadingAuth: false,
    isLoadingPublicSettings: false,
    authError: null,
    appPublicSettings: null,
    logout: noop,
    navigateToLogin: noop,
    checkAppState: noop,
  }}>
    {children}
  </AuthContext.Provider>
);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
