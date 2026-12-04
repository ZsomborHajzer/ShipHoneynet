/***************************************************************************
//! 
//! azTest.js
//! 
//! define variables and functions for AZ Test graphics
//!
//! author: Fwu
//!
//! created: 11/4/2011
//! last updated: 8/16/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

 var slowscan = 'OFF'; 

 function handleSubmit(indicator){
 
	if (indicator != null && indicator == 1){
		slowscan = 'ON';
	}else if (indicator != null && indicator == 0){
		slowscan = 'OFF'; 
	}
	 
	var ssvlmit = document.getElementById('ssvlmit').value;
	var url='cgi-bin/setAZTestParams?ssvlmit='.concat(ssvlmit).concat('&slowscan=').concat(slowscan);      
    var xmlhttp = parent.parent.getAjaxReqObj();
    
	if (!parent.parent.serverAlive){	
		 alert(parent.parent.serverDnMsg); 
		 return false;
	}   
   
    xmlhttp.open('GET',url,true);
    xmlhttp.send(null);
     
    if (xmlhttp.readyState == 4) {  
       if (xmlhttp.status!=200){ 
   		  xmlhttp.abort();
   		  parent.parent.noRspsCount++;  
       } 
    } 
    
    setBtn(slowscan);
 }
   
 function performChkSel(){
  
	 var currentStatus = document.graph.elements['slowscanClk'].value;
	 slowscan = currentStatus;
	 
	 if (currentStatus != 'ON'){
		 handleSubmit(1);
	 }else{
		 setBtn(slowscan); 
	 }
	 
	 if (parent.parent.isSysLocked()){
		 disableSsvlmitBtn();
	 }
	 
 }
 
 function setBtn(slowscan){
	 if (slowscan == 'ON'){
		 document.graph.elements['startbtn'].disabled=true; 
		 document.graph.elements['stopbtn'].disabled=false;
	 }else{
		 document.graph.elements['stopbtn'].disabled=true; 
		 document.graph.elements['startbtn'].disabled=false; 
	 }
 }
 
 function disableSsvlmitBtn(){
	 document.graph.elements('ssvlmit').disabled=true; 
	 document.graph.elements['submitbtn'].disabled=true; 
 }

 

