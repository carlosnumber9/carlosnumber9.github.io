import { MainLayout } from './MainLayout';
import './App.css';
import { LanguageProvider } from './i18n/LanguageProvider';

function App() {
  return (
    <div className="App">
      <LanguageProvider>
        <MainLayout />
      </LanguageProvider>
    </div>
  );
}

export default App;
