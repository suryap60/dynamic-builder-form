'use client';

import { Provider } from 'react-redux';
import { store } from '@/store/store';
import FormBuilder from '@/components/FormBuilder';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAppSelector } from '@/store/hooks';

function ToastWrapper() {
  const { isDarkMode } = useAppSelector(state => state.form);
  
  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={isDarkMode ? 'dark' : 'light'}
    />
  );
}

export default function Home() {
  return (
    <Provider store={store}>
      <FormBuilder />
      <ToastWrapper />
    </Provider>
  );
}
