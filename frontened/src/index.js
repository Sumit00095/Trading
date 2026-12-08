import React from 'react';
import ReactDOM from 'react-dom/client';
import {BrowserRouter,Routes,Route} from 'react-router-dom';
import './index.css';
import Homepage from './landing_page/Home/Homepage';
import SignUp from './landing_page/signup/Signup';
import AboutPage from './landing_page/about/AboutPage';
import ProductPage from './landing_page/product/ProductPage';
import PricingPage from './landing_page/pricing/PricingPage';
import SupportPage from './landing_page/support/SupportPage';
 import Footer from "./landing_page/Footer";                                                                            
import Navbar from "./landing_page/Navbar";
import NotFound from './landing_page/NotFound';
import Login from "./landing_page/login/Login";
// import ProtectedRoute from "./components/ProtectedRoute";

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
 <BrowserRouter>

 <Navbar />
  <Routes>
     
    <Route path='/' element={<Homepage />} />
    <Route path='/home' element={<Homepage />} />
    <Route path='/signup'element={<SignUp/>}></Route>
    <Route path='/about'element={<AboutPage/>}></Route>
    <Route path='/product'element={<ProductPage/>}></Route>
    <Route path='/pricing'element={<PricingPage/>}></Route>
    <Route path='/support'element={<SupportPage/>}></Route>
    <Route path="/login" element={<Login />} />
    <Route path='*'element={<NotFound/>}></Route>
  </Routes>
    <Footer />
 </BrowserRouter>
);

