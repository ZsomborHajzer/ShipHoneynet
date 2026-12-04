/***************************************************************************
//! 
//! headerCommon.js
//! 
//! define variables and functions that common for live status in header 
//!
//! author: Fwu
//!
//! created: 12/30/2011
//! last updated: 1/31/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

var statuVals;
var noRspsCount=0;
var reqCount=0;
var serverAlive = true;
var syslock = null;
var poltype = null;
var serverDnMsg = 'Web Server is down or is rebooting, command could not be executed at this time, please try it later';

function getStatus(){

  var url = 'cgi-bin/getHeadBarStatus';
  var urlParams = 'reqCount='.concat(reqCount);
  var xmlhttp = getAjaxReqObj();
  
  xmlhttp.open('POST',url,false);
  xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
  xmlhttp.send(urlParams);
   
  if (xmlhttp.readyState == 4) {  
     if (xmlhttp.status==200){ 
 	      
 	      statuVals=null;
          try{
        	  statuVals=xmlhttp.responseText; 
          }catch(e){
          	   //
          }
          reqCount++;
          if(reqCount > 86400){
        	  reqCount = 0;   //reset reqCounter each day
          }
 	}else{ 
 		  xmlhttp.abort();
 		  statuVals=null;
     } 
  } 
   
   if (statuVals == null || statuVals.length == 0){   // WebServer is down
  	   noRspsCount++;
   }else{
	   serverAlive=true; 
   }
   
   if (noRspsCount >= 1 && (statuVals == null || statuVals.length == 0)){   // web server is down or rebooting
      serverAlive=false;      
      noRspsCount = 0;
      showServerDown();
   }
	  
   return statuVals; 
}

function isSysLocked(){
	
	if (syslock == null){
	   syslock = document.getElementById('syslock').value;
	}
	
	if(syslock != null && syslock.indexOf('ON') != -1){
		return true;
	}else{
		return false;
	}	
}

function getPolType(){
	
	if (poltype == null){
		poltype = document.getElementById('poltype').value;  
	}
	
    return poltype.toLowerCase();
}

function setPolType(value){
    return poltype = value;
}