/***************************************************************************
//! 
//! wizard.js
//! 
//! define variables and functions for configuration and commissioning wizard
//!
//! author: Fwu
//!
//! created: 2/13/2013
//! last updated: 4/18/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2013 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

var t = 0;
var tlv = 0;
var callCounter = 0;
var testType='wizard';
var selant='PRIMARY_REFLECTOR';
var wizard = 'OFF';  
var isgx = 'false'; 
var islite = 'false';

var cfnOpenAM = 'CORRECT';
var addSat = 'YES';
var satindex = '-1';
var satType = 'NEW';
var serverAlive = true;
var numStatusUpate=0;
var errDesc=null;

var srcBeginTime=8000;      	 	//time to start searching process after SAVING configurations 
var showSrcTime=5000;        		//time to show searching spin after SAVING configurations 
var numQuery = 30;            		//defaut query modem status 30 times
var defaultSearchTime = 60000;    	//inclined and spiral searchings take about 1 min; sky_search (aka noGyro_search) takes 20secs to 5 mins
var newSearchTime = 0;

var ipold;
var gatewayold;
var netmaskold;
var ip ='10.1.1.100';
var gateway = '10.1.1.10';
var netmask = '255.255.255.0';
var aux232='';
var mxpconsole='';
var nmea='';
var obm='';

var manualgyro = 0;
var hdgid = 0;
var gyro = '';
var gyroport = '';
var ip = '10.1.1.100';
var port = '2002';
var udport = '3000';

var az = 0;
var el = 0;
var cl = 0;
var agc = 0; 
var tracking = 'OFF';
var modemStatus = 'OFF';

var satname='';
var satlongt=0;
var freq=1234;
var baud=567;
var skew=0;
var satsphere,txpol,band,spattern,lnb;
var satLongtNamesSel;

var xmodemtype, xmodemio, xmodemlock,lockinpol,lockinvolt,lockinpull,blkoutpol,blkoutpull;
var bz1desc=''; 
var bz1rels = 0.0;
var bz1rele = 0.0;
var bz1el = 90.0;
var bz2desc=''; 
var bz2rels = 0.0;
var bz2rele = 0.0;
var bz2el = 90.0;
var bz3desc=''; 
var bz3rels = 0.0;
var bz3rele = 0.0;
var bz3el = 90.0;
var bz4desc=''; 
var bz4rels = 0.0;
var bz4rele = 0.0;
var bz4el = 90.0;

var trimel = 0.0;
var trimcl = 0.0;
var trimal = 0.0
var tracking = 'OFF';      
var agc = 0.0;          
var thrs = 0.0;
var el = 45;

var futdate = new Date();
var sTime = futdate.getTime();
var curTime = 0;
var diff = 0; 

var gyroSbs,gyroSync,gyroNmea,modRJ45,modTs1,modTs2,blkzone,rearPort,gxRearPort,gxNmeaPort;


function setWizardFlag(){
	 wizard = document.wizardform.elements['wizard'].value; 
	 isgx = document.wizardform.elements['isgx'].value; 
	 ipold = document.wizardform.elements['ipold'].value; 
	 netmaskold = document.wizardform.elements['netmaskold'].value;
	 gatewayold = document.wizardform.elements['gatewayold'].value;
	 //spattern = 'SKY_SEARCH';
	 
	 numQuery = 30;
	 newSearchTime = defaultSearchTime;
	 
	 setTimeout('loadImages()',1000);                  //delay images and paramms to speed up first page loading
	 setTimeout('setWizardDefaultParams()',2000);      
}

function init(){
	
	//Login as Dealer and gain system privileges
	if (validateUser("Dealer", "dummy", "in")){
		setWizardFlag();
		/*
		if (isgx=='true'){
			showGyroQA();
		}else{
		    showRefl();
	    }
	    */
		
		if (isgx=='true'){
		  showBaudRate();
		}else{
		  showIp();
		}	
	}else{
		showErrorWarning();
	}
}

function initWeb(){
	
	setWizardDefaultParams();
	
	if (isgx=='true'){
		setTimeout('showBaudRate()',1000);
	}else{
	   showIp();
	}	
}


/*
function setReflector(){
	selant = getClkValue(document.wizardform.selant);
	return true;
}
*/

function setWizardDefaultParams(){
	
	var paramVals;  
    var url='cgi-bin/getWizardDefaultParams';
    var xmlhttp = getAjaxReqObj();
    
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
    
    if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 
        	 paramVals = xmlhttp.responseText;  		     
 		     if (paramVals != null && paramVals.length <  15){
 		    	alert('Failed to get default parameters for wizard');
 		     }
        } else{
        	xmlhttp.abort();
        }
    }
    
    var spairs = paramVals.split(';');
    
 	for (i=0; i<spairs.length; i++){    
 		
       var pairStr = spairs[i];   
       var pair = pairStr.split('=');
	  
       if (pair[0] == 'aux232'){
    	   aux232 = pair[1];
       }else if (pair[0] == 'mxpconsole'){
    	   mxpconsole = pair[1];
	   }else if (pair[0] == 'nmea'){
		   nmea = pair[1];
	   }else if (pair[0] == 'obm'){
		   obm = pair[1];
	   }else if (pair[0] == 'manualgyro'){
		   manualgyro = pair[1];
	   }else if (pair[0] == 'hdgid'){
		   hdgid = pair[1];
	   }else if (pair[0] == 'gyro'){
		   gyro = pair[1];
	   }else if (pair[0] == 'gyroport'){
		   gyroport = pair[1]; 
	   }else if (pair[0] == 'xmodemtype'){
		   xmodemtype = pair[1];
	   }else if (pair[0] == 'xmodemio'){
		   xmodemio = pair[1];	
	   }else if (pair[0] == 'xmodemlock'){
		   xmodemlock = pair[1];
	   }else if (pair[0] == 'lockinpol'){
		   lockinpol = pair[1];
	   }else if (pair[0] == 'lockinvolt'){
		   lockinvolt = pair[1];
	   }else if (pair[0] == 'lockinpull'){
		   lockinpull = pair[1];	   
	   }else if (pair[0] == 'blkoutpol'){
		   blkoutpol = pair[1];
	   }else if (pair[0] == 'blkoutpull'){
		   blkoutpull = pair[1]; 
	   }else if (pair[0] == 'bz1desc'){
		   bz1desc = pair[1];
	   }else if (pair[0] == 'bz1rels'){
		   bz1rels = pair[1];	
	   }else if (pair[0] == 'bz1rele'){
		   bz1rele = pair[1];
	   }else if (pair[0] == 'bz1el'){
		   bz1el = pair[1];
	   }else if (pair[0] == 'bz2desc'){
		   bz2desc = pair[1];
	   }else if (pair[0] == 'bz2rels'){
		   bz2rels = pair[1];	
	   }else if (pair[0] == 'bz2rele'){
		   bz2rele = pair[1];
	   }else if (pair[0] == 'bz2el'){
		   bz2el = pair[1];
	   }else if (pair[0] == 'bz3desc'){
		   bz3desc = pair[1];
	   }else if (pair[0] == 'bz3rels'){
		   bz3rels = pair[1];	
	   }else if (pair[0] == 'bz3rele'){
		   bz3rele = pair[1];
	   }else if (pair[0] == 'bz3el'){
		   bz3el = pair[1];
	   }else if (pair[0] == 'bz4desc'){
		   bz4desc = pair[1];
	   }else if (pair[0] == 'bz4rels'){
		   bz4rels = pair[1];	
	   }else if (pair[0] == 'bz4rele'){
		   bz4rele = pair[1];
	   }else if (pair[0] == 'bz4el'){
		   bz4el = pair[1];	   		   
	   }
    }
}

function isIPchange(){
	
	setIp();
	
	if (ip != ipold){
		showWaitingMsg('Saving Configurations.........Please wait');
		saveIpGyroModData(getIpParams());
		setTimeout('startSysReboot()',2000);
	}else{
		showBaudRate();
	}
}

function performBaudRateSel(){
	
	 var selDropLst = new Array("aux232", "obm", "nmea", "mxpconsole");
	 var sel,dropLstObj;
	 
	 for (i=0; i < selDropLst.length; i++){
	     
	      if (selDropLst[i] == 'aux232'){
	    	  sel = aux232; 
	      }else if(selDropLst[i] == 'obm'){
	    	  sel = obm;
	      }else if(selDropLst[i] == 'nmea'){
	    	  sel = nmea;
	      }else if(selDropLst[i] == 'mxpconsole'){
	    	  sel = mxpconsole;
	      }
	      
		  dropLstObj = document.wizardform.elements[selDropLst[i]];
		  markSelected(dropLstObj, sel);  	     
	 }
}


function verifyIpMaskGw(){
	
	var ip = document.getElementById('ip').value;
	var netmask = document.getElementById('netmask').value;
	var gateway = document.getElementById('gateway').value;
	
	// only pass the param with changes for verification
	if (ip == ipold){
		return false;
	}else{
		//replace Next button by Reboot button
		showNextRebootBtn(1);
	}

	var url='cgi-bin/verifyIpMaskGw?'.concat('netmask=').concat(netmask).concat('&gateway=').concat(gateway).concat('&ip=').concat(ip);
    var xmlhttp = getAjaxReqObj();
  	    
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
    
    if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 
        	 var resp = trimLeadingBlankElements(xmlhttp.responseText);  		     
 		     if (resp != null && resp != 'OK'){
 		    	alert(resp);
 		    	return false;
 		     }
        } else{
        	xmlhttp.abort();
        }
    }
    
    return true;
 }



function setIp(){
	  ip = document.getElementById('ip').value;
	  gateway = document.getElementById('gateway').value;
	  netmask = document.getElementById('netmask').value;
}

function setBaudRate(){
	
	  var dropLst = new Array("aux232", "obm", "nmea", "mxpconsole");
	  var dropLstObjs,selectObjId;
	  var j = 0;
	  	
	  for (j=0; j < dropLst.length; j++){
	 
	 	   selectObjId = dropLst[j];
	 	   
	       dropLstObjs = document.wizardform.elements[selectObjId]; 
	 	   
	       if (dropLstObjs != null){
	           if (selectObjId == 'aux232'){
	        	  aux232 = getSelValue(dropLstObjs);   	    
	    	   }else if (selectObjId == 'obm'){
	    		  obm = getSelValue(dropLstObjs);
	      	   }else if (selectObjId == 'nmea'){
	      		  nmea = getSelValue(dropLstObjs);
	      	   }else if (selectObjId == 'mxpconsole'){
	      		  mxpconsole = getSelValue(dropLstObjs);
	           }
	       }
	  }	
	  
	  preSaveData(getBaudRateParams(),'setWizardBaudRate'); 
}

function getIpParams(){
	var urlParams='ip='.concat(ip).concat('&netmask=').concat(netmask).concat('&gateway=').concat(gateway);
	return urlParams;
}


function getBaudRateParams(){
	
	var urlParams='nmea='.concat(nmea);
	
	if (isgx != 'true'){
		urlParams = urlParams.concat('&aux232=').concat(aux232).concat('&mxpconsole=').concat(mxpconsole).concat('&obm=').concat(obm);
	}
	
	return urlParams;
}


function startSysReboot(){
	validateUser(" ", " ", "out")
	if (wizard == 'ON'){
	    window.location.href='SysReboot.html';
	}else{
		parent.parent.window.location.href='SysReboot.html';
	}
 }

function setGyroParams(){
	 
  var dropLst = new Array("hdgid","gyro","gyroport");
  var dropLstObjs,selectObjId;
  var j = 0;
	  	
  try{
	  manualgyro = document.getElementById('manualgyro').value;
  }catch(e){
	  manualgyro = 0;
  }
  
  if ((manualgyro.length > 0 && isNaN(manualgyro)) || manualgyro.length == 0){
	  alert('Heading or Initial should be a number');
	  return false;
  }
  
  for (j=0; j < dropLst.length; j++){
 
 	   selectObjId = dropLst[j];
       dropLstObjs = document.wizardform.elements[selectObjId]; 
 	   
       if (dropLstObjs != null){
           if (selectObjId == 'hdgid'){
  		   	    hdgid = getSelValue(dropLstObjs);   	    
    	   }else if (selectObjId == 'gyro'){
  		   	    gyro = getSelValue(dropLstObjs);
      	   }else if (selectObjId == 'gyroport'){
      		    gyroport = getSelValue(dropLstObjs);
           }
       }
  }	
   
  preSaveData(getGyroParams(),'setWizardGyro'); 
  
  if (isgx=='true'){
	  
	xmodemio == 'OPENAMIP';
	
    if(!setCurrentSatParams(0)){
  	  showErrorExit('Connection to modem is not up yet. Please try again later');	
  	  return false;
  	}
  } 
  
  return true;
}

function getGyroParams(){
	var urlParams='hdgid='.concat(hdgid).concat('&gyro=').concat(gyro).concat('&manualgyro=').concat(manualgyro).concat('&gyroport=').concat(gyroport);
	return urlParams;
}


function performReflClk(){
    if(selant != null){
    	var radioObj = document.wizardform.elements["selant"];	   
    	markClicked(radioObj, selant);
    }
}

function setModemParams(){
		
   if (isgx=='true'){
		 
	   xmodemio = 'OPENAMIP';
		  
   }else{
	
	  var dropLst = new Array("xmodemtype","xmodemio");
	  var dropLstObjs,selectObjId;
	  var j = 0;
	  
	  for (j=0; j < dropLst.length; j++){
	 
	 	   selectObjId = dropLst[j];
	       dropLstObjs = document.wizardform.elements[selectObjId]; 
	 	   
	 	   if (selectObjId == 'xmodemtype'){
			   xmodemtype = getSelValue(dropLstObjs);
		   }else if (selectObjId == 'xmodemio'){
			   xmodemio = getSelValue(dropLstObjs);
	  	   }
	  }
	      
	  if (xmodemtype == 'CUSTOM'){
     	  	  
	      var radioLst = new Array("xmodemlock","lockinpol","lockinvolt","lockinpull","blkoutpol","blkoutpull");
	      var radioObjs;
		  var i = 0;
	      
	      for (i=0; i < radioLst.length; i++){
		  
	  	    try{
	  	        radioObjs = document.wizardform.elements[radioLst[i]]; 
	  	    }catch(e){
	  	    	//
	  	    }
	
	  	    if (radioObjs != null){
		        if (radioLst[i] == 'xmodemlock'){
		        	xmodemlock = getClkValue(radioObjs);
			        if(xmodemlock == '0'){
			        	alert('Lock radio button has not been checked!');
			        	return false;
			        }
		        }else if (radioLst[i] == 'lockinpol'){
		        	lockinpol = getClkValue(radioObjs);
			        if(lockinpol == '0'){
			        	alert('Lock Input Polarity radio button has not been checked!');
			        	return false;
			        }
		        }else if (radioLst[i] == 'lockinvolt'){
		        	lockinvolt = getClkValue(radioObjs);
			        if(lockinvolt == '0'){
			        	alert('Lock Input Voltage radio button has not been checked!');
			        	return false;
			        }
		        }else if (radioLst[i] == 'lockinpull'){
		        	lockinpull = getClkValue(radioObjs);
			        if(lockinpull == '0'){
			        	alert('Lock Input 12V Pull Up radio button has not been checked!');  
			        	return false;
			        }
		        }else if (radioLst[i] == 'blkoutpol'){
		        	blkoutpol = getClkValue(radioObjs);
			        if(blkoutpol == '0'){
			        	alert('Block Output Polarity radio button has not been checked!');  
			        	return false;
			        }
		        }else if (radioLst[i] == 'blkoutpull'){
		        	blkoutpull = getClkValue(radioObjs);
			        if(blkoutpull == '0'){
			        	alert('Block Output 12V Pull Up radio button has not been checked!');  
			        	return false;
			        }
		        } 
	         }
	      }
	    } 
	}
      
    preSaveData(getModemParams(),'setWizardXmod'); 
    
    if ((xmodemio == 'OPENAMIP' || xmodemio == 'ROAM') && !setCurrentSatParams(0)){
    	showErrorExit('Connection to modem is not up yet. Please try again later');	
    	return false;
    } 
   
    return true;
}

function getModemParams(){

   var urlParams='xmodemtype='.concat(xmodemtype).concat('&xmodemio=').concat(xmodemio).concat('&xmodemlock=').concat(xmodemlock)
   .concat('&lockinpol=').concat(lockinpol).concat('&lockinvolt=').concat(lockinvolt).concat('&lockinpull=').concat(lockinpull)
   .concat('&blkoutpol=').concat(blkoutpol).concat('&blkoutpull=').concat(blkoutpull).concat('&selant=').concat(selant);
  
   return urlParams;
}


function performGyroTypeSel(){
	if(gyro != null){
	    var dropLstObj = document.wizardform.elements["gyro"];
	    markSelected(dropLstObj, gyro);
	}
}

function performGyroPortHdgIdSel(){
	
	var dropLstObj; 
	if(gyroport != null){
	    dropLstObj = document.wizardform.elements["gyroport"];
		markSelected(dropLstObj, gyroport);
    }
	if(hdgid != null){
		dropLstObj = document.wizardform.elements["hdgid"];
		markSelected(dropLstObj, hdgid);
    }
}

function performTypeSel(){
	if(xmodemtype != null){
	    var dropLstObj = document.wizardform.elements["xmodemtype"];
	    markSelected(dropLstObj, xmodemtype);
	}
}

function performIOSel(){
	if(xmodemio != null){
		var dropLstObj = document.wizardform.elements["xmodemio"];
		markSelected(dropLstObj, xmodemio);
    }
}

function performClk(isDisable){
	
	var i=0;
	var j=0;
	var boolVal = false;
    var objId,sel,radioObj;
	var radioLst = new Array("xmodemlock","lockinpol","lockinvolt","lockinpull","blkoutpol","blkoutpull");
	
    for (i=0; i < radioLst.length; i++){
    	 
    	objId=radioLst[i];
	    
	    if (objId == 'xmodemlock' && xmodemlock != null){
	    	sel = xmodemlock;
	    }else if (objId == 'lockinpol' && lockinpol != null){
	    	sel = lockinpol;
	    }else if (objId == 'lockinvolt' && lockinvolt != null){
	    	sel = lockinvolt;
	    }else if (objId == 'lockinpull' && lockinpull != null){
	    	sel = lockinpull;
	    }else if (objId == 'blkoutpol' && blkoutpol != null){
	    	sel = blkoutpol;
	    }else if (objId == 'blkoutpull' && blkoutpull != null){
	    	sel = blkoutpull;
	    }
	    
	    if(sel != null){
	    	radioObj = document.wizardform.elements[objId];	   
	    	markClicked(radioObj, sel);
	    	    	    		    	
	    	if (isDisable == 1){
	    	    boolVal = true;	    	    		
	    	}else{
	    		boolVal=false;
	    	}
	    	
	    	for (j=0; j < radioObj.length; j++) {
	    		radioObj[j].disabled=boolVal;
	    	}	    	
        }
     }
}


function resetModemIoParams(selXmodType){

	var paramVals;  
    var url='cgi-bin/getXmodemIOParams?xmodemtype='.concat(selXmodType).concat('&selant=').concat(selant);
    var xmlhttp = getAjaxReqObj();
    
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
    
    if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 
        	 paramVals = xmlhttp.responseText;  		     
 		     if (paramVals != null && paramVals.length <  15){
 		    	alert('Failed to get parameters for modem IO');
 		     }
        } else{
        	xmlhttp.abort();
        }
    }
    
    var spairs = paramVals.split(';');
    
 	for (i=0; i<spairs.length; i++){    
 		
       var pairStr = spairs[i];   
       var pair = pairStr.split('=');
	  
       if (pair[0] == 'xmodemlock'){
    	   xmodemlock = pair[1];
       }else if (pair[0] == 'lockinpol'){
    	   lockinpol = pair[1];
	   }else if (pair[0] == 'lockinvolt'){
		   lockinvolt = pair[1];
	   }else if (pair[0] == 'lockinpull'){
		   lockinpull = pair[1];
	   }else if (pair[0] == 'blkoutpol'){
		   blkoutpol = pair[1];
	   }else if (pair[0] == 'blkoutpull'){
		   blkoutpull = pair[1];
	   }
    }
}


function setBlkZoneParams(){
	
	  var setVal = true;
	
	  bz1desc = document.getElementById('bz1desc').value;
	  bz1rels = document.getElementById('bz1rels').value;
	  bz1rele = document.getElementById('bz1rele').value;
	  bz1el = document.getElementById('bz1el').value;
	  bz2desc = document.getElementById('bz2desc').value;
	  bz2rels = document.getElementById('bz2rels').value;
	  bz2rele = document.getElementById('bz2rele').value;
	  bz2el = document.getElementById('bz2el').value;
	  bz3desc = document.getElementById('bz3desc').value;
	  bz3rels = document.getElementById('bz3rels').value;
	  bz3rele = document.getElementById('bz3rele').value;
	  bz3el = document.getElementById('bz3el').value;
	  bz4desc = document.getElementById('bz4desc').value;
	  bz4rels = document.getElementById('bz4rels').value;
	  bz4rele = document.getElementById('bz4rele').value;
	  bz4el = document.getElementById('bz4el').value;
	
	  var invalidNum = false;
	  var userkeyin = new Array("bz1rels","bz1rele","bz1el","bz2rels","bz2rele","bz2el","bz3rels","bz3rele","bz3el","bz4rels","bz4rele","bz4el");

	  for (i=0; i < userkeyin.length; i++){
    	  tmp = document.getElementById(userkeyin[i]).value;
    	  if (tmp.length > 0 && isNaN(tmp)){
			   invalidNum = true;
			   break;
    	  }
      }
	  
	  if (invalidNum){
	       alert('Blockage zone REL should be a number'); 
	       setVal = false;
	  }
	  
	  if (!setVal){
		  bz1desc = '';
		  bz1rels = 0;
		  bz1rele = 0;
		  bz1el = 0;
		  bz2desc = '';
		  bz2rels = 0;
		  bz2rele = 0;
		  bz2el = 0;
		  bz3desc = '';
		  bz3rels = 0;
		  bz3rele = 0;
		  bz3el = 0;
		  bz4desc = '';
		  bz4rels = 0;
		  bz4rele = 0;
		  bz4el = 0;
	  }
	  
	  preSaveData(getBlockZoneParams(), 'setWizardBlkZone');
	  
	  return setVal;
}

function getBlockZoneParams(){ 
     var urlParams='bz1desc='.concat(bz1desc).concat('&bz1rels=').concat(bz1rels).concat('&bz1rele=').concat(bz1rele).concat('&bz1el=').concat(bz1el)
	  .concat('&bz2desc=').concat(bz2desc).concat('&bz2rels=').concat(bz2rels).concat('&bz2rele=').concat(bz2rele).concat('&bz2el=').concat(bz2el)
	  .concat('&bz3desc=').concat(bz3desc).concat('&bz3rels=').concat(bz3rels).concat('&bz3rele=').concat(bz3rele).concat('&bz3el=').concat(bz3el)
	  .concat('&bz4desc=').concat(bz4desc).concat('&bz4rels=').concat(bz4rels).concat('&bz4rele=').concat(bz4rele).concat('&bz4el=').concat(bz4el);
	  	  	  
	 return urlParams;
}

function goABS(){
	
	if (xmodemio == 'OPENAMIP' || xmodemio == 'ROAM' || xmodemio == 'CLI'){		
		goAutoSearch(0);	
	}else{
		selectSat();
	}
}

function setCurrentSatParams(manualsat){
	
	  var paramVals,spairs;
	  var url='cgi-bin/getOpenAMIPSatParams'; 
	  var urlParams='modio='.concat(xmodemio).concat('&manualsat=').concat(manualsat);
	  var xmlhttp = getAjaxReqObj();
	  
	  xmlhttp.open('POST',url,false);
	  xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
	  xmlhttp.send(urlParams);
	   
	  if (xmlhttp.readyState == 4) {  
	     if (xmlhttp.status==200){   
	    	 paramVals=null;
	          try{
	        	  paramVals=xmlhttp.responseText; 	        	  
	        	  if (paramVals != null && paramVals.indexOf('NotConneted') != -1){	        		
	        	      return false;
	        	  }    	  
	          }catch(e){
	          	   //
	          } 	      
	 	 }else{ 
	 		  xmlhttp.abort();
	 		  paramVals=null;
	    } 
	 } 
	   
     if (paramVals != null){
		 
		  spairs = paramVals.split(';');
		    
		   for (i=0; i<spairs.length; i++){  
			   
		       var pairStr = spairs[i];   
		       var pair = pairStr.split('=');
			  
		       if (pair[0] == 'ip'){
		    	   ip = pair[1];
		       }else if (pair[0] == 'port'){
		    	   port = pair[1];
		       }else if (pair[0] == 'udport'){
		    	   udport = pair[1];
		       }else if (pair[0] == 'long'){
		    	   satlongt = pair[1];
		       }else if (pair[0] == 'sphere'){
		    	   satsphere = pair[1];		    	     
		       }else if (pair[0] == 'satname'){
		    	   satname = pair[1];   
		       }else if (pair[0] == 'spattern'){
		    	   spattern = pair[1];   
		       }else if (pair[0] == 'freq'){
		    	   freq = pair[1];
			   }else if (pair[0] == 'skew'){
				   skew = pair[1];
			   }else if (pair[0] == 'txpol'){
				   txpol = pair[1];
			   }else if (pair[0] == 'band'){
				   band = pair[1];
			   }else if (pair[0] == 'lnb'){
				   lnb = pair[1];
			   }     
		   }
	 }
     
     return true;
}

function setConfirmOpenAM(ans){
	
	if (ans == 1){
		cfnOpenAM = 'CORRECT';
	}else{
		cfnOpenAM = 'INCORRECT';
	}			
}

function showExitMsg(){
	showErrorExit('Your antenna is not configurated properly. <br>Check satellite parameters in your modem option file');
}


function setAddSat(ans){
	
	if (ans == 1){
	   addSat = 'YES';
	}else{
	   addSat = 'NO';
	}
}


function setSatParams(){
	
  var setVal = true;	
	
  satname = document.getElementById('satname').value;
  satlongt = document.getElementById('satlongt').value;
  freq = document.getElementById('freq').value;
  baud = '000';
  skew = document.getElementById('skew').value;
  satsphere = getSelValue(document.getElementById('satsphere'));
  txpol = getSelValue(document.getElementById('txpol'));
  band = getSelValue(document.getElementById('band'));
  lnb = getClkValue(document.wizardform.lnb);
  
  /*
  spattern = 'INCLINED';
  
  if(hasGyro == 'NO' || numEditSat > 2){
	  spattern = 'SKY_SEARCH';
  }
  */
  
  if (freq != null && freq.length >=3){	  
	    var dtPos = freq.indexOf('.');    // baud rate is not required. So, if users do not provide baudrate, just retrieve freq
		if (dtPos != -1){
			baud = freq.substring(dtPos+1, freq.length);
			freq = freq.substring(0,dtPos);
		 } 
   } 
   
   if ((satlongt.length > 0 && isNaN(satlongt)) || (freq.length > 0 && isNaN(freq)) || (skew.length > 0  && isNaN(skew))){
	     alert('Satellite longitude, freqency and skew should be a number');
	     setVal = false;     
   }else if (satlongt.length==0 ||  satlongt < 0 || satlongt > 180){
	     alert('Valid longitude range is from 0.0 W to 180.0 W and from 0.0 E to 180.0 E');
	     setVal = false;
    }else if (freq < 700 || freq > 2350){
	    alert('Freqency is out of range. Valid range is from 700 to 2350');
	    setVal = false;
    }else if (skew < - 90 || skew > 90){
	     alert('Skew is out of range. Valid range is from -90 to 90');
	     setVal = false;
	}
    
    if (!setVal){
    	satname='';
    	satlongt='0.0';
    	freq='1234.5';
    	baud='0';
    	skew='0';
    	satsphere='W';
    	txpol='H';
    	band='1';
    	lnb='OFF';
    }
    
	return setVal;
}

function getSatParams(){
	  
	var urlParams='satname='.concat(satname).concat('&satlongt=').concat(satlongt).concat('&satsphere=').concat(satsphere)
		 .concat('&freq=').concat(freq).concat('&baud=').concat(baud).concat('&txpol=').concat(txpol).concat('&skew=').concat(skew)
		 .concat('&band=').concat(band).concat('&spattern=').concat(spattern)
		 .concat('&lnb=').concat(lnb).concat('&selant=').concat(selant);
	return urlParams;
}
 
function goAutoSearch(ans){
	
	if (ans != 0){
		showWaitingMsg('Saving satellite parameters.........Please wait');	
		saveSatData(ans);		
		setTimeout("showDoSearching()", showSrcTime);         // pretend start searching 3 secs early. Real searching starts at 20secs 
		setTimeout("doAutoSearch()", srcBeginTime);           // 8 secs
	}else{
		showDoSearching();
		setTimeout("doAutoSearch()", srcBeginTime);           // 8 secs  
	}
  
	if (ans == 0){   //OpenAMIP
	    setTimeout("getModemStatus(1)", defaultSearchTime);   
	}else{
	    setTimeout("getModemStatus(0)", defaultSearchTime);  
	}
}

function startSearch(){
	showDoSearching();    
	setTimeout("doAutoSearch()", srcBeginTime);             // 8 secs
	setTimeout("getModemStatus(1)", defaultSearchTime);   	
}


function getModemStatus(isOpenAm){
    
     var xmlhttp = getAjaxReqObj();
     
     numStatusUpate++;
   
	 xmlhttp.open('GET','cgi-bin/getModemLockStatus',false);
	 xmlhttp.send(null);
	  
	 if (xmlhttp.readyState == 4) {   
	    if (xmlhttp.status==200){ 
	    	modemStatus = trimLeadingBlankElements(xmlhttp.responseText);
	    }else{ 
		    xmlhttp.abort();    
	    }
	 }
	 
	 numStatusUpate++;
	 
	  if (modemStatus=='ON'){	
		  clearInterval(t);
	      showSearchResult(isOpenAm);
	      numStatusUpate=31;
	  }else if (modemStatus != 'ON'){ 
		   if (numStatusUpate == numQuery){
			  numQuery = (newSearchTime - defaultSearchTime) / 1000;
		   }		  
		   if (numStatusUpate > numQuery){
		      clearInterval(t);
		      setErrorMessage(isOpenAm);
	       }else{
	 		  if (isOpenAm == 1){
				  t=setTimeout("getModemStatus(1)", 1000);
			  }else{
				  t=setTimeout("getModemStatus(0)", 1000);
			  }
	       } 
	  }
}

function setErrorMessage(isOpenAm){
	
    var errors;
    var errnum = '-1';
    var statuVals;
    var xmlhttp = getAjaxReqObj();
    
	xmlhttp.open('GET','cgi-bin/getHeadBarStatus',false);
	xmlhttp.send(null);
	  
	if (xmlhttp.readyState == 4) {   
	    if (xmlhttp.status==200){ 
	    	statuVals = trimLeadingBlankElements(xmlhttp.responseText, ';');
	    }else{ 
		    xmlhttp.abort();    
	    }
	 }
	 
     if(statuVals != null){
        spairs = statuVals.split(';');
	    for (i=0; i<spairs.length; i++){    
	          var pairStr = spairs[i];   
	          var pair = pairStr.split('=');	          
	          if (pair[0] == 'er'){
	 		      errors = pair[1];
	 		      break;
			  }
	     }
	  }
  
     errnum = getErrorNum(errors);
     if (errnum=='1030'){
   	    errDesc = 'Within a blockage zone';	    
     }else  if (errnum=='1029'){
    	errDesc = 'Approaching a blockage zone';    
	 }
     
     showSearchResult(isOpenAm);
}

function goLogin(){
	logout();
}

function doAutoSearch(){
	 
	var url='cgi-bin/doAutoSatSearch'; 
	var urlParams ='?satlongt='.concat(satlongt).concat('&satsphere=').concat(satsphere).concat('&sattype=').concat(satType);
	var xmlhttp = getAjaxReqObj();
	 
	loadSelSatCurrent(satindex); 
 	
    xmlhttp.open('GET',url.concat(urlParams),false);
    xmlhttp.send(null);
       
    if (xmlhttp.readyState==4){
	     if (xmlhttp.status!=200){ 
		      xmlhttp.abort();
	     }
    } 
 }

function loadSelSatCurrent(satindex){
	 
	var url='cgi-bin/getSatParams?satindex='.concat(satindex).concat('&useSatSearch=true');
	var xmlhttp = getAjaxReqObj();
	 
    xmlhttp.onreadystatechange=function(){
   	if (xmlhttp.readyState==4){
		     if (xmlhttp.status!=200){ 
			      xmlhttp.abort();
		     }
	    }
   }

   xmlhttp.open('GET',url,true);
   xmlhttp.send(null);
}

function setLiveData(){

	  var statuVals,spairs;
	  var url='cgi-bin/getHeadBarStatus'; 
	  var xmlhttp = getAjaxReqObj();
	  
	  xmlhttp.open('POST',url,false);
	  xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
	  xmlhttp.send(null);
	   
	  if (xmlhttp.readyState == 4) {  
	     if (xmlhttp.status==200){   
	 	      statuVals=null;
	          try{
	        	  statuVals=xmlhttp.responseText; 
	          }catch(e){
	          	   //
	          } 	      
	 	 }else{ 
	 		  xmlhttp.abort();
	 		  statuVals=null;
	    } 
	 } 
	   
	 if (statuVals != null){
		 
		  spairs = statuVals.split(';');
		    
		   for (i=0; i<spairs.length; i++){    
		       var pairStr = spairs[i];   
		       var pair = pairStr.split('=');
			  
		       if (pair[0] == 'az'){
				   az = pair[1];
		       }else if (pair[0] == 'el'){
		    	   el = pair[1];
		       }else if (pair[0] == 'cl'){
		    	   cl = pair[1];
			   }else if (pair[0] == 'agc'){
				   agc = pair[1];
			   }else if (pair[0] == 'tr'){
				   tracking = pair[1];
			   }else if (pair[0] == 'ml'){
				   modemStatus = pair[1];
			   }
		  }
	}
}

function cleanUpLiveData(){
	
	 clearTimeout(tlv);
	
	 var d = document.getElementById('livedatadiv');
	 d.innerHTML = ''; 
	 
	 document.getElementById('livedatadiv').style.visibility = 'hidden';  
}

function stopSpin(){
	document.getElementById('inprogress').style.visibility = 'hidden';
}

function startSpin(){
	ProgressImg = document.getElementById('inprogress_img');
	document.getElementById('inprogress').style.visibility = 'visible';
	setTimeout('ProgressImg.src%20%3d%20ProgressImg.html',100);	
}

function populateEditSat(){
	
    var dropLstObj = document.wizardform.elements['satsphere'];
    markSelected(dropLstObj, satsphere);	
    
    dropLstObj = document.wizardform.elements['txpol'];
    markSelected(dropLstObj, txpol);	
    
    dropLstObj = document.wizardform.elements['band'];
    markSelected(dropLstObj, band);	
    
    dropLstObj = document.wizardform.elements['lnb'];
    markClicked(dropLstObj, lnb);	
}

function downloadCfg(){
    var tmp = 'a:\\htdocs\\';
    var url='cgi-bin/getDnFileNamePath?filetype='.concat('INI');
    var xmlhttp = getAjaxReqObj();
  
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
      
    if (xmlhttp.readyState == 4) {   
        if (xmlhttp.status==200){ 
       	    var fileNamePath = xmlhttp.responseText;			
       		if (fileNamePath == 'Failed to download INI file'){
				   alert(fileNamePath);
			}else{
				   var pos = fileNamePath.indexOf(tmp);
				   if (pos != -1){
				     fileNamePath = fileNamePath.substring(pos+tmp.length, fileNamePath.length);
				     fileNamePath = fileNamePath.replace('\\','index.html');
				   }					   
				   downloadCfgFile(fileNamePath);
       		}
    	 }else{ 
    		 xmlhttp.abort();
        } 
     }  	  
}

function downloadCfgFile(url){
    var left = (screen.width/2) - 100;
    var top = (screen.height/2) - 100;	   
    window.open (url, 'PopWin', 'toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=5, height=5, top='+top+', left='+left);
 }	


function goSubmit(cmdseq){
	  
	  var cmdType;
	  var param;
	  futdate = new Date();
	  curTime = futdate.getTime();
	  diff = curTime - sTime;
	  	  
	  if (diff > 250){
	     sTime = curTime;
	  }
	   
      if (cmdseq == 2 && diff > 250){
 	  
			cmdType='AZC'
			param='0.3';
			
			isAzcOnClicked = 1;
			isAzccOnClicked = 0;
			isElupOnClicked = 0;
			isEldnOnClicked = 0;
			
	  }else if (cmdseq == 3 && diff > 250){
		    
			cmdType='AZCC'
			param='-0.3';
			 
			isAzcOnClicked = 0;
			isAzccOnClicked = 1;
			isElupOnClicked = 0;
			isEldnOnClicked = 0;
		     
	  }else if (cmdseq == 4 && diff > 250){
		  
	    	cmdType='ELUP'
	        param='0.3';
	    	
	    	isAzcOnClicked = 0;
	        isAzccOnClicked = 0;
	        isElupOnClicked = 1;
	        isEldnOnClicked = 0;
		
	  }else if (cmdseq == 5 & diff > 250){
		   
		   cmdType='ELDN'
		   param='-0.3';
		   
		   isAzcOnClicked = 0;
		   isAzccOnClicked = 0;
		   isElupOnClicked = 0;
		   isEldnOnClicked = 1;
	  }
   
   toggleBtn(cmdseq);
   
   callCounter++; 
   moveAntenna(cmdType, param);
	  
   if (callCounter > 5000){
 	   callCounter=0;
   }
   
   return true;
 }

 function preSaveData(urlParams, cgiName){
	
	var url='cgi-bin/'.concat(cgiName);
	var xmlhttp = getAjaxReqObj();
	 
    xmlhttp.onreadystatechange=function(){
   	if (xmlhttp.readyState==4){
		     if (xmlhttp.status!=200){ 
			      xmlhttp.abort();
		     }
	    }
    }

    xmlhttp.open('POST',url,true);
	xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
    xmlhttp.send(urlParams); 
 }

 function saveIpGyroModData(urlParams){
	  
	var url='cgi-bin/setPortParams'; 
	var xmlhttp = getAjaxReqObj();
		
    xmlhttp.onreadystatechange=function(){
      if (xmlhttp.readyState==4){
	       if (xmlhttp.status==200){	    	   
              var errMsg = null;             
              try{
           	       errMsg = trimLeadingBlankElements(xmlhttp.responseText); 
              }catch(e){
           	       //
              }          
			  if (errMsg != null && errMsg.length > 1){
				   if (errMsg.indexOf('Communication errors') != -1){				   
					   alert(errMsg);
				   }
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

 
 function saveBlockZoneData(){
	  
	 var url='cgi-bin/setSysCommonParams'; 
	 var xmlhttp = getAjaxReqObj();
	 
	 xmlhttp.open('POST',url,true);
     xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
	 xmlhttp.send(getBlockZoneParams());
  
     xmlhttp.onreadystatechange=function(){
       if (xmlhttp.readyState==4){
	       if (xmlhttp.status==200){
	    	  
               var errMsg=null;
               try{
            	   errMsg = trimLeadingBlankElements(xmlhttp.responseText);
               }catch(e){
            	   //
               }              
			   if (errMsg != null && errMsg.length > 1){
				   if (errMsg.indexOf('Communication errors') != -1){
					   alert(errMsg);		
				   }		   
			   }
           }else{
    		   xmlhttp.abort();	
  	       }
       }
    }
}
  
 function populateSelSat(){
	 
	 
	 satindex  = getSelValue(document.getElementById('satlist')); 
	 
     var url='cgi-bin/getFavSatParams'; 
	 var urlParams='satindex='.concat(satindex);
     var xmlhttp = getAjaxReqObj();
     var paramVals,spairs;
	 
  	 xmlhttp.open('POST',url,false);
	 xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
	 xmlhttp.send(urlParams);
  	
	if (xmlhttp.readyState == 4) {  
	    if (xmlhttp.status==200){   
	    	 paramVals=null;
	          try{
	        	  paramVals=xmlhttp.responseText; 	        	  
	        	  if (paramVals != null && paramVals.indexOf('ERRORS') != -1){	        		
	        	      return false;
	        	  }    	  
	          }catch(e){
	          	   //
	          } 	      
	 	 }else{ 
	 		  xmlhttp.abort();
	 		  paramVals=null;
	 		  return false
	    } 
    } 
  	
  	
    if (paramVals != null){
		 
		 spairs = paramVals.split(';');
		  
		 for (i=0; i<spairs.length; i++){  
			   
		       var pairStr = spairs[i];   
		       var pair = pairStr.split('=');
			  
		       if (pair[0] == 'long'){
		    	   satlongt = pair[1];
		       }else if (pair[0] == 'sphere'){
		    	   satsphere = pair[1];		    	     
		       }else if (pair[0] == 'satname'){
		    	   satname = pair[1];   
		       }else if (pair[0] == 'spattern'){
		    	   spattern = pair[1];   
		       }else if (pair[0] == 'freq'){
		    	   freq = pair[1];
			   }else if (pair[0] == 'skew'){
				   skew = pair[1];
			   }else if (pair[0] == 'txpol'){
				   txpol = pair[1];
			   }else if (pair[0] == 'band'){
				   band = pair[1];
			   }else if (pair[0] == 'lnb'){
				   lnb = pair[1];
			   }     
		  }
	 }
    
     return true;	
 }
 

 
function saveSatData(actionMode){
	 
     var url='cgi-bin/setSatParams'; 
	 var mode = actionMode;
	 var xmlhttp = getAjaxReqObj();
	 
	 if (actionMode == 1){
		 satindex = '-1';
		 satType = 'NEW';
	 }else{
		 satType = 'OLD';
	 }
	 
    xmlhttp.open('POST',url,true);
    xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
    xmlhttp.send(getSatParams().concat('&satindex=').concat(satindex).concat('&selant=').concat(selant));
	  	
    xmlhttp.onreadystatechange=function(){
       if (xmlhttp.readyState==4){
	       if (xmlhttp.status==200){
               var msg=null;
               try{
            	   msg = trimLeadingBlankElements(xmlhttp.responseText); 
               }catch(e){
            	   //
               }            
			   if (msg != null && msg.length > 5){
				   if (msg.indexOf('Communication errors') != -1){
					   alert(msg);				  
				   }							   			   
			   }else{
				   satindex = msg;
			   }
           }else{
    		   xmlhttp.abort();    
  	       }
       }
    }
 }
 
 
 function setWizardOff(){
	
	var url='cgi-bin/setWizardOff';
	var xmlhttp = getAjaxReqObj();
	 
    xmlhttp.onreadystatechange=function(){
   	if (xmlhttp.readyState==4){
		     if (xmlhttp.status!=200){ 
			      xmlhttp.abort();
		     }
	    }
    }

    xmlhttp.open('GET',url,true);
    xmlhttp.send(null);
 }
 
 
 function getErrorNum(errors){
	   
   var errnum = '-1';
 
   if (errors != null){			    
	    var errorNums = errors.split('|');	       
	    for (i = 0; i < errorNums.length; i++){			
			   errnum = errorNums[i];		
		       if (errnum == '1030'){  
		   		  break;
		   	   }
		       
			   if (errnum == '1029'){    
				   break;
			   }			       
		   	   //Display status in the order below but errors come in the order from small to large errNum
		   	   //       1030: Antenna within a Programmed Blocking zone
		   	   //       1029: Antenna about to Enter a Programmed Block Zone
		   	   // return errnum for 1029 and 1030 in the order of from small to large. If both exist, return larger one		    
		 }
   }
   
   return errnum;	   
 }  

 function loadAutoTrimThrsParams(){

	showWaitingMsg('Loading trimed antenna parameters.........Please wait');
	
	if (!setAutoTrimThrsParams()){
		showErrorExit('Connection is not up yet. Please try again later');
	}
 }

 function setAutoTrimThrsParams(){
		
	  var paramVals,spairs;
	  var url='cgi-bin/getAutoTrimThrsParams'; 
	  var xmlhttp = getAjaxReqObj();
	  
	  xmlhttp.open('POST',url,false);
	  xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
	  xmlhttp.send(null);
	   
	  if (xmlhttp.readyState == 4) {  
	     if (xmlhttp.status==200){   
	    	 paramVals=null;
	          try{
	        	  paramVals=xmlhttp.responseText; 	        	  	        	  
	          }catch(e){
	          	   //
	          } 	      
	 	 }else{ 
	 		  xmlhttp.abort();
	 		  paramVals=null;
	    } 
	 } 
	     
     if (paramVals != null){
		 
		  spairs = paramVals.split(';');
		    
		   for (i=0; i<spairs.length; i++){  
			   
		       var pairStr = spairs[i];   
		       var pair = pairStr.split('=');
			  
		       if (pair[0] == 'trimel'){
		    	   trimel = pair[1];
		       }else if (pair[0] == 'trimcl'){
		    	   trimcl = pair[1];
		       }else if (pair[0] == 'trimaz'){
		    	   trimaz = pair[1];
		       }else if (pair[0] == 'tracking'){
		    	   tracking = pair[1];
		       }else if (pair[0] == 'agc'){
		    	   agc = pair[1];
			   }else if (pair[0] == 'thrs'){
				   thrs = pair[1];
			   }else if (pair[0] == 'el'){
				   el = pair[1];
			   }  
		   }
	 }else{
		 return false;
	 }
     
     return true;
  }
 
 
 function autoThrs(){	
	  
    var url='cgi-bin/autoThrsCalculate?selant='.concat(selant); 
    	
    if(!isReadyCalcAutoThrs()){
    	
    	showErrorExit("Auto Threshold Calculation could not be performed. Please see if modem is lock and antena is on satellite "); 
        return false;
    	
    }else{
    	   	
	    var xmlhttp = getAjaxReqObj();
	    xmlhttp.open('GET',url,false);
	    xmlhttp.send(null);
	    
	    if (xmlhttp.readyState == 4) {  
	        if (xmlhttp.status==200){ 	        	
	             var resp=null;
	             try{
	            	 resp = trimLeadingBlankElements(xmlhttp.responseText); 
	             }catch(e){
	          	     //
	             }	 		 
	        } else{
	        	xmlhttp.abort();
	        	return false;
	        }
	    }
    }
    
    return true; 	 
 }
 
 
 function getAutoTrimResponse(){
	  
    var url='cgi-bin/getAutoTrimResponse'; 
    var xmlhttp = getAjaxReqObj();
    
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
    
    if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 	 
             var resp=null;
             try{
            	 resp = trimLeadingBlankElements(xmlhttp.responseText);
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
	 

 function autoTrim(){
     
   var url='cgi-bin/enableAutoTrim?&selant='.concat(selant);  	     
   var xmlhttp = getAjaxReqObj();
   xmlhttp.open('GET',url,false);
   xmlhttp.send(null);
   
   if (xmlhttp.readyState == 4) {  
       if (xmlhttp.status==200){ 
       	 
            var resp=null;
            try{
           	 resp = trimLeadingBlankElements(xmlhttp.responseText); 
            }catch(e){
         	     //
            }
       	 
		    if (resp != null && resp == 'OK'){  		    	    		    	    		   
		       getAutoTrimResponse();    		  		    	      	 
		    }
       } else{
       	   xmlhttp.abort();
       	   return false;
       }
   }
   
   return true;
}
 
//same set of conditions used in control loop 
 function isReadyCalcAutoThrs(){

 	 var retVal = false;
 
     if (xmodemlock == 'ON'){
     	if (modemStatus == 'ON' &&  tracking == 'ON' && eval(el) < 82 && eval(agc) > eval(thrs)){
     		retVal = true;
     	}	
     }else if (tracking == 'ON' && eval(el) < 82 && eval(agc) > eval(thrs)){
     	retVal = true;
     }
     
     return retVal;
 }
   

function getAjaxReqObj(){ 
	
    var ajaxReqObj; 
    try { 
        // IE, Firefox, Safari, Chrome and Opera
   	 ajaxReqObj = new XMLHttpRequest(); 
    } catch (e) { 
        // old IE
        try { 
       	 ajaxReqObj = new ActiveXObject("Msxml2.XMLHTTP"); 
        } catch (e){ 
            try { 
           	 ajaxReqObj = new ActiveXObject("Microsoft.XMLHTTP"); 
            }catch (e){ 
                // Something wrong 
                alert("Your browser malfunctions!"); 
                return false; 
            } 
        } 
    } 
    
    return ajaxReqObj; 
} 


function trimLeadingBlankElements(txtStr, spliter){
	 
	var seperator = '^';
	if (spliter != null){
	   seperator = spliter;
	}
	 
	//LeadingBlankElements are added on purpose for dealing with the issue of AJAX getting empty response when Safari works over HTTPS 
    if (txtStr != null && txtStr.length > 1){
   	  var tmp = txtStr.split(seperator);
   	  txtStr = tmp[1];
    }
    
    return txtStr; 
}

function getSelValue(selObj){
    var retVal = '0';
    if (selObj != null){
      retVal= selObj.options[selObj.selectedIndex].value;
	 }  
	 return retVal;
}

function getClkValue(radioObj){
    var retVal = '0';
    if (radioObj != null){
     	  for (i=0; i<radioObj.length; i++) {
              if (radioObj[i].checked==true){
                   retVal = radioObj[i].value;
   			    break;
              }
         }
     }  
	 return retVal;      
}

function markSelected(droplist, sel){
    var  i = 0;
	if (droplist != null){
      for (i=0; i < droplist.options.length; i++){
   	    if (sel == droplist.options[i].value){
   		   droplist.options[i].selected=true;
   		   break;
   		}
      }
	}
	 return true;
}

function markClicked(radioObjs, radioClk){
    var  i = 0;
	if (radioObjs != null){
      for (i=0; i<radioObjs.length; i++) {
         if (radioObjs[i].value==radioClk){
            radioObjs[i].checked=true;
            break;
         }
      }
	}
	return true; 
} 
  
function loadImages(){
    	
	if (document.images){
		
		gyroSbs = new Image();
		gyroSync = new Image();		
		gyroNmea = new Image();
		modRJ45 = new Image();
		modTs1 = new Image();
		modTs2 = new Image();
		blkzone = new Image();
		rearPort = new Image();
		gxRearPort = new Image();
		gxNmeaPort = new Image();
		
		gyroSbs.src='image/mxpGyroSbsPort.jpg';
	    gyroSync.src='image/mxpGyroPort.jpg';	
		gyroNmea.src='image/nmeaGyroPort.jpg';
		modRJ45.src='image/mxpModPort.jpg';
		modTs1.src='image/ts1ModPort.jpg';
		modTs2.src='image/ts2ModPort.jpg';
		blkzone.src='image/blkzone.jpg';
		rearPort.src='image/mxpRearPort.jpg';
		gxRearPort.src='image/gmxpNmeaGyroPort.jpg';
		gxNmeaPort.src='image/gmxpRearPort.jpg';
	 }
}

function getGyroSbsImg(){
	return gyroSbs.src; 
}

function getGyroSyncImg(){
	return gyroSync.src; 
}

function getGyroNmeaImg(){
	return gyroNmea.src; 
}

function getGxNmeaPortImg(){
	return gxNmeaPort.src; 
}

function getModRJ45Img(){
	return modRJ45.src; 
}

function getModTs1Img(){
	return modTs1.src; 
}

function getModTs2Img(){
	return modTs2.src; 
}

function getBlkzoneImg(){
	return blkzone.src; 
}

function getRearPortImg(){
	return rearPort.src; 
}

function getGxRearPortImg(){
	return gxRearPort.src; 
}
