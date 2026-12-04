/***************************************************************************
//! 
//! sysCfg.js
//! 
//! define variables and functions for System Configuration
//!
//! author: Fwu
//!
//! created: 4/6/2011
//! last updated: 5/29/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

  function validParams(){
    
	  var motorel = document.getElementById('motorel').value;
	  var motorcl = document.getElementById('motorcl').value;
	  var motoraz = document.getElementById('motoraz').value;
	  var ssvlmit = document.getElementById('ssvlmit').value;
	  var numrefl = document.getElementById('numrefl').value;
	  var tmp;
	  var invalidNum = false;
	  var userkeyin = new Array("motorel","motorcl","motoraz","ssvlmit","numrefl");
	
	  validCommonParams();
	  
	  for (i=0; i < userkeyin.length; i++){
    	  tmp = document.getElementById(userkeyin[i]).value;
    	  if (isNaN(tmp)){
			   invalidNum = true;
			   break;
    	  }
      }
	  if (invalidNum){
	       alert('Azimuth, elevation, crossing, slow scan vlimt and number of relfector should be a number'); 
    	   return false; 
	  }
	  if ((motorel < 0 || motorel > 10) || (motorcl < 0 || motorcl > 10) || (motoraz < 0 || motoraz > 10)){
		 alert('Valid azimuth, elevation and crosssing range of motor gain is from 0 to  to 10'); 
		 return false; 
	  }
	  if (ssvlmit < 0.1 || ssvlmit > 9.9){
		 alert('Valid range of slow scan vlimit is from 0.1 to  to 9.9'); 
		 return false; 
	  }	
	  if (numrefl < 1 || numrefl > 2){
		 alert('Valid number of reflector range is from 1 to  to 2'); 
		 return false; 
	  }	 		 				 		 		 
	    	
	  
      return true;
  }
  
  function getParams(){
    
	  var ssvlmit = document.getElementById('ssvlmit').value;
	  var numrefl = document.getElementById('numrefl').value;
      var motorel = document.getElementById('motorel').value;
	  var motorcl = document.getElementById('motorcl').value;
	  var motoraz = document.getElementById('motoraz').value;
	  var driveel,drivecl,driveaz,stepreso,dsrefaz,dsrefel,dsrefcl;
	 
	  var radioLst = new Array("driveel","drivecl","driveaz","dsrefaz","dsrefel","dsrefcl");
      var radioClk,radioObjs,radioObjId,radioObjClk;
	  var  i = 0;
	  
      for (i=0; i < radioLst.length; i++){
	  
	  	    radioObjId = radioLst[i];
	  	    radioObjClk = radioLst[i].concat('Clk');
	        radioClk = document.sysform.elements[radioObjClk].value;
	        radioObjs = document.sysform.elements[radioObjId]; 
	  	 
	        if (radioObjId == 'driveel'){
	          	  driveel = parent.getClkValue(radioObjs, radioClk);	  
	        }else if (radioObjId == 'drivecl'){
	          	  drivecl = parent.getClkValue(radioObjs, radioClk);
	        }else if (radioObjId == 'driveaz'){
	          	  driveaz = parent.getClkValue(radioObjs, radioClk);
	        }else if (radioObjId == 'dsrefaz'){
	        	dsrefaz = parent.getClkValue(radioObjs, radioClk);
	        }else if (radioObjId == 'dsrefel'){
	        	dsrefel = parent.getClkValue(radioObjs, radioClk);
	        }else if (radioObjId == 'dsrefcl'){
	        	dsrefcl = parent.getClkValue(radioObjs, radioClk);  	  
	        }
      }
     	   
	  var commonParams = getCommonParams();
	  var additionalParams='&ssvlmit='.concat(ssvlmit).concat('&numrefl=').concat(numrefl)
	  .concat('&motorel=').concat(motorel).concat('&motorcl=').concat(motorcl).concat('&motoraz=').concat(motoraz)
	  .concat('&driveel=').concat(driveel).concat('&drivecl=').concat(drivecl).concat('&driveaz=').concat(driveaz)
	  .concat('&dsrefel=').concat(dsrefel).concat('&dsrefaz=').concat(dsrefaz).concat('&dsrefcl=').concat(dsrefcl);
	   	  	  
	  return commonParams.concat(additionalParams);
  }
  
  function disableAdvancedSetting(){
	  
	document.forms[0].elements["antmodel"].disabled=true; 
	document.forms[0].elements["ssvlmit"].disabled=true; 
	document.forms[0].elements["numrefl"].disabled=true; 
	document.forms[0].elements["motorel"].disabled=true; 
	document.forms[0].elements["motorcl"].disabled=true; 
	document.forms[0].elements["motoraz"].disabled=true; 
	
	document.forms[0].driveel[0].disabled=true; 
	document.forms[0].driveel[1].disabled=true;
	document.forms[0].drivecl[0].disabled=true; 
	document.forms[0].drivecl[1].disabled=true; 
	document.forms[0].driveaz[0].disabled=true; 
	document.forms[0].driveaz[1].disabled=true; 
	document.forms[0].dsrefaz[0].disabled=true;
	document.forms[0].dsrefaz[1].disabled=true;
	document.forms[0].dsrefel[0].disabled=true;
	document.forms[0].dsrefel[1].disabled=true;
	document.forms[0].dsrefcl[0].disabled=true;
	document.forms[0].dsrefcl[1].disabled=true;
		  
  }
  
  function performClkSel(){
  
    var radioLst = new Array("driveel","drivecl","driveaz","satrefmode","aslsearchfail","aslreset","dsrefaz","dsrefel","dsrefcl");
    var radioClk,radioObjs,radioObjId,radioObjClk;
   
    for (i=0; i < radioLst.length; i++){
		   radioObjId = radioLst[i];
		   radioObjClk = radioLst[i].concat('Clk');
	       radioClk = document.sysform.elements[radioObjClk].value;    
	       
	       //To users, except OFF, everything else (ON, ACTIVE, INACTIVE) FOR SatRef is ON
	       if (radioObjClk == 'satrefmodeClk' && radioClk != 'OFF'){
	    	   radioClk = 'ON'; 
	       }
	       
	       radioObjs = document.sysform.elements[radioObjId]; 
	       parent.markClicked(radioObjs, radioClk);
     }
  
     performDisables();
  }