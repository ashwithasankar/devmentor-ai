import React, {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

const ThemeContext = createContext();

const STORAGE_KEY = 'devmentor-theme';

export const ThemeProvider = ({ children }) => {

  const [theme, setTheme] = useState(() => {

    const savedTheme = localStorage.getItem(STORAGE_KEY);

    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }

    return 'dark';

  });


  useEffect(() => {

    document.documentElement.setAttribute(
      'data-theme',
      theme
    );

    localStorage.setItem(
      STORAGE_KEY,
      theme
    );

  }, [theme]);


  const toggleTheme = () => {

    setTheme((currentTheme) =>
      currentTheme === 'dark'
        ? 'light'
        : 'dark'
    );

  };


  return (

    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme
      }}
    >

      {children}

    </ThemeContext.Provider>

  );

};


export const useTheme = () => {

  const context = useContext(ThemeContext);

  if (!context) {

    throw new Error(
      'useTheme must be used inside ThemeProvider'
    );

  }

  return context;

};