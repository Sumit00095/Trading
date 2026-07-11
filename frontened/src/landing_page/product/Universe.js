import React from 'react';
function Universe() {
    return ( <div className='container mt-5'>
                  <div className='row text-center'>
               
                
                    <h1>The Zerodha Universe</h1>
                    <p>Extend your trading and investment experience even further with our partner platforms </p>
                 
                 
                
                 <div className='col-4 mt-4 p-3'>
                    <img src='media/smallcaseLogo.png'/>
                    <p className='text-small text-muted'> thematic investing platform that helps you invest in diversified baskets of stocks on ETFs</p>
                </div>
                 <div className='col-4 mt-4 p-2'>
                    <img src='media/sensibullLogo.svg'/>
                     <p className='text-small text-muted'>options trading platform that lets you crate strTEGIES ,analyze positions and examine data points like open interset ,FII /DII ansd more </p>
                </div>
                 <div className='col-4 mt-4 p-3'>
                    <img src='media/zerodhaFundhouse.png'/>
                     <p className='text-small text-muted'> Our assest management vebture that creating simple and transoarent index funds to help you save for your goals.</p>
                </div>
                   <button  className='p-2 btn btn-primary mb-5' style={{width:"30%",margin:"0 auto"} }> SignUp Now

            </button>
                
            </div>
        </div>
        
     );
}

export default Universe;