/***************************************************************************
//! 
//! sysPriSecCommon.js
//! 
//! define variables and functions for Reflector Configuration
//!
//! author: Fwu
//!
//! created: 8/1/2012
//! last updated: 6/18/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
  
  function validCommonParams(){
  
      var trimel = document.getElementById('trimel').value;
      var trimcl = document.getElementById('trimcl').value;
	  var trimaz = document.getElementById('trimaz').value;
      var dsaz = document.getElementById('dsaz').value;
	  var dsel = document.getElementById('dsel').value;
	  var dscl = document.getElementById('dscl').value;
	  var dsphase = document.getElementById('dsphase').value;
	  var srchinc = document.getElementById('srchinc').value;
	  var srchlimit = document.getElementById('srchlimit').value;
	  var srchdelay = document.getElementById('srchdelay').value;
	  var srchinclimit = document.getElementById('srchinclimit').value;
	  var tmp;
	  var invalidNum = false;
	  var userkeyin = new Array("trimel","trimcl","trimaz","srchinc","srchlimit","srchdelay","srchinclimit");
	  for (i=0; i < userkeyin.length; i++){
    	  tmp = document.getElementById(userkeyin[i]).value;
    	  if (isNaN(tmp)){
			   invalidNum = true;
			   break;
    	  }
      }
	  
	  if (invalidNum){
	     alert('Azimuth, elevation, crossing and phase of dish scan should be a number. Increment, limit, delay, scan rate and incline limit of saerch should be a number.'); 
		 return false;
	  }
	  if (trimaz < -180 || trimaz > 180){
		 alert('Valid range of trim azimuth is from -180 to  to 180 degree'); 
		 return false; 
	  }
	  if (trimel < -180 || trimel > 180){
		 alert('Valid range of trim elevation is from -30 to  to 30 degree'); 
		 return false; 
	  }
	  if (trimcl < -180 || trimcl > 180){
		 alert('Valid range of trim crossing is from -30 to  to 30 degree'); 
		 return false; 
	  }
	  if ((dsaz < 0 || dsaz > 100) || (dsel < -0 || dsel > 100) || (dscl < -0 || dscl > 100)){
		 alert('Valid azimuth, elevation and crosssing range of dish scan is from 0 to  to 100'); 
		 return false; 
	  }
	  if (dsphase < -90 || dsphase > 150){
		 alert('Valid dish scan phase range is from -90 to 90 degree'); 
		 return false; 
	  }	  
	  if (srchinc < 0.1 || srchinc > 10){
		 alert('Valid range of search increment is from 0.1 to 10 degree') ;
		 return false; 
	  }	 
	  if (srchlimit < 1 || srchlimit > 20){
		 alert('Valid range of search limit is from 1.0 to 20 degree') ;
		 return false; 
	  }	 
	  if (srchinc > srchlimit){
		 alert('Search increment should not be greater than limit') ;
		 return false; 
	  }	 
	  if (srchdelay < 0 || srchdelay > 200){
		 alert('Valid range of search delay is from 0 to 200 second') ;
		 return false; 
	  }	
	  if (srchinclimit < 2 || srchinclimit > 40){
		 alert('Valid range of search incline limit is from 2 to 40 degree') ;
		 return false; 
	  }	
	   
      return true;
  }

  function getCommonParams(){
  
	  var trimel = document.getElementById('trimel').value;
	  var trimcl = document.getElementById('trimcl').value;
	  var trimaz = document.getElementById('trimaz').value;
	  var dsaz = document.getElementById('dsaz').value;
	  var dsel = document.getElementById('dsel').value;
	  var dscl = document.getElementById('dscl').value;
	  var dsphase = document.getElementById('dsphase').value;    
	  var srchinc = document.getElementById('srchinc').value;
	  var srchlimit = document.getElementById('srchlimit').value;
	  var srchdelay = document.getElementById('srchdelay').value;
	  var srchinclimit = document.getElementById('srchinclimit').value;
      var srchmode,dsmode; 
      var radioLst = new Array("srchmode", "dsmode");
      var radioClk,radioObjs,radioObjId,radioObjClk;
      var  i = 0;
      
      for (i=0; i < radioLst.length; i++){
	  
  	    radioObjId = radioLst[i];
  	    radioObjClk = radioLst[i].concat('Clk');
        radioClk = document.anteform.elements[radioObjClk].value;
        radioObjs = document.anteform.elements[radioObjId]; 
  	  
        if (radioObjId == 'srchmode'){
        	try{
        		srchmode = parent.getClkValue(radioObjs, radioClk);
        	}catch(e){
        		//
        	}	
        	if (srchmode == null){
        		try{
            		srchmode = parent.parent.getClkValue(radioObjs, radioClk);
            	}catch(e){
            		//
            	}	
        	}
        }else if (radioObjId == 'dsmode'){
        		
           	try{
           		dsmode = parent.getClkValue(radioObjs, radioClk);
        	}catch(e){
        		//
        	}	
        	if (dsmode == null){
        		try{
        			dsmode = parent.parent.getClkValue(radioObjs, radioClk);
            	}catch(e){
            		//
            	}	
        	}      	
        }
      }
           	  
	  var urlParams='trimel='.concat(trimel).concat('&trimcl=').concat(trimcl).concat('&trimaz=').concat(trimaz)
	  .concat('&dsmode=').concat(dsmode).concat('&dsaz=').concat(dsaz).concat('&dsel=').concat(dsel).concat('&dscl=').concat(dscl).concat('&dsphase=').concat(dsphase)
	  .concat('&srchmode=').concat(srchmode).concat('&srchinc=').concat(srchinc).concat('&srchlimit=').concat(srchlimit).concat('&srchdelay=').concat(srchdelay)
	  .concat('&srchinclimit=').concat(srchinclimit);
	  
	  return urlParams;
  }
  
  
  function performCommonClkSel(radioLst){
  
    var radioClk,radioObjs,radioObjId,radioObjClk;	
    var isSysAdmin;
    var isSysLock;
    
    try{
    	isSysAdmin = parent.isSysAdmin();
    }catch(e){
    	isSysAdmin = parent.parent.isSysAdmin();
    }
    
    try{
    	isSysLock = parent.isSysLocked();
    }catch(e){
    	isSysLock = parent.parent.isSysLocked();
    }
		
    for (i=0; i < radioLst.length; i++){
		   radioObjId=radioLst[i];
		   radioObjClk=radioLst[i].concat('Clk');
	       radioClk = document.anteform.elements[radioObjClk].value;
	       radioObjs = document.anteform.elements[radioObjId];	   
		   try{
			   parent.markClicked(radioObjs, radioClk);
		   }catch(e){
			   parent.parent.markClicked(radioObjs, radioClk);
       	   }	    
     }
     
     if (isSysAdmin){
      	  disableAdvancedSetting();
     }
     
	 if (isSysLock){
		 disablePage();	 	 
	 }
    
 }
  
  
 function autoTrimCommon(url){
	 
     var futdate = new Date();
	 var sTime = futdate.getTime();
	 var curTime = 0;
	 var diff = 0;
	 var progLayer = document.getElementById('submitprog');
	 
	 try{
		 parent.showHideSubmit(0, progLayer); 
	 }catch(e){
		 parent.parent.showHideSubmit(0, progLayer); 
	 }
	 disablePage();
	 parent.parent.disableParentPage();
   
    var xmlhttp;
    try{
    	xmlhttp = parent.getAjaxReqObj();
    }catch(e){
    	//
    }
    if (xmlhttp == null){
    	try{
        	xmlhttp = parent.parent.getAjaxReqObj();
        }catch(e){
        	//
        }
    }
	
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
    
    if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 
        	 
             var resp=null;
             try{
            	 resp = parent.parent.trimLeadingBlankElements(xmlhttp.responseText); 
             }catch(e){
          	     //
             }
        	 
 		     if (resp != null && resp == 'OK'){
		    	 
		    	   futdate = new Date();
		    	   curTime = futdate.getTime();
		    	   diff = curTime - sTime;
				   
		    	   if (diff < 4000){		    		   
		    		   setTimeout('autoTrimResp()', 4000);	    		  
		    	   }else{
		    		   autoTrimResp();
		    	   }	    	 
 		     }else{		    	 
 		    	
				 try{
					 parent.showHideSubmit(0, progLayer); 
				 }catch(e){
					 parent.parent.showHideSubmit(0, progLayer); 				 
				 }
				 enablePage();
				 parent.parent.enableParentPage();
 		     }
        } else{
        	xmlhttp.abort();
        	return false;
        }
    }
    
    return true;
  }
  
 function getAutoTrimResponse(){
	  
    var url='cgi-bin/getAutoTrimResponse'; 
    var xmlhttp;
    try{
    	xmlhttp = parent.getAjaxReqObj();
    }catch(e){
    	//
    }
    if (xmlhttp == null){
    	try{
        	xmlhttp = parent.parent.getAjaxReqObj();
        }catch(e){
        	//
        }
    }
  	    
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
    
    if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 	 
             var resp=null;
             try{
            	 resp = parent.parent.trimLeadingBlankElements(xmlhttp.responseText);
             }catch(e){
          	     //
             }
        	 
 		     if (resp != null && resp != 'OK'){
 		    	alert(resp);  // conditions for performing auto trim are: (a) modem is locked;  (b) AGC > Threshold; (c) Lock under modem is ON
 		     }
        } else{
        	xmlhttp.abort();
        }
    }     
  }
 
 function autoTrimResp(){
	 
	 var progLayer = document.getElementById('submitprog');
	
	 try{
		 parent.showHideSubmit(0, progLayer); 
	 }catch(e){
		 parent.parent.showHideSubmit(0, progLayer); 
	 }
	 
	 enablePage();
	 parent.parent.enableParentPage();
	 getAutoTrimResponse();
	 setTimeout('window.location.reload(true);',500); 
 }
 
 
  function autoThrsCommon(url){	
	
    if(!isReadyCalcAutoThrs()){
    	
        alert("Auto Threshold Calculation could not be performed. Please see if modem is lock and antena is on satellite "); 
        return;
    	
    }else{
    	   	
	    showHideCalThrs();  
	    
	    var xmlhttp;
	    try{
	    	xmlhttp = parent.getAjaxReqObj();
	    }catch(e){
	    	//
	    }
	    if (xmlhttp == null){
	    	try{
	        	xmlhttp = parent.parent.getAjaxReqObj();
	        }catch(e){
	        	//
	        }
	    }
	 	
	    xmlhttp.open('GET',url,false);
	    xmlhttp.send(null);
	    
	    if (xmlhttp.readyState == 4) {  
	        if (xmlhttp.status==200){ 	        	
	             var resp=null;
	             try{
	            	 resp = parent.parent.trimLeadingBlankElements(xmlhttp.responseText); 
	             }catch(e){
	          	     //
	             }	

	 		     if (resp != null && resp == 'OK'){
	 		    	setTimeout('showHideCalThrs()',10000);
	 		     }else{
	 		    	setTimeout('showHideCalThrs()',2000);
	 		     }
	        } else{
	        	xmlhttp.abort();
	        	return false;
	        }
	    }
    }
    
    return true; 	 
  }
  
  function showHideCalThrs(){
		
	  var progLayer = document.getElementById('inprogress');
	  var isSysAdmin;
		try{
			  isSysAdmin = parent.isSysAdmin();
		}catch(e){
				//
		}
		if (isSysAdmin == null){
			try{
			    isSysAdmin = parent.parent.isSysAdmin();
			}catch(e){
			    //
			}
		}
	  
	  if(progLayer.style.display=="none"){
		  progLayer.style.display="block";
		  progLayer.backgroundPosition="bottom";
	      document.getElementById('inprogress').style.visibility = 'visible';
		  disablePage();
		  parent.parent.disableParentPage();
	  } else { 
		  progLayer.style.display="none";
		  enablePage(); 
		  parent.parent.enableParentPage();
		  if (isSysAdmin){
		      disableAdvancedSetting();
		  }
	  }
 }
  
 // temporiaily disable CL field
 function disableCL(){
	 document.getElementById('trimcl').disabled=true;
 }
 
//same set of conditions used in control loop 
function isReadyCalcAutoThrs(){

	var retVal = false;
	var track = document.getElementById('tracking').value;      //posAnt 
    var extmlockCfg=document.getElementById('extmlock').value;  //interface
    var agc = document.getElementById('satagc').value;          //sys staus
    var thrs = document.getElementById('actualthrsvalue').value;
    var el = document.getElementById('el').value;
    var modemRxLock=document.getElementById('modemlock').value;
    
    if (extmlockCfg == 'ON'){
    	if (modemRxLock == 'ON' &&  track == 'ON' && eval(el) < 82 && eval(agc) > eval(thrs)){
    		retVal = true;
    	}	
    }else if (track == 'ON' && eval(el) < 82 && eval(agc) > eval(thrs)){
    	retVal = true;
    }
    
    return retVal; 
}

function helpOver(el) {
    document.getElementById(el.id).innerHTML = 'Perform auto threshold calculation when modem lock is ON and antenna is ON satellite';  
}

function helpOut(el) {
    document.getElementById(el.id).innerHTML = '?';
}

  