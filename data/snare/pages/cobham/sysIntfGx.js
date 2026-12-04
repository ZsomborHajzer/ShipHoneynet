/***************************************************************************
//! 
//! sysIntfGx.js
//! 
//! define variables and functions for Communication Interfaces
//!
//! author: Fwu
//!
//! created: 8/1/2012
//! last updated: 5/15/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
     
 function saveData(){
	  
	 var url='cgi-bin/setPortParams'; 
     var urlParams=getParams();
 	 var xmlhttp = parent.getAjaxReqObj();
     
     if (!parent.serverAlive){	
	     alert(parent.serverDnMsg); 
	     return false;
     }   
	 
     var progLayer = document.getElementById('saveprogress');
     parent.showHideSave(0, progLayer);
     disablePage();
	 	 
     xmlhttp.onreadystatechange=function(){
       if (xmlhttp.readyState==4){
	       if (xmlhttp.status==200){
	    	   
	    	   parent.showHideSave(0, progLayer);
	    	   enablePage();
	    	   
               var errMsg = null;             
               try{
            	   errMsg = parent.trimLeadingBlankElements(xmlhttp.responseText); 
               }catch(e){
            	   //
               }
               
			   if (errMsg != null && errMsg.length > 1){
				   if (errMsg.indexOf('Communication errors') != -1){
					   alert(errMsg);
					   window.location.reload(true);
				   }else{
					   parent.goLogin(errMsg);
				   }						   
			   }
			   
           }else{
    		   xmlhttp.abort();
    		   parent.showHideSave(0, progLayer);
    		   enablePage();
  	       }
       }
    }

    xmlhttp.open('POST',url,true);
	xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
    xmlhttp.send(urlParams); 
  }
  
  function validParams(){
  
	  var httpport = document.getElementById('httpport').value;
	  var httpsport = document.getElementById('httpsport').value;
	  var tcpport2 = document.getElementById('tcpport2').value;
	  var alarm1c = document.getElementById('alarm1c').value;
	  var alarm2c = document.getElementById('alarm2c').value;
	  var manualgyro = 0;
	  
	  try{
		  manualgyro = document.getElementById('manualgyro').value;
	  }catch(e){
		  manualgyro = 0;
	  }
	  
	  var shplongt = document.getElementById('shplongt').value;
	  var shplat = document.getElementById('shplat').value;
	  var lonLen = shplongt.length;
	  var lonPos = eval(lonLen - 1);
	  var latLen = shplat.length;
	  var latPos = eval(latLen - 1);
	  var lonLastChar = shplongt.substr(lonPos, 1);
	  var latLastChar = shplat.substr(latPos, 1);
	
	  var invalidinput = false;
	  var userkeyin = new Array("httpport","httpsport","tcpport2");
	  for (i=0; i < userkeyin.length; i++){
	      var tmpVal = document.getElementById(userkeyin[i]).value;
    	  if (isNaN(tmpVal)){
			    invalidinput = true;
			    break;
    	   }
	  }
	  
	  if (isNaN(manualgyro)){
		  alert('Manual heading should be a number'); 
		  return false; 
	  }
	
	  if ((httpport < 0 || httpport > 65535) 
	     || (httpsport < 0 || httpsport > 65535) 
		 || (tcpport2 < 0 || tcpport2 > 65535)){
		 alert('Valid port range is from 0 to 65535');
		 return false; 
	  }	 
		 
	  if (manualgyro < 0 || manualgyro > 360){
		  alert('Valid initial heading is from 0 to 360'); 
		  return false; 
	  }
	  
	  if (isNotRightEnd(lonLastChar, 1) || isNotRightEnd(latLastChar, 0) || isNaN(shplongt.substr(0,1)) || isNaN(shplat.substr(0,1))){
		 alert('Invalid ship longtitude or latitude'); 
	     return false; 
	  }
	  
	  var chkBoxs = new Array("alarm1e","alarm2e");	
	  var chkObj;
	  var clkVal='OFF';
	  var alarm1e,alarm2e;
	  
	  for (i=0; i < chkBoxs.length; i++){
		  
		   chkObj = document.intcfgform.elements[chkBoxs[i]];
	       if (chkObj.checked){
	    	  clkVal = 'ON';
	       }else{
	    	  clkVal = 'OFF';
	       }
	      
		   if (chkBoxs[i] == 'alarm1e'){
			   alarm1e = clkVal;
		   }else if (chkBoxs[i] == 'alarm2e'){
			   alarm2e = clkVal;
		   }      
	  }
	  
	  
	  if (!validAlarmErrorCode(alarm1e, alarm1c, alarm2e, alarm2c)){
		  return false; 
	  }
	   
      return true;
  }
 
  function getParams(){
  
	  var httpport = document.getElementById('httpport').value;
	  var httpsport = document.getElementById('httpsport').value;
	  var tcpport2 = document.getElementById('tcpport2').value;
	  var shplongt = document.getElementById('shplongt').value;
	  var shplat = document.getElementById('shplat').value;
	  var alarm1c = document.getElementById('alarm1c').value;
	  var alarm2c = document.getElementById('alarm2c').value;
	  var manualgyro = 0;
	  
	  try{
		  manualgyro = document.getElementById('manualgyro').value;
	  }catch(e){
		  manualgyro = 0;
	  }
	  	  
	  var httpe,httpse,nmea,hdgid,gyro;
	  var chkBoxs = new Array("httpe", "httpse","alarm1e","alarm2e");	
	  var chkObj;
	  var clkVal='OFF';
	  
	  for (i=0; i < chkBoxs.length; i++){
		  
		   chkObj = document.intcfgform.elements[chkBoxs[i]];
	       if (chkObj.checked){
	    	  clkVal = 'ON';
	       }else{
	    	  clkVal = 'OFF';
	       }
	      
		   if (chkBoxs[i] == 'httpe'){
			   httpe = clkVal;
		   }else if (chkBoxs[i] == 'httpse'){
			   httpse = clkVal;
		   }else if (chkBoxs[i] == 'alarm1e'){
			   alarm1e = clkVal;
		   }else if (chkBoxs[i] == 'alarm2e'){
			   alarm2e = clkVal;
		   }           
	  }
	  
	  var dropLst = new Array( "nmea","gyro","hdgid");
      var sel,dropLstObjs,selectObjId,selectObjSel;
	  var j = 0;
	  
      for (j=0; j < dropLst.length; j++){
 	 
     	   selectObjId = dropLst[j];
     	   selectObjSel = dropLst[j].concat('Sel');
           sel = document.intcfgform.elements[selectObjSel].value;
           dropLstObjs = document.intcfgform.elements[selectObjId]; 
     	   
     	   if (selectObjId == 'nmea'){
  		   	    nmea = parent.getSelValue(dropLstObjs, sel);
    	   }else if (selectObjId == 'gyro'){
  		   	    gyro = parent.getSelValue(dropLstObjs, sel);
       	   }else if (selectObjId == 'hdgid'){
 		   	    hdgid = parent.getSelValue(dropLstObjs, sel);   
           }
      }
     
      if (alarm1c != null && alarm1c.indexOf(' ') != -1){
    	  alarm1c = alarm1c.replace(' ',',');
      }
      
      if (alarm2c != null && alarm2c.indexOf(' ') != -1){
    	  alarm2c = alarm2c.replace(' ',',');
      }
      
      if (alarm1e == 'OFF'){
    	  alarm1c = '';
      }
      
      if (alarm2e == 'OFF'){
    	  alarm2c = '';
      }
      
	  var urlParams='tcpport2='.concat(tcpport2).concat('&httpport=').concat(httpport)
	  .concat('&httpsport=').concat(httpsport).concat('&httpe=').concat(httpe).concat('&httpse=').concat(httpse)
	  .concat('&hdgid=').concat(hdgid).concat('&shplongt=').concat(shplongt).concat('&shplat=').concat(shplat)
	  .concat('&nmea=').concat(nmea).concat('&gyro=').concat(gyro).concat('&manualgyro=').concat(manualgyro)
	  .concat('&alarm1e=').concat(alarm1e).concat('&alarm2e=').concat(alarm2e).concat('&alarm1c=').concat(alarm1c).concat('&alarm2c=').concat(alarm2c);

	  return urlParams;
	  
  }
  
  function performChkSel(){
  
	  var httpe = document.getElementById('httpe');
	  var httpse = document.getElementById('httpse');
	  var chkBoxs = new Array("httpe", "httpse","alarm1e","alarm2e");		
	  var chkObj,tcpPortId;
	  var posHttp = -1;
	  var posTcp = -1;
	  var tcpIndex="0";

	  for (i=0; i < chkBoxs.length; i++){
	  
		  chkObj = document.intcfgform.elements[chkBoxs[i]];
		  posTcp = chkBoxs[i].indexOf('tcpe');
		  tcpIndex = chkBoxs[i].substring(chkBoxs[i].length-1,chkBoxs[i].length);	
		 
	      if (chkObj.value == 'ON'){
	    	  
	    	  chkObj.checked = true;
	    	  
	      }else if(!chkObj.checked){
		  
			  posHttp = chkBoxs[i].indexOf('http');
		 
			  if (posTcp != -1){
			  	 tcpPortId= chkBoxs[i].substring(0, 3).concat('port').concat(tcpIndex); 
			     document.getElementById(tcpPortId).disabled=true;
			  }else if (posHttp != -1){
		         tcpPortId= chkBoxs[i].substring(0, chkBoxs[i].length-1).concat('port');
				 document.getElementById(tcpPortId).disabled = true;  
			  }
			  
			 if (chkBoxs[i] == 'alarm1e'){
				 document.getElementById('alarm1c').disabled = true;  
			 }
			 
			 if (chkBoxs[i] == 'alarm2e'){
				 document.getElementById('alarm2c').disabled = true;  
			 }
		  } 	      	      
	 }
	  
	 var selDropLst = new Array( "nmea","gyro");
	 var sel,dropLstObj;
	 
	 for (i=0; i < selDropLst.length; i++){
	      sel = document.getElementById(selDropLst[i].concat('Sel')).value;
		  dropLstObj = document.intcfgform.elements[selDropLst[i]];
	      parent.markSelected(dropLstObj, sel);	
	 }
	 
	 showManulGyroNmea();
	 
	 if (parent.isSysLocked()){
		 disablePage();
	 }
 }

 function performNmeaChkSel(){
	 var sel = document.getElementById('hdgidSel').value;
     var dropLstObj = document.intcfgform.elements["hdgid"];
     parent.markSelected(dropLstObj, sel);	 
 }