import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import { WatchlistProvider } from "./context/WatchlistContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { AlertProvider } from "./context/AlertContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import ModalProvider from "./context/ModalProvider.jsx";
import { FeedbackProvider } from "./context/FeedbackContext.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <AuthProvider>
        <AlertProvider>
          <ToastProvider>
            <FeedbackProvider>
              <WatchlistProvider>
                <ModalProvider>
                  <App />
                </ModalProvider>
              </WatchlistProvider>
            </FeedbackProvider>
          </ToastProvider>
        </AlertProvider>
      </AuthProvider>
    </HashRouter>
  </React.StrictMode>,
);
