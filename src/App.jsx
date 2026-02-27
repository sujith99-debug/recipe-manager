import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header/Header';
import MainLayout from './layouts/MainLayout';
import LoginPage from './Features/Auth/LoginPage';
import RecipeList from './Features/Recipes/RecipeList';
import RecipeDetail from './Features/Recipes/RecipeDetail';
import AdminDashboard from './Features/Recipes/AdminDashboard';
import RecipeEditor from './Features/Recipes/RecipeEditor';
import ShoppingPage from './Features/Shopping/ShoppingPage';
import CheckoutPage from './Features/Shopping/CheckoutPage';
import OrderConfirmationPage from './Features/Shopping/OrderConfirmationPage';
import RequireAuth from './Features/Auth/RequireAuth';
import RequireRole from './Features/Auth/RequireRole';
import ErrorPage from './Features/Error/ErrorPage';
import { useAuthStore } from './Features/Auth/useAuthStore';
import { useDarkModeStore } from './Features/Auth/useDarkModeStore';
import './styles/variables.css';

export default function App() {
  const init = useAuthStore(s => s.init);
  const darkInit = useDarkModeStore(s => s.init);

  useEffect(() => {
    init();
    darkInit();
  }, [init, darkInit]);

  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/login" element={<><Header /><LoginPage /></>} />
        <Route path="/" element={<><Header pageTitle="🍽️ Discover Amazing Recipes" pageSubtitle="Explore thousands of delicious recipes curated just for you" /><MainLayout><RecipeList /></MainLayout></>} />
        <Route path="/recipe/:slug" element={<><Header /><MainLayout><RecipeDetail /></MainLayout></>} />
        <Route path="/shopping" element={<><Header pageTitle="🛍️ Fresh Ingredients & Products" pageSubtitle="Find everything you need for your culinary adventures" /><MainLayout><RequireAuth><ShoppingPage /></RequireAuth></MainLayout></>} />
        <Route path="/shopping/checkout" element={<><Header /><MainLayout><RequireAuth><CheckoutPage /></RequireAuth></MainLayout></>} />
        <Route path="/shopping/confirmation" element={<><Header /><MainLayout><RequireAuth><OrderConfirmationPage /></RequireAuth></MainLayout></>} />
        <Route path="/403" element={<ErrorPage code={403} title="Access Denied" message="You don't have permission to access this resource." />} />
        <Route path="*" element={<ErrorPage code={404} title="Page Not Found" message="The page you're looking for doesn't exist." />} />
        
        <Route path="/admin" element={<><Header /><MainLayout><RequireAuth><RequireRole role="admin"><AdminDashboard /></RequireRole></RequireAuth></MainLayout></>} />
        <Route path="/admin/recipes/new" element={<><Header /><MainLayout><RequireAuth><RequireRole role="admin"><RecipeEditor /></RequireRole></RequireAuth></MainLayout></>} />
        <Route path="/admin/recipes/:id/edit" element={<><Header /><MainLayout><RequireAuth><RequireRole role="admin"><RecipeEditor /></RequireRole></RequireAuth></MainLayout></>} />
      </Routes>
    </BrowserRouter>
  );
}

