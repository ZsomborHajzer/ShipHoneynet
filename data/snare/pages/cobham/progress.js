/***************************************************************************
//! 
//! progress.js
//! 
//! define variables and functions for progress bar
//!
//! author: Fwu
//!
//! created: 10/6/2011
//! last update: 10/6/2011
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
  
  var increment=0;
  var i = 0;	
  var t = 0;
   
  function progress(seconds) {	
  
     increment = 100/seconds;
     $(function() {  
          $("#progress").progressbar({ value: 0});
           t = setInterval('makeProgress()', 1000);
     });		
  }		
  	
  function makeProgress(){
  
     i=i+increment;
	 	 
     $(function() {  
       $("#progress").progressbar('option', 'value', i);
     	
     });		
  }	
  	
  function showProgress(endTime){
      progress(endTime);
  	  statusProgress();
  } 
  
  function resetCount(){  
      clearTimeout(t);
	  increment=0;
      i = 0;	
      t = 0;
  }
  
  function makeProgressTo(pct){
	   
     $(function() {  
       $("#progress").progressbar('option', 'value', pct);
     	
     });		
  }	
  	
  function showPctProgress(pct){
	  
	 $(function() {  
          $("#progress").progressbar({ value: 0});
     });	
	  
	 
	  makeProgressTo(pct);
      statusProgress();
  } 
  	