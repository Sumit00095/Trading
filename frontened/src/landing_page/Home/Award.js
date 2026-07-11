import React from 'react';
function Award() {
    return (  
      <div classname='container mt-5 mb-5'> 
         <div className='row'>  

            <div className='col-6'>

             <img src='media/largestBroker.svg '  alt='brokerage'/>
            </div>

             <div className='col-6' mt-5>
                <h1>
                    Largest Stock broker in India

                </h1>
                <p>2+ millon trading clients contribute to over 15% of all populatition volume in India daily by Trading and investing  in: </p>
                  <div className='row'>
                    <div className='col-6'> <ul>
                    <li>
                        <p> Futures and Options</p>
                    </li>

                      <li>
                        <p> Commodity derivatives</p>
                    </li>

                      <li>
                        <p> Currency derivatives </p>
                    </li>


                    
                    

                </ul></div>
                      <div className='col-6'> <ul>
                    <li>
                        <p> stock & IPOs</p>
                    </li>

                      <li>
                        <p> Direct mutual funds</p>
                    </li>

                      <li>
                        <p> Bonds and Govt.Security </p>
                    </li>


                    
                    

                </ul></div>

                  </div>
                
               
                <img src='media/pressLogos.png'alt='logo'/>
            </div>

         </div>


      </div>
    );
}

export default Award;