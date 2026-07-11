import React from 'react';
function Hero() {
    return ( 
      <div className='container 'style={{backgroundColor:'lightblue'}}>
        <div className='row p-5 mt-5 mb-5'>
            <div className='col-6 p-5'>
                    <h1 className='fs-2'>Support</h1>
                    <p> Search for an answer or browser help topics to create a ticket</p>
                  <input type='input' style={{ borderRadius:"10%"}} placeholder='e.g-kitemap etc'></input>  
             <br></br>
             <a href=''> Track  account opening </a>
             <a href=''> Track segment activatation  </a>
             <a href=''> Intarday margins</a>
             <a href=''> kite user manual</a>


            </div>
             <div className='col-6 p-5'>
               <h3> <a href=' '>Track Ticket</a></h3>
                <h1> Featured</h1>
                <ol>
                   <a href=''> <li> Current Teleports and Dealing -January 2026.</li></a>
                   <a href=''> <li> latest intarday Investors MS &CO.</li></a>
            
            </ol>
            
            </div> 
            </div>

      </div>
     );
}

export default Hero;