import React from 'react';
function Team() {
    return ( 
          <div className='container mt-5  'style={{backgroundColor:'lightblue'}} > 
        <div className='row p-5 mb-5 '>  
            <h1 className='fs-4 text-center border-top mt=5'>People
            </h1>
        </div>
         <div className='row p-5  mt-5 border-top text-muted'>  
            <div className='col-6 p-5 text-center'>
                <img src='media/nithinKamath.jpg' style={{borderRadius:"50%"}}alt='logo'/>
                <h4 className='mt-5'> Nitin Kamanth</h4>
                <h6> Founder ,CEO</h6>

            </div>
                 <div className='col-6 mt-5'>
                   <p> Nithin bootstraped and founded Zerodha in @2010 to overcome the hundreds he faced during his decade long start as a traders Today ,Zerodha has cjhanged the landscape of the Indian Borking Industry
                      </p>
                      <p>He is a member of the SEBI secondary Market Advisory Community (SMAC) and the Market Data Advisory  Committiee (MDAC)

                      </p>
                      <p>  Playong Basket ball In His generation </p>
                      <p> Connect on <a href="">Homepage</a> <a href=''>TradinQnA</a></p>
                    



                 
            </div>
        </div>



      </div>
     );
}

export default Team;