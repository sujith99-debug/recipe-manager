import React,{useEffect} from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/variables.css';
import './styles/Layout.css';
import './styles/Header.css';
import './styles/Carousel.css';
import './styles/Tabs.css';
import './styles/Card.css';
import './styles/stepOrganizer.css';
import './styles/forms.css';
import './styles/Toast.css';
import './styles/Badge.css';
import './styles/LoadingState.css';
import './styles/EmptyState.css';
import './styles/RecipeCardEnhanced.css';
import './styles/StatsCard.css';
import './styles/MainLayout.css';
import './styles/HeroBanner.css';
import './styles/ErrorPage.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './Features/Auth/useAuthStore';
import seed from './data/recipedata.json';
import { readJSON, writeJSON } from './lib/storage';

// Initialize React Query client for data fetching and caching
const qc = new QueryClient();
const root = createRoot(document.getElementById('root'));

//checks if data is present in localStorage, if not it seeds it with the data from recipedata.json
if (!readJSON('recipes', null) || readJSON('recipes', []).length === 0) writeJSON('recipes', seed);

const AppWrapper = () => {
  // Initialize auth state on app load
  const init = useAuthStore(s => s.init);
  // Run initialization logic once when the app starts
  useEffect(() => { init(); }, []);
  return <App />;
};

root.render(
  // Wraps the entire app in QueryClientProvider to enable React Query features throughout the component tree
  <QueryClientProvider client={qc}>
    <AppWrapper />
  </QueryClientProvider>
);
