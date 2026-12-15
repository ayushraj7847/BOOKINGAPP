import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home/Home";
import List from "./pages/list/List.jsx";
import Hotel from "./pages/hotel/Hotel";
import Checkout from "./pages/checkout/Checkout";
import Login from "./pages/login/Login";
import MyBookings from "./pages/myBookings/MyBookings";
import Register from "./pages/register/Register";
import Partner from "./pages/partner/Partner";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/hotels" element={<List />} />
        <Route path="/hotels/:id" element={<Hotel />} />
        <Route path="/checkout/:id" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/mybookings" element={<MyBookings />} />
        <Route path="/dashboard" element={<MyBookings />} />
        <Route path="/register" element={<Register />} />
        <Route path="/partner" element={<Partner />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
