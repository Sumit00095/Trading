import React from 'react';
import Leftimage from './Leftimage';
import Rightimage from './Rightimage';
import Hero from './Hero';
import Universe from './Universe';
function ProductPage() {
    return ( 
    <>
    <Hero/>
    <Leftimage imageURL="media/kite.png" productName="kite" productDiscription="Our ultra
    -fat flagship trading platform with streaming market data ,advanced charts . an elegant
    UI ,and more .Enjoy te Kite experiences seamlessly on your android  and ios devices" tryDemo=""  learnMore="" googlePlay="" appStore=""/>
      <Rightimage imageURL="https://zerodha.com/static/images/products-console.png" productName="console" productDiscription="The central dashboard for your Zerodha account. Gain insights into your trades and investments with in-depth reports and visualisations."  learnMore=""/>

    <Leftimage imageURL="media/coin.png" productName="coin" productDiscription="Buy direct mutual funds online ,commission-free delivered directly in your demat account .Enjoy the investment experiences on your android or IOS devices" tryDemo=""  learnMore="" googlePlay="" appStore=""/>
    <Leftimage imageURL="media/varsity.png" productName="Varsity" productDiscription="Buy direct mutual funds online ,commission-free delivered directly in your demat account .Enjoy the investment experiences on your android or IOS devices"  tryDemo=""  learnMore="" googlePlay="" appStore=""/>
    
    
    <Rightimage imageURL="media/kite.png" productName="Kite Connect API" productDiscription="Build powerful trading platforms and experiences with our super simple HTTP/JSON APIs. If you are a startup, build your investment app and showcase it to our clientbase."  learnMore=""/>
 <p>Want to know more about our technology stack? Check out the Zerodha.tech blog.</p>
    <Universe/>

</>
     );
}

export default ProductPage;