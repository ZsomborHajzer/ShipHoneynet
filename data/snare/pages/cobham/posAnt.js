/***************************************************************************
//! 
//! posAnt.js
//! 
//! define common variables and functions for Position Antenna
//!
//! author: Fwu
//!
//! created: 7/31/2012
//! last updated: 2/2/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
//***************************************************************************/
    
    var reloadTime = 4500;
   function init(){
	   
	   populateAnt();
	   createBandLnb();
	   performSelCheck();
	   getReflector();
	   getSatelliteSearchPattern();
	   showBtn();
	   showPosAntLnb();
	   lockElements();
   }

   function lockElements() {
       if ( Number(document.getElementById('numRefl').value) > 1 ) {
           var radios = document.satform.elements['lnb'];
            if ( radios.length ) {  
                var check = radios[0].getAttribute('data-script');
                if ( parent.getPolType() == 'linear-xpol' ) {
                    radios[0].disabled = true;
                    radios[1].disabled = true;
                }
                else {
                    radios[0].disabled = false;
                    radios[1].disabled = false;
                }
            }
       }
   }

   function performSelCheck(){
	   performClkSel();
	   performPosAntClkSel();
	   performThreshCheck();
	   lockElements();
	   //if (parent.isSysLocked()){
	   //    disablePage();
	   //}
   }
   
   function performThreshCheck()
   {
       var radios = document.satform.elements["thrsmode"];
       
       document.getElementById('thrsvalue').disabled = true;
       if ( radios ) {
           if ( !radios[0].checked ) {
                document.getElementById('thrsvalue').disabled = false;
           }
       }
   }
   
   function validPosAntParams(){
	   
	  var minmax = document.getElementById('minmax').value;
      var az = document.getElementById('az').value;
	  var el = document.getElementById('el').value;
	  var cl = document.getElementById('cl').value;
	  var lpol = document.getElementById('lpolang').value;
	  var cpol = document.getElementById('cpolang').value;
	  var lpolMin,lpolMax,cpolMin,cpolMax,azMin,azMax,elMin,elMax,clMin,clMax;
	  var spairs = minmax.split(',');
	   
	  lpolMin = eval(spairs[0]);	       
	  lpolMax = eval(spairs[1]);		  
	  cpolMin = eval(spairs[2]);		   
	  cpolMax = eval(spairs[3]);		  
	  azMin = eval(spairs[4]);	  
	  azMax = eval(spairs[5]);		  
	  elMin = eval(spairs[6]);		   
	  elMax = eval(spairs[7]);		  
	  clMin = eval(spairs[8]);		   
	  clMax = eval(spairs[9]);	   
		
	  if (az.length==0 || el.length==0 || cl.length==0|| lpol.length==0 || cpol.length==0){
		  alert('Antenna, elevation, crossing and polang should be a number, could not be empty');
		  if (az.length==0){
			  resetAz();
		  }
		  if (el.length==0){
			  resetEl();
		  }
		  if (cl.length==0){
			  resetCl();
		  }
		  if (lpol.length==0){
			  resetLpol();
		  }
		  if (cpol.length==0){
			  resetCpol();
		  }
		  return false;
	  }

	  if (isNaN(az) || isNaN(el) || isNaN(cl) || isNaN(lpol) || isNaN(cpol)){
	     alert('Values of antenna azimuth, elevation, crossing and polang should be a number');
	     if (isNaN(az)){
	    	 resetAz();
	     }
	     if (isNaN(el)){
	    	 resetEl();
	     }
	     if (isNaN(cl)){
	    	 resetCl();
	     }
	     if(isNaN(lpol)){
	    	 resetLpol();
	     }
	     if (isNaN(cpol)){
	    	resetCpol();
	     } 
		 return false;
	  }		
	  
	  if (eval(az) < azMin || eval(az) > azMax){
		 alert('Valid azimuth range is from ' + azMin + ' to ' + azMax + ' degree'); 
		 resetAz();
		 return false; 
	  }	 
	  if (eval(el) < elMin || eval(el) > elMax){
		 alert('Valid elevation range is from ' + elMin + ' to ' + elMax + ' degree'); 
		 resetEl();
		 return false; 
	  }	 
	  if (eval(cl) < clMin || eval(cl) > clMax){
		 alert('Valid cross level range is from ' + clMin + ' to ' + clMax + ' degree'); 
		 resetCl();
		 return false; 
	  }	 
	  if (eval(lpol) < lpolMin || eval(lpol) > lpolMax){
		 alert('Valid targetting linear polang range is from ' + lpolMin + ' to ' + lpolMax + ' degree'); 		
		 resetLpol();		 	 
		 return false; 
	  }
	  
	  if (eval(cpol) < cpolMin || eval(cpol) > cpolMax){
		 alert('Valid targetting circular polang range is from ' + cpolMin + ' to ' + cpolMax + ' degree');  		 
		 resetCpol();
		 return false; 
	  }
	  	 
	  return true;
  }
	  
  function resetLpol(){
	  document.getElementById('lpolang').focus(); 
	  document.getElementById('lpolang').value='';
  }
  
  function resetCpol(){
	  document.getElementById('cpolang').focus(); 
	  document.getElementById('cpolang').value='';
  }
 
  function submitCfgParam(cfgtype){  
	  var type = cfgtype;
	  if (validParams()){		  
		   if ( type == 33 || type == 34 || type == 40 ){
			   isReload = true;
			   reloadTime = 4500;
			   if ( type == 40 ) {
			    reloadTime = 12000;
			   }
		   }		  
	       saveData(type); 	    
	  }else{
	      return false; 
	  }
  }
  
  function saveData(type){	  
	  var urlParams='type='.concat(type).concat('&').concat(getParams()).concat("&").concat(getPosAntParams(type));
	  saveDataCommon(type, urlParams);
  }
  
  function getPosAntParams(type){
   
      var urlParams='az=';
	  var az = document.getElementById('az').value;
	  var el = document.getElementById('el').value;
	  var cl = document.getElementById('cl').value;
	  var lpolang = document.getElementById('lpolang').value;
	  var cpolang = document.getElementById('cpolang').value;
	  var satlon = document.getElementById('satlongt').value;
	  var oldsatlon = document.getElementById('oldsatlon').value;
	  var satsphere = parent.getSelValue(document.getElementById('satsphere'));
	  var satsphereOld = document.getElementById('satsphereSel').value;
	  var searching = 'OFF'; 
	  var txmute = 'OFF'; 
	  var tracking = 'OFF'; 
	  var retargeting = 'OFF'; 
			  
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
	  
	  return urlParams.concat(az).concat('&el=').concat(el).concat('&cl=').concat(cl)
	  .concat('&lpolang=').concat(lpolang).concat('&cpolang=').concat(cpolang).concat('&retargeting=').concat(retargeting)
	  .concat('&tracking=').concat(tracking).concat('&searching=').concat(searching).concat('&txmute=').concat(txmute).concat('&callCounter=').concat(callCounter);  
  }
  
  
  function performPosAntClkSel(){
   
     var i=0;
	 var j=0;
     var radioClk,radioObjs,radioObjId,radioObjClk;
     var radioLst = new Array("selant","thrsmode","lnb");
     
     for (i=0; i < radioLst.length; i++){
	   radioObjId=radioLst[i];
	   radioObjClk=radioLst[i].concat('Clk');
       radioClk = document.satform.elements[radioObjClk].value;
       radioObjs = document.satform.elements[radioObjId];	   
	   parent.markClicked(radioObjs, radioClk);
     }
	
     var sel,dropLstObjs,selectObjId,selectObjSel;
	 var dropLst = new Array("txpol", "band", "spattern", "satsphere");
	 
     for (j=0; j < dropLst.length; j++){
	   selectObjId=dropLst[j];
	   selectObjSel=dropLst[j].concat('Sel');
       sel = document.satform.elements[selectObjSel].value;
       dropLstObjs = document.satform.elements[selectObjId];	   
       parent.markSelected(dropLstObjs, sel);
     }
     
     setGrayout(); 
  }	
  
  function handlePostResponse(type, sTime){
		 	  
	   if (type==1){
		   
		   goParentShowHideSave(0);
		   enablePage();
		   lockElements();
		   performThreshCheck();
		   setGrayout();
		   showPosAntLnb();
		   parent.posAntReload = false; 
		
	   }else{
		   
		   var futdate = new Date();
	   	   var curTime = futdate.getTime();
	   	   var diff = curTime - sTime;
	   	  
	   	   var change_reflector = false;
	   	 
	   	   if ( reloadTime > 4500 ) {
	           change_reflector = true;
	           
	           reloadTime = 4500;
	       } 
			   
	   	    if (isNaN(diff) || diff < 4000){    // diff could be NaN with https
	   		   setTimeout('goParentShowHideSubmit(0)', 1000);
	   		   setTimeout('enablePage();performThreshCheck();', reloadTime-10);
	   		   setTimeout('setGrayout()', (reloadTime-50));		 
   		       if (isReload){
   			       parent.posAntReload = true; 
			       setTimeout(
			            function() { 
			                window.location.reload(true); 
	                    
	                        if ( change_reflector ) {
	                            var selant = '';
	                            var selected = parent.getClkValue(document.satform.selant);
	                            var tries = 0;
	                            while ( selant != selected && tries++ < 10 ) {
	                                parent.reqCount++;
                                    var statusValues = parent.getStatus();
                                    var poltype_val;
                                    if ( statusValues ) {
                                        var rfstart = statusValues.indexOf('rf=');
                                        if ( rfstart != -1 ) {
                                            var rfend = statusValues.indexOf(';', rfstart);
                                            if ( rfend != -1 ) {
                                                selant = statusValues.substring(rfstart+3, rfend);
                                            }
                                        }
                                        var polpos = statusValues.indexOf('poltype=');
                                        if ( polpos != -1 ) {
                                            var end = statusValues.indexOf(';', polpos);
                                            
                                            poltype_val = statusValues.substring(polpos+8, end);
                                            if ( poltype_val ) {
                                                parent.setPolType(poltype_val); 
			                                    parent.statuVals = statusValues; 
                                                lockElements();
                                            }
                                        }
                                    }
                                }
			                }
			                lockElements(); 
			                }, reloadTime);
			       isReload = false;
			   }else if (type==20){
				   setTimeout('autoTrimResp()', 4000);	
			   }
	   	   }else{
	   		   goParentShowHideSubmit(0);
	   		   enablePage();
	   		   lockElements();
	   		   performThreshCheck();
	   		   setGrayout(); 	
	   		   showPosAntLnb();
	   		   if (isReload){
	   			   parent.posAntReload = true;    
				   setTimeout(function() { window.location.reload(true); lockElements(); }, 500);
				   isReload = false;
	   		   }else if (type==20){
	   			   autoTrimResp()
			   }
	   	   } 
	  }
	 
	  setArrowDefault();
	  performThreshCheck();
	   
	  return;
}

function setGrayout(){
  grayoutSecRefl();
  grayoutPolTarget();
  showPosAntLnb();
  performDisableSearchPattern();
}
  
 function grayoutPolTarget(){
		 
	 var poldriveClk = document.getElementById('poldriveClk').value;        
	 
     if (poldriveClk=='AUTO'){
    	 
         document.getElementById('cpolang').disabled=true;    
    	 document.getElementById('lpolang').disabled=true;
    	 	    	 
     }else if (poldriveClk=='MANUAL'){
    	 
    	 if (parent.getPolType() == 'linear'){
    		 document.getElementById('cpolang').disabled=true;    
    	 }else if (parent.getPolType() == 'circular-selectable'){
    		 document.getElementById('lpolang').disabled=true;
         }else if (parent.getPolType() == 'circular-fixed'){
		     document.getElementById('lpolang').disabled=true;
		     document.getElementById('cpolang').disabled=true; 
         }else if (parent.getPolType() == 'linear-circular'){
		     document.getElementById('lpolang').disabled=false;
		     document.getElementById('cpolang').disabled=false; 
		 }else if (parent.getPolType() == 'linear-xpol'){
		     document.getElementById('lpolang').disabled=true;
		     document.getElementById('cpolang').disabled=true; 
		 }
    	 
    	 document.getElementById('skew').disabled=true; 
//    	 document.getElementById('txpol').disabled=true;
     }
  }  
 
 function showBtn(){ 
	 if (!validParams() || !validPosAntParams()){
	    document.getElementById('savebtn').disabled=true;
     } 
  } 
 
 function getParams(){
	  
      var urlParams='satname=';
      var satname = document.getElementById('satname').value;
	  var satlongt = document.getElementById('satlongt').value;
	  var freq = document.getElementById('freq').value;
	  var baud = '000';
	  var skew = document.getElementById('skew').value;
	  var satsphere = parent.getSelValue(document.getElementById('satsphere'));
	  var txpol = parent.getSelValue(document.getElementById('txpol'));
	  var band = parent.getSelValue(document.getElementById('band'));
	  var spattern = parent.getSelValue(document.getElementById('spattern'));
	  var lnb = parent.getClkValue(document.satform.lnb);
	  var selant = parent.getClkValue(document.satform.selant);
	  var thrsoffset,thrsvalue,thrsmode;
	  
     try{
   	  	thrsoffset = document.getElementById('thrsoffset').value;
   	  	thrsvalue = document.getElementById('thrsvalue').value;
   	  	thrsmode = parent.parent.getClkValue(document.satform.thrsmode);
     }catch(e){
	      //Ok if threshold mode like in Edit Satellite page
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
	  
	  return urlParams.concat(satname).concat('&satlongt=').concat(satlongt).concat('&satsphere=').concat(satsphere)
	  .concat('&freq=').concat(freq).concat('&baud=').concat(baud).concat('&txpol=').concat(txpol).concat('&skew=').concat(skew)
	  .concat('&band=').concat(band).concat('&lnb=').concat(lnb).concat('&selant=').concat(selant).concat('&spattern=').concat(spattern)
	  .concat('&thrsmode=').concat(thrsmode).concat('&thrsoffset=').concat(thrsoffset).concat('&thrsvalue=').concat(thrsvalue);
 
 }
  
 function validParams(){

	 var retVal = true;
	 var baudVal = '000';
	 var satlongt = document.getElementById('satlongt').value;
     var freqVal = document.getElementById('freq').value; 
	 var skew = document.getElementById('skew').value;  
	 var spattern = parent.getSelValue(document.satform.spattern);
	 var txpol = parent.getSelValue(document.satform.txpol);
	 var band = parent.getSelValue(document.satform.band);
	 var selant,lnb,thrsmode;
	    
     var radioLst = new Array("selant","lnb","thrsmode");
     var radioClk,radioObjs;
     var i = 0;
     
     for (i=0; i < radioLst.length; i++){
     
	        var radioObjId = radioLst[i];
	        radioObjs = document.satform.elements[radioObjId]; 
	        
	        if (radioObjId == 'selant'){
	        	selant = parent.parent.getClkValue(radioObjs);
	        }else if (radioObjId == 'lnb'){
	        	lnb = parent.parent.getClkValue(radioObjs);
	        }else if (radioObjId == 'thrsmode'){
	        	thrsmode = parent.parent.getClkValue(radioObjs);
	        }
	  }
	  
	  
	  var thrsoffset,thrsvalue;
	  try{
		  thrsoffset = document.getElementById('thrsoffset').value;
		  thrsvalue = document.getElementById('thrsvalue').value;
     }catch(e){
	      //Ok if threshold mode like in Edit Satellite page
   	  	thrsoffset='0';
   	  	thrsvalue='0';
 	 } 
	 	  		  
     if (isNaN(satlongt) || isNaN(freqVal) || isNaN(thrsoffset) || isNaN(thrsvalue) || isNaN(skew)){
	     alert('Satellite longitude, freqency, skew, threshold value should be a number');
		 return false;
	 }		 
			 
	 if (satlongt.length==0 ||  satlongt < 0 || satlongt > 180){
	     alert('Valid longitude range is from 0.0 W to 180.0 W and from 0.0 E to 180.0 E');
		 return false;
	 }	 
			 
     if (freqVal != null && freqVal.length >=3){
	  
	      var dtPos = freqVal.indexOf('.');    // baud rate is not required. So, if users do not provide baudrate, just retrieve freq
		  if (dtPos != -1){
			  baudVal = freqVal.substring(dtPos+1, freqVal.length);
			  freqVal = freqVal.substring(0,dtPos);
		  } 
     }
     
     if (freqVal < 700 || freqVal > 2350){
	      alert('Freqency is out of range. Valid range is from 700 to 2350');
		  retVal = false;
	  }
	 
     if (skew < - 90 || skew > 90){
	        alert('Skew is out of range. Valid range is from -90 to 90');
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
	  if (txpol=='SELECT'){
		  alert('Please select a Tx Polarity');
		  retVal = false;
	  }
	  if (band=='SELECT'){
		  alert('Please select a band');
		  retVal = false;
	  }
	  if (selant != 'PRIMARY_REFLECTOR' && selant != 'SECONDARY_REFLECTOR'){
		  alert('Reflector radio button does not have correct value'); 
		  return false;  
	  }
	  if (lnb != 'XPOL' && lnb != 'COPOL'){
		  alert('Lnb radio button does not have correct value'); 
		  return false;  
	  }
	  if (thrsmode != 'ON' && thrsmode != 'OFF' && thrsmode != '0'){
		  alert('Threshold mode radio button does not have correct value'); 
		  return false;  
	  }
	  
     return retVal;
}
 
function performClkSel(){
	  
    var i=0;
	var j=0;
    var radioClk,radioObjs;
    var radioLst = new Array("selant", "lnb");
   	 
    for (i=0; i < radioLst.length; i++){
	   var radioObjId=radioLst[i];
	   var radioObjClk=radioLst[i].concat('Clk');
       radioClk = document.satform.elements[radioObjClk].value;
       radioObjs = document.satform.elements[radioObjId];	   
       parent.markClicked(radioObjs, radioClk);
    }
    
    try{
   	    radioClk = document.satform.elements["thrsmodeClk"].value;
        radioObjs = document.satform.elements["thrsmode"];	  
    }catch(e){
	     //Ok if threshold mode like in Edit Satellite page
	 } 
    
	 if (radioObjs != null && radioClk != null){
		 parent.markClicked(radioObjs, radioClk);
	 }
    
    var sel,dropLstObjs,selectObjId,selectObjSel;
	var dropLst = new Array("txpol", "band", "spattern", "satsphere");
    
    for (j=0; j < dropLst.length; j++){
	   selectObjId=dropLst[j];
	   selectObjSel=dropLst[j].concat('Sel');
       sel = document.satform.elements[selectObjSel].value;
       dropLstObjs = document.satform.elements[selectObjId];
       parent.markSelected(dropLstObjs, sel);
    }
	 
    grayoutSecRefl();
    performDisableSearchPattern();
 }	

 function showPosAntLnb(){   
	var radioObj = document.satform.elements["lnb"];
	var selTxObj = document.satform.elements["txpol"];
	
	if (parent.getPolType() == 'circular-fixed'){	
		radioObj[0].disabled = true;
		radioObj[1].disabled = true;
		selTxObj.disabled = true;
	}else if (parent.getPolType() == 'circular-selectable'){	
		radioObj[0].disabled = true;
		radioObj[1].disabled = true;
		selTxObj.disabled = false;
	}else if (parent.getPolType() == 'linear-xpol'){	
		radioObj[0].disabled = false;
		radioObj[1].disabled = true;
		selTxObj.disabled = false;
	}else{    // linear or linear-circular	
		radioObj[0].disabled = false;
		radioObj[1].disabled = false;
		selTxObj.disabled = false;
	}
 }
 
function getReflector(){
 
  var selant = parent.getClkValue(document.satform.selant);
  var url='cgi-bin/getSysPriSecParams?reflectorSel='.concat(selant);
  var xmlhttp = parent.getAjaxReqObj();
  
  xmlhttp.open('GET',url.replace(/\0+$/,''),false);    
  try{
    xmlhttp.send(null);
  }catch(e){
    //
  }
}


function getSatelliteSearchPattern() {
  var searchpatternID = 'spattern';
  var url = "cgi-bin/getSysStatus";
  var xmlhttp;
    
  if ( window.XMLHttpRequest ) {
    xmlhttp = new XMLHttpRequest();
  }
  else if ( window.ActiveXObject ) {
    xmlhttp = new ActiveXObject("Microsoft.XMLHTTP");
  }
    
  xmlhttp.onreadystatechange = function() {
    if ( xmlhttp.readyState == 4 && xmlhttp.status == 200 ) {
      if ( xmlhttp.responseText ) {
        var response = xmlhttp.responseText;
        var select   = document.getElementById(searchpatternID);
        var options  = select.options;
        var searchPatternStart = response.indexOf('sptn=');
      
        var i = searchPatternStart + 3;
        for(; i < response.length && response[i] != ';'; i++) {}
                
        var srchPat = response.substring(searchPatternStart + 5, i).trim();

        for(var j =0; j < options.length; j++) {
          if ( options[j].value == srchPat ) {
            if ( options[j].selected !== undefined ) {
              options[j].selected = true;
            }
            else {
              select.selectedIndex = j;
            }
            break;
          }
        }
      }  
    }
  };
    
  xmlhttp.open('GET', url, true);
  xmlhttp.send();
}


function submitSecondary() {
    var secondary = document.satform.elements['selant'];
    var numrefl = document.getElementById('numRefl');
    if ( secondary ) {
        if ( numrefl.value > 1 ) {
            submitCfgParam(40);
        }
        else {
            secondary[0].checked = true;
        }
    }
}