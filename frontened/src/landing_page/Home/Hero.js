import React from 'react';
 function Hero() {
    return ( 
       <div className='container p-5 mb-4 ' style={{backgroundColor:'lightblue'}}>
        <div className='row text-center'>
            <img src='media/homeHero.png' alt='Hero' className='mb-3'/>
            <h1 className='mt-1'>
              Invest Everything
            </h1>
            <p className='mb-5'>
           Online platform to invest in ,derivatives ,mutual funds,and more
            </p>
            <button  className='p-2 btn btn-primary mb-5' style={{width:"30%",margin:"0 auto"} }> SignUp Now

            </button>
        </div>

       </div>
     );
 }
 
 export default Hero;