/***************************************************************************
//! 
//! posAntGx.js
//! 
//! define variables and functions for Position Antenna
//!
//! author: Fwu
//!
//! created: 8/1/2012
//! last updated: 10/12/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
//***************************************************************************/
 
  function validPosAntParams(){
  
      var az = document.getElementById('az').value;
	  var el = document.getElementById('el').value;
	  var cl = document.getElementById('cl').value;
	  var satlongt = document.getElementById('satlongt').value;
      var freqVal = document.getElementById('freq').value; 
	  var spattern = parent.getSelValue(document.satform.spattern);
	  var radioObjs = document.satform.elements["thrsmode"];  
	  var thrsmode = parent.getClkValue(radioObjs);
	  var thrsoffset,thrsvalue;
	  
	  try{
    	  thrsoffset = document.getElementById('thrsoffset').value;
    	  thrsvalue = document.getElementById('thrsvalue').value;
      }catch(e){
    	  thrsoffset='0';
    	  thrsvalue='0';
  	  } 	  
      if (isNaN(satlongt) || isNaN(freqVal) || isNaN(thrsoffset) || isNaN(thrsvalue)){
	     alert('Satellite longitude, freqency and threshold value should be a number');
		 return false;
	  }		 	 
	  if (satlongt.length==0 ||  satlongt < 0 || satlongt > 180){
	     alert('Valid longitude range is from 0.0 W to 180.0 W and from 0.0 E to 180.0 E');
		 return false;
	  }	  
      if (freqVal != null && freqVal.length >=3){
	  
	      var dtPos = freqVal.indexOf('.');    // baud rate is not required. So, if users do not provide baud rate, just retrieve freq
		  if (dtPos != -1){
			  var baudVal = freqVal.substring(dtPos+1, freqVal.length);
			  freqVal = freqVal.substring(0,dtPos);
		  } 
      }
      if (freqVal < 950 || freqVal > 2150){
	      alert('Freqency is out of range. Valid range is from 950 to 2150');
		  retVal = false;
	  }
	  if (thrsoffset < 0 || thrsoffset > 300){
	        alert('Threshold auto offset is out of range. Valid range is from 0 to 300');
			retVal = false;
	  }
	  if (thrsvalue < 0 || thrsvalue > 3000){
	        alert('Threshold manual value is out of range. Valid range is from 0 to 3000');
			retVal = false;
	  }
	  if (spattern=='SELECT'){
		  alert('Please select a searching pattern');
		  retVal = false;
	  }
	  if (thrsmode != 'ON' && thrsmode != 'OFF' && thrsmode != '0'){
		  alert('Threshold mode radio button does not have correct value'); 
		  return false;  
	  }
   
	  if (az.length==0 || el.length==0 || cl.length==0){
		  alert('Antenna, elevation and crossing should be a number, could not be empty');
		  if (az.length==0){
			  resetAz();
		  }
		  if (el.length==0){
			  resetEl();
		  }
		  if (cl.length==0){
			  resetCl();
		  }

		  return false;
	  }

	  if (isNaN(az) || isNaN(el) || isNaN(cl)){
	     alert('Values of antenna azimuth, elevation and crossing should be a number');
	     if (isNaN(az)){
	    	 resetAz();
	     }
	     if (isNaN(el)){
	    	 resetEl();
	     }
	     if (isNaN(cl)){
	    	 resetCl();
	     }
		 return false;
	  }	
	  
	  if (az < 0 || az > 359.9){
		 alert('Valid azimuth range is from 0 to 359.9 degree'); 	
		 resetAz();
		 return false; 
	  }	 
	  if (el < 0 || el > 90){
		 alert('Valid elevation range is from 0 to 90 degree'); 
		 resetEl();
		 return false; 
	  }	 
	  if (cl < -30 || cl > 30){
		 alert('Valid cross level range is from -30 to 30 degree') ;
		 resetCl();
		 return false; 
	  }	
	  	 
	  return true;
  }
  
  function submitCfgParam(cfgtype){  
	  var type = cfgtype;
	  if (validPosAntParams()){  
		   if (type == 29 || type == 33 || type == 34){
			   isReload = true;
		   }
	       saveData(type); 
	  }else{
	      return false; 
	  }
  }
   
  function saveData(type){
	  var urlParams='type='.concat(type).concat("&").concat(getPosAntParams(type));
	  saveDataCommon(type, urlParams);
  }
  
 function handlePostResponse(type, sTime){
	 
	   if (type==1){
		   
		   goParentShowHideSave(0);
		   enablePage();
		   parent.posAntReload = false; 
		
	   }else{
		   
		   var futdate = new Date();
    	   var curTime = futdate.getTime();
    	   var diff = curTime - sTime;
		   
    	   if (isNaN(diff) || diff < 4000){    // diff could be NaN with https
    		   setTimeout('goParentShowHideSubmit(0)', 4000);
    		   setTimeout('enablePage()', 4050);
    		   //if (type==0){
    		   if (isReload){
    			    parent.posAntReload = true;  
			        setTimeout('window.location.reload(true)', 4500);
			        isReload = false;
			   }else if (type==20){
				    setTimeout('autoTrimResp()', 4000);	
			   }
    	   }else{
    		   goParentShowHideSubmit(0);
    		   enablePage();
    		   //if (type==0){
    		   if (isReload){
    			   parent.posAntReload = true;    
			       setTimeout('window.location.reload(true)', 500);
			       isReload = false;
    		   }else if (type==20){
    			   autoTrimResp()
			   }
    	   } 
	  }
	 
	  setArrowDefault();
	  performDisableSearchPattern();
	   
	  return;
 }
 
  function getPosAntParams(type){
   
      var urlParams='satlongt=';     
 	  var satlongt = document.getElementById('satlongt').value;
	  var freq = document.getElementById('freq').value;
	  var satsphere = parent.getSelValue(document.getElementById('satsphere'));
	  var spattern = parent.getSelValue(document.getElementById('spattern'));
	  var az = document.getElementById('az').value;
	  var el = document.getElementById('el').value;
	  var cl = document.getElementById('cl').value;
	  var satlon = document.getElementById('satlongt').value;
	  var oldsatlon = document.getElementById('oldsatlon').value;
	  var satsphere = parent.getSelValue(document.getElementById('satsphere'));
	  var satsphereOld = document.getElementById('satsphereSel').value;
	  var searching = 'OFF'; 
	  var txmute = 'OFF'; 
	  var tracking = 'OFF';   
	  var retargeting = 'OFF'; 
	  var thrsoffset,thrsvalue,thrsmode;
	  
      try{
    	  thrsoffset = document.getElementById('thrsoffset').value;
    	  thrsvalue = document.getElementById('thrsvalue').value;
    	  thrsmode = parent.getClkValue(document.satform.thrsmode);
      }catch(e){
    	  thrsoffset='0';
    	  thrsvalue='0';
    	  thrsmode='ON'
  	  } 

      if (freq != null && freq.length >=3){
	      var dtPos = freq.indexOf('.');    
		  if (dtPos != -1){
			baud = freq.substring(dtPos+1, freq.length);
			freq = freq.substring(0,dtPos);
		  }
	  }		
	  	  	  
	  if (type == 21){
		  searching = 'ON'; 
	  }else if (type == 23){
		  txmute = 'ON'; 
	  }else if (type == 25){
		  tracking = 'ON'; 
	  }else if (type == 29){
		  retargeting = 'ON'; 
	  }
	  	  
	  callCounter++;
      if (callCounter > 5000){
    	 callCounter = 0;
      }
	   	
	  return urlParams.concat(satlongt).concat('&satsphere=').concat(satsphere)
	  .concat('&freq=').concat(freq).concat('&spattern=').concat(spattern)
	  .concat('&thrsmode=').concat(thrsmode).concat('&thrsoffset=').concat(thrsoffset).concat('&thrsvalue=').concat(thrsvalue)
	  .concat('&az=').concat(az).concat('&el=').concat(el).concat('&cl=').concat(cl).concat('&retargeting=').concat(retargeting)
	  .concat('&tracking=').concat(tracking).concat('&searching=').concat(searching).concat('&txmute=').concat(txmute).concat('&callCounter=').concat(callCounter);  
  }
  
  function performPosAntClkSel(){
   
	 var j=0;
     var radioClk = document.satform.elements["thrsmodeClk"].value;
     var radioObjs = document.satform.elements["thrsmode"];	   
	 parent.markClicked(radioObjs, radioClk);
   
     var sel,dropLstObjs,selectObjId,selectObjSel;
	 var dropLst = new Array("spattern", "satsphere");
	 
     for (j=0; j < dropLst.length; j++){
	   selectObjId=dropLst[j];
	   selectObjSel=dropLst[j].concat('Sel');
       sel = document.satform.elements[selectObjSel].value;
       dropLstObjs = document.satform.elements[selectObjId];	   
       parent.markSelected(dropLstObjs, sel);
     }
     
	 //if (parent.isSysLocked()){
	 //	  disablePage();
	 //}
     
     performDisableSearchPattern();
  }	
  
  function showBtn(){
	  
	 if (!validPosAntParams()){
		 document.getElementById('savebtn').disabled=true;
	     document.getElementById('submitbtn').disabled=true; 	
	 } 
  } 
  
 
	 
  
