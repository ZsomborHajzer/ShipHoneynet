/***************************************************************************
//! 
//! serverdn.js
//! 
//! define variables and functions to detect if Web server is down
//!
//! author: Fwu
//!
//! created: 11/14/2011
//! last updated: 11/14/2011
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

var serverAlive=true;

function showServerDown(){
		
	 var progLayer = document.getElementById('serverdown');
	 
	 if(progLayer.style.display=="none"){
	   progLayer.style.display="block";
	   progLayer.backgroundPosition="bottom";
	   document.getElementById('serverdown').style.visibility = 'visible';
	 }else { 
		progLayer.style.display="none";
	 }
	 
	 setTimeout('backAlive()', 120000);
     
 }
 
 function backAlive(){
	 
	 if (isServerAlive()){
	    document.getElementById('serverdown').style.visibility = 'hidden';
	    serverAlive=true;  
	    window.location.reload(true);   //goto login page
	 }else{
		//window.location.reload(true);
		window.location.href='http://support.seatel.com/';
	 }
 }
 
 function isServerAlive(){

     var agc=-1;
	 var url='cgi-bin/getSatAGC';
	 var xmlhttp = getAjaxReqObj();
  
     xmlhttp.open('GET',url,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState == 4) {   
        if (xmlhttp.status==200){ 
        	agc=xmlhttp.responseText;
    	}else{ 
    	    xmlhttp.abort();
        } 
     }
     
     if (agc == null || agc == -1){   
   		 return false;
     }else{
    	 return true;
     }  
 }