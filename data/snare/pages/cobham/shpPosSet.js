/***************************************************************************
//! 
//! shpPosSet.js
//! 
//! define variables and functions for user to set ship position
//!
//! author: Fwu
//!
//! created: 4/13/2012
//! last updated: 4/13/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2012 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
     
  function saveData(){
     
     var url = 'cgi-bin/setShpPosParams'; 
	 var urlParams = getParams();
	 var xmlhttp = parent.getAjaxReqObj();
	 var progSaveLayer = document.getElementById('saveprogress');
	 
	 parent.showHideSave(0, progSaveLayer);
	 disablePage();
	 
     xmlhttp.onreadystatechange=function(){
       if (xmlhttp.readyState==4){
	       if (xmlhttp.status==200){
	    	   
	    	   parent.showHideSave(0, progSaveLayer);
	    	   enablePage();
	    	   
               var errMsg=null;
               try{
            	   errMsg=xmlhttp.responseText; 
               }catch(e){
            	   //
               }
                            
			   if (errMsg != null && errMsg.length > 1){
				   goLogin(errMsg);
			   }else{
				   window.location.reload(true);
			   }
			   
           }else{
    		   xmlhttp.abort();
  	       }
       }
    }

    xmlhttp.open('POST',url,true);
	xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
    xmlhttp.send(urlParams);
    
  }
  
  function validParams(){
  
	  var manualgyro = 0;
	  var shiplong = document.getElementById('shiplong').value;
	  var shiplat = document.getElementById('shiplat').value; 	  
	  var lonLen = shiplong.length;
	  var lonPos = eval(lonLen - 1);
	  var latLen = shiplat.length;
	  var latPos = eval(latLen - 1);
	  var lonLastChar = shiplong.substr(lonPos, 1);
	  var latLastChar = shiplat.substr(latPos, 1);
	  
	  try{
		  manualgyro = document.getElementById('manualgyro').value;
	  }catch(e){
		  manualgyro = 0;
	  }
	 
	  if (isNaN(manualgyro)){
		  alert('Manual heading should be a number'); 
		  return false; 
	  }
	
	  if (manualgyro < 0 || manualgyro > 360){
		  alert('Valid initial heading is from 0 to 360'); 
		  return false; 
	  }
	  
	  if (isNotRightEnd(lonLastChar, 1) || isNotRightEnd(latLastChar, 0) || isNaN(shiplong.substr(0,1)) || isNaN(shiplat.substr(0,1))){
		 alert('Invalid ship longtitude or latitude'); 
	     return false; 
	  }
		  
      return true;
  }
  
  function isNotRightEnd(lastChar, isLon){
	  
	  var endChar = lastChar.toUpperCase();	  
	  
	  if (isLon == 1 && endChar != 'E' && endChar != 'W'){ 			  
		  return true;
	  }else if (isLon == 0 && endChar != 'N' && endChar != 'S'){  
		  return true;
	  }
	  return false;
  }
  
  
  function getParams(){
  
	  var manualgyro = 0;
	  try{
		  manualgyro = document.getElementById('manualgyro').value;
	  }catch(e){
		  manualgyro = 0;
	  }
	  
	  var shiplong = document.getElementById('shiplong').value;
	  var shiplat = document.getElementById('shiplat').value;
	  var urlParams='shplongt='.concat(shiplong).concat('&shplat=').concat(shiplat).concat('&manualgyro=').concat(manualgyro);
	  
	  return urlParams;
	  
  }
  
  function performChkSel(){
  
	  var sel = document.getElementById('gyroSel').value;
	  var dropLstObj = document.shpposform.elements['gyro'];
	  parent.markSelected(dropLstObj, sel);	

	  grayoutGyroType();
	  showManulGyroNmea();
  }
  
  function grayoutGyroType(){
	  document.getElementById("gyro").disabled=true;
  }
  
 

 
  
 