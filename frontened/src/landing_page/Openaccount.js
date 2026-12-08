import React from 'react';
import { Link } from 'react-router-dom';
function Openaccount() {
    return ( 
         <div className='container p-5 mb-4'>
        <div className='row text-center'>
            
            <h1 className='mt-1'>
              Open a Zerodha Account
            </h1>
            <p className='mb-5'>
        Modern Platform and apps 0 rupees investments and flat 20 Rupees intraday and F&O trades.
            </p>
            <Link to="/signup" className='p-2 btn btn-primary mb-5' style={{width:"30%",margin:"0 auto"} }> SignUp Now

            </Link>
        </div>

       </div>
     );
}

export default Openaccount;