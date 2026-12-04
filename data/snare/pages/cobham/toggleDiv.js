/***************************************************************************
//! 
//! toggleDiv.js
//! 
//! define variables and functions for toggle DIV block
//!
//! author: Fwu
//!
//! created: 8/25/2011
//! last update: 8/25/2011
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
 
 function displayDiv(dispDiv, divId){
 
     var dispVal = "none";
	 var styleDiv;
	 	 
     if (dispDiv == 1){
	    dispVal = "block";
	 }
  
     if (document.getElementById){ //standards 
          styleDiv = document.getElementById(divId).style;
     }else if (document.all){      //old IE
          styleDiv = document.all[divId].style;
     }else if (document.layers){   //nn4 
          styleDiv = document.layers[divId].style;
     }
       
     styleDiv.display = dispVal;
        
 }
 
function toggleDiv(divIdPrefix, index){
	 
     var styleDiv;
     var divId = divIdPrefix;
     
     if (index != undefined){
         divId = divIdPrefix.concat(index);
     }
     
     if (document.getElementById){   // standards 
          styleDiv = document.getElementById(divId).style;
     }else if (document.all){        // old IE
          styleDiv = document.all[divId].style;
     }else if (document.layers){     // nn4
          styleDiv = document.layers[divId].style;
     }
     
     if (styleDiv.display){
         styleDiv.display = "";
         toggleExpTab(index,false);
     }else{
   	     styleDiv.display = "block"; 
   	     toggleExpTab(index,true);
     }

 }
 
 function toggleExpTab(index, toDisabled){
	 
	   var j=0;
           var imgId='tabarrow';   
           if (index != undefined){
              imgId='tabarrow'.concat(index);
              j = index; 
           }
	  
	   var eImg = document.getElementsByTagName('img')[j].src;
	   var imgs = eImg.split("index.html");
	   var imgNum = imgs.length-1;
	   var curImg = imgs[imgNum];

	   if(curImg=='down.gif'){
	      document.getElementById(imgId).src='image/cal_forward.gif';
	   }else if(curImg=='cal_forward.gif'){
	      document.getElementById(imgId).src='image/down.gif';
	   }
  }
 
 
