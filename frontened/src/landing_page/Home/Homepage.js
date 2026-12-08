import React from 'react';

import Education from "./Education";
import Hero from "./Hero";
import Award from "./Award";
import Stats from "./Stats";
import Pricing from "./Pricing";
import Openaccount from "../Openaccount";
import Navbar from "../Navbar";
import Footer from "../Footer";
function Homepage() {
    return ( 
        <>
        <div className="home-cards-wrapper">
        <Hero />
        <Award />
        <Stats />
        <Pricing/>
        <Education  />
        <Openaccount />
        </div>
      

        </>
     )
}

export default Homepage;