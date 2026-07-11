import React from 'react';
function Rightimage({imageURL,productName,productDiscription,learnMore}) {
    return (  
  <div className='container mt-5 p-5'>
            <div className='row'>
               
                <div className='col-6 mt-5  p-5'>
                    <h1>{productName}</h1>
                    <p> {productDiscription}</p>
                    <div> 
                    <a href={learnMore} style={{marginLeft:'50px'}}>Learn more</a></div>
                  
                </div>
                
                 <div className='col-6 mb-5 p-2'>
                    <img src={imageURL}/>
                </div>
            </div>
            </div>
        
     
    );
}

export default Rightimage;