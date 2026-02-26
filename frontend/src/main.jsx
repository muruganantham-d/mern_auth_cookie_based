import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { store } from "./app/store";
import { syncAccessToken } from "./features/auth/authSlice";
import { onAccessTokenChange } from "./services/axiosClient";
import "./index.css";

onAccessTokenChange((token) => {
  store.dispatch(syncAccessToken(token));
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);

