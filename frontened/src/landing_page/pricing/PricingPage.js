import React, { useState, useEffect } from 'react';
import Brokerage from './Brokerage';
import Hero from './Hero';
import Openaccount from '../Openaccount';
function PriePage() {
    return ( <>
        <Hero/>
        <Openaccount/>
        <Brokerage/>
        </> 
    );
}

export default PriePage;