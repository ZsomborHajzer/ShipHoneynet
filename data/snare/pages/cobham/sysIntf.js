/***************************************************************************
//! 
//! sysIntf.js
//! 
//! define variables and functions for Communication Interfaces
//!
//! author: Fwu
//!
//! created: 4/6/2011
//! last updated: 5/15/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
     
  var selant ='PRIMARY_REFLECTOR';
  var selModemType;
  var touched = [];
 
  function initLoad(){  
	  performChkSel();
	  colorNewIp();
	  showModemIo(0);
  }
  
  function saveData(){
  
     if ( touched.length ) {
        var ip_id = touched[0]; 
        if ( ip_id == 'ip' || ip_id == 'bucip' || ip_id == 'gateway' ) {
            verifyIpMaskGw(1);
        }
        else if ( ip_id == 'netmask' ) {
            verifyIpMaskGw(2);
        }
        
        touched = [];
     }
  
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
			   }else{
				   reapplyGrayout();
				   colorNewIp();			  
			   }
			   disableRadioBtns();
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
	  
	  
  
  function colorNewIp(){
	  
	 if (!isSame('ip')){	 
		document.getElementById('ip').style.color='red';
		document.getElementById('ip').focus(); 
	 } 
	
	 if (!isSame('netmask')){	 
		document.getElementById('netmask').style.color='red';
		document.getElementById('netmask').focus(); 
	 } 
	 
	 if (!isSame('gateway')){	 
		document.getElementById('gateway').style.color='red';
		document.getElementById('gateway').focus(); 
	 } 
	 
	 if (!isSame('httpport')){	 
		document.getElementById('httpport').style.color='red';
		document.getElementById('httpport').focus(); 
     } 
	 
	 if (!isSame('httpsport')){	 
		document.getElementById('httpsport').style.color='red';
		document.getElementById('httpsport').focus(); 
	 } 
  }
  
  function isSame(id){
	  
	 var oldId = id.concat('old');
	 var newVal = document.getElementById(id).value;
	 var oldVal = document.getElementById(oldId).value;
	   	
	 if (newVal!=oldVal){
        return false;
	 }else{
		return true; 
	 } 
  }
  
 
  function validParams(){
  
	  var httpport = document.getElementById('httpport').value;
	  var httpsport = document.getElementById('httpsport').value;
	  var udpport = document.getElementById('udpport').value;
	  var tcpport0 = document.getElementById('tcpport0').value;
	  var tcpport1 = document.getElementById('tcpport1').value;
	  var tcpport2 = document.getElementById('tcpport2').value;
	  var tcpport3 = document.getElementById('tcpport3').value;
	  var interval1 = document.getElementById('interval1').value;
	  var interval2 = document.getElementById('interval2').value;
	  var interval3 = document.getElementById('interval3').value;
	  var interval4 = document.getElementById('interval4').value;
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
	  var invalidAddr = false;
	  var addrs = new Array("ip","netmask","gateway","dnsip","bucip");
	  var tmlValStr,tmpVal;
	 
	  for (i=0; i < addrs.length; i++){
	      tmlValStr = document.getElementById(addrs[i]).value;
    	  tmpVal = tmlValStr.split(".");
    	  for (j=0; j < tmpVal.length; j++){  
    	     if (isNaN(tmpVal[j])){
			    invalidAddr = true;
			    break;
    		 }
    	  }
		  if (invalidAddr){
	          alert('Ip address, netmask, gateway, port and NMEA interval can only contain character . and number'); 
    		  return false; 
	      }
	  }
	  
	  var invalidinput = false;
	  var userkeyin = new Array("httpport","httpsport","udpport","tcpport0","tcpport1","tcpport2","tcpport3","interval4","interval1","interval2","interval3");

	  for (i=0; i < userkeyin.length; i++){
	      tmpVal = document.getElementById(userkeyin[i]).value;
    	  if (isNaN(tmpVal)){
			    invalidinput = true;
			    break;
    	   }
	  }
	  
	  if ((manualgyro.length > 0 && isNaN(manualgyro)) || manualgyro.length == 0){
		  alert('Manual Heading or Initial should be a number');
		  return false;
	  }
	  
	  //if (isNaN(manualgyro)){
		//  alert('Manual heading should be a number'); 
		//  return false; 
	  //}
	  
	  if (invalidinput){
	       alert('Port and NMEA interval should be a number'); 
    	   return false; 
	  }
	  
	  if ((httpport < 0 || httpport > 65535) 
	     || (httpsport < 0 || httpsport > 65535) 
		 || (udpport < 0 || udpport > 65535) 
		 || (tcpport0 < 0 || tcpport0 > 65535) 
		 || (tcpport1 < 0 || tcpport1 > 65535) 
		 || (tcpport2 < 0 || tcpport2 > 65535) 
		 || (tcpport3 < 0 || tcpport3 > 65535)){
		 alert('Valid port range is from 0 to 65535');
		 return false; 
	  }	 
		 
	  if ((interval4 < 0 || interval4 > 10) 
	     || (interval1 < 0 || interval1 > 10) 
		 || (interval2 < 0 || interval2 > 10) 
		 || (interval3 < 0 || interval3 > 10)){
	     alert('Valid NMEA interval is from 0 to 10'); 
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
	  
	  	   
      var dropLstObjs = document.intcfgform.elements['xmodemio']; 
      var xmodemio = parent.getSelValue(dropLstObjs);
		  
      var radioLst = new Array("lockinvolt","lockinpull");
      var radioClk;
      var radioObjs;
      var  i = 0;
      var lockinvolt,lockinpull;  
      
      for (i=0; i < radioLst.length; i++){
	  	    var radioObjId = radioLst[i];
	  	    var radioObjClk = radioLst[i].concat('Clk');
	        radioClk = document.intcfgform.elements[radioObjClk].value;
	        radioObjs = document.intcfgform.elements[radioObjId]; 
	        
	        if (radioObjId == 'lockinvolt'){
	        	lockinvolt = parent.getClkValue(radioObjs, radioClk);
	        }else if (radioObjId == 'lockinpull'){
	        	lockinpull = parent.getClkValue(radioObjs, radioClk); 	        	       
	        }
      }
	       
	  if ((xmodemio == 'TMS_1' || xmodemio == 'TMS_2') && lockinpull == 'ON' && lockinvolt != '12V' ){
		  alert('When lock input 12V pull up is ON, lock input voltage cannot be 3V or 5V'); 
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
  
	  var ip = document.getElementById('ip').value;
	  var netmask = document.getElementById('netmask').value;
	  var gateway = document.getElementById('gateway').value;
	  var dnsip = document.getElementById('dnsip').value;
	  var bucip = document.getElementById('bucip').value;
	  var httpport = document.getElementById('httpport').value;
	  var httpsport = document.getElementById('httpsport').value;
	  var udpport = document.getElementById('udpport').value;
	  var tcpport0 = document.getElementById('tcpport0').value;
	  var tcpport1 = document.getElementById('tcpport1').value;
	  var tcpport2 = document.getElementById('tcpport2').value;
	  var tcpport3 = document.getElementById('tcpport3').value;
	  var interval1 = document.getElementById('interval1').value;
	  var interval2 = document.getElementById('interval2').value;
	  var interval3 = document.getElementById('interval3').value;
	  var interval4 = document.getElementById('interval4').value;
	  var tcps0 = document.getElementById('tcps0').value;
	  var tcps1 = document.getElementById('tcps1').value;
	  var tcps2 = document.getElementById('tcps2').value;
	  var tcps3 = document.getElementById('tcps3').value;
	  var alarm1c = document.getElementById('alarm1c').value;
	  var alarm2c = document.getElementById('alarm2c').value;
	  var obm_modem_enable = document.getElementById('obm_modem_enable').value;

	  
	  var manualgyro = 0;
	  try{
		  manualgyro = document.getElementById('manualgyro').value;
	  }catch(e){
		  manualgyro = 0;
	  }
	  
	  var shplongt = document.getElementById('shplongt').value;
	  var shplat = document.getElementById('shplat').value;
	  	  
	  var udpe,httpe,httpse,tcpe0,tcpe1,tcpe2,tcpe3,flowctl,tcpmode0,tcpmode1,tcpmode2,tcpmode3,rfmc,passthr,aux232,obm,nmea,mxpconsole,icuconsole,hdgid,msg1,msg2,msg3,msg4,consolemode,usbmode,gyro,xmodemlock,lockinpol,lockinvolt,lockinpull,blkoutpol,blkoutpull,xmodemtype,xmodemio,gyroport,gpsport,gpsid,alarm1e,alarm2e,obm_modem_enable;
	  var chkBoxs = new Array("udpe", "httpe", "httpse", "tcpe0", "tcpe1", "tcpe2", "tcpe3", "flowctl","alarm1e","alarm2e","obm_modem_enable");	
	  var chkObj;
	  var clkVal='OFF';
	  
	  for (i=0; i < chkBoxs.length; i++){
		  
		   chkObj = document.intcfgform.elements[chkBoxs[i]];
	       if (chkObj.checked){
	    	  clkVal = 'ON';
	       }else{
	    	  clkVal = 'OFF';
	       }
	      
		   if (chkBoxs[i] == 'udpe'){
			   udpe = clkVal;
		   }else if (chkBoxs[i] == 'httpe'){
			   httpe = clkVal;
		   }else if (chkBoxs[i] == 'httpse'){
			   httpse = clkVal;
		   }else if (chkBoxs[i] == 'tcpe0'){
			   tcpe0 = clkVal;	   
		   }else if (chkBoxs[i] == 'tcpe1'){
			   tcpe1 = clkVal;
		   }else if (chkBoxs[i] == 'tcpe2'){
			   tcpe2 = clkVal;
		   }else if (chkBoxs[i] == 'tcpe3'){
			   tcpe3 = clkVal;
		   }else if (chkBoxs[i] == 'flowctl'){
			   flowctl = clkVal;
		   }else if (chkBoxs[i] == 'alarm1e'){
			   alarm1e = clkVal;
		   }else if (chkBoxs[i] == 'alarm2e'){
			   alarm2e = clkVal;
		   }else if (chkBoxs[i] == 'obm_modem_enable'){
			   obm_modem_enable = clkVal;
		   }
	  }
	  
	  var dropLst = new Array("tcpmode0", "tcpmode1", "tcpmode2", "tcpmode3", "rfmc", "passthr", "aux232", "obm", "nmea", "mxpconsole","icuconsole", "hdgid", "msg1", "msg2", "msg3", "msg4","consolemode", "usbmode", "gyro","xmodemtype","xmodemio","gyroport","gpsport","gpsid");
      var dropLstObjs,selectObjId;
	  var j = 0;
	  
      for (j=0; j < dropLst.length; j++){
 	 
     	   selectObjId = dropLst[j];
           dropLstObjs = document.intcfgform.elements[selectObjId]; 
     	   
     	   if (selectObjId == 'tcpmode0'){
               tcpmode0 = parent.getSelValue(dropLstObjs);
     	   }else if (selectObjId == 'tcpmode1'){
  		   		tcpmode1 = parent.getSelValue(dropLstObjs);
    	   }else if (selectObjId == 'tcpmode2'){
  		   	    tcpmode2 = parent.getSelValue(dropLstObjs);
           }else if (selectObjId == 'tcpmode3'){
  		   	   tcpmode3 = parent.getSelValue(dropLstObjs);	   
     	   }else if (selectObjId == 'rfmc'){
  		   		rfmc = parent.getSelValue(dropLstObjs);
    	   }else if (selectObjId == 'passthr'){
  		   	    passthr = parent.getSelValue(dropLstObjs);
           }else if (selectObjId == 'aux232'){
  		   	   aux232 = parent.getSelValue(dropLstObjs);
     	   }else if (selectObjId == 'obm'){
  		   		obm = parent.getSelValue(dropLstObjs);
    	   }else if (selectObjId == 'nmea'){
  		   	    nmea = parent.getSelValue(dropLstObjs);
           }else if (selectObjId == 'mxpconsole'){
  		   	    mxpconsole = parent.getSelValue(dropLstObjs);	
           }else if (selectObjId == 'icuconsole'){
 		   	    icuconsole = parent.getSelValue(dropLstObjs);			    
    	   }else if (selectObjId == 'hdgid'){
  		   	    hdgid = parent.getSelValue(dropLstObjs);   	    
           }else if (selectObjId == 'msg4'){
  		   	    msg4 = parent.getSelValue(dropLstObjs);	   
     	   }else if (selectObjId == 'msg1'){
  		   		msg1 = parent.getSelValue(dropLstObjs);
    	   }else if (selectObjId == 'msg2'){
  		   	    msg2 = parent.getSelValue(dropLstObjs);
           }else if (selectObjId == 'msg3'){
  		   	    msg3 = parent.getSelValue(dropLstObjs);
           }else if (selectObjId == 'consolemode'){
		   		consolemode = parent.getSelValue(dropLstObjs);
     	   }else if (selectObjId == 'usbmode'){
  		   		usbmode = parent.getSelValue(dropLstObjs);
    	   }else if (selectObjId == 'gyro'){
  		   	    gyro = parent.getSelValue(dropLstObjs);
    	   }else if (selectObjId == 'xmodemtype'){
    		   xmodemtype = parent.getSelValue(dropLstObjs);
    		   selModemType = xmodemtype;
    	   }else if (selectObjId == 'xmodemio'){
    		   xmodemio = parent.getSelValue(dropLstObjs);
      	   }else if (selectObjId == 'gyroport'){
      		   gyroport = parent.getSelValue(dropLstObjs);
      	   }else if (selectObjId == 'gpsport'){
      		   gpsport = parent.getSelValue(dropLstObjs);
      	   }else if (selectObjId == 'gpsid'){		   
      		   if (gpsport != 'INTERNAL'){
      			   gpsid = parent.getSelValue(dropLstObjs);
      		   }else{
      			   gpsid ='RMC';
      		   }    		     
           }
      }
      
      var radioLst = new Array("selant","xmodemlock","lockinpol","lockinvolt","lockinpull","blkoutpol","blkoutpull");
      var radioClk,radioObjs,radioObjId,radioObjClk;
	  var i = 0;
      
      for (i=0; i < radioLst.length; i++){
	  
  	    radioObjId = radioLst[i];
  	    radioObjClk = radioLst[i].concat('Clk');
        radioClk = document.intcfgform.elements[radioObjClk].value;
        radioObjs = document.intcfgform.elements[radioObjId]; 
        
        if (radioObjId == 'selant'){
        	selant = parent.getClkValue(radioObjs, radioClk);      
        }else if (radioObjId == 'xmodemlock'){
        	xmodemlock = parent.getClkValue(radioObjs, radioClk);
        }else if (radioObjId == 'lockinpol'){
        	lockinpol = parent.getClkValue(radioObjs, radioClk);
        }else if (radioObjId == 'lockinvolt'){
        	lockinvolt = parent.getClkValue(radioObjs, radioClk);
        }else if (radioObjId == 'lockinpull'){
        	lockinpull = parent.getClkValue(radioObjs, radioClk); 	        	
        }else if (radioObjId == 'blkoutpol'){
        	blkoutpol = parent.getClkValue(radioObjs, radioClk);
        }else if (radioObjId == 'blkoutpull'){
        	blkoutpull = parent.getClkValue(radioObjs, radioClk);	 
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
      
	  var urlParams='ip='.concat(ip).concat('&netmask=').concat(netmask).concat('&gateway=').concat(gateway).concat('&dnsip=').concat(dnsip).concat('&bucip=').concat(bucip)
	  .concat('&udpport=').concat(udpport).concat('&httpport=').concat(httpport).concat('&httpsport=').concat(httpsport)
	  .concat('&tcpport0=').concat(tcpport0).concat('&tcpport1=').concat(tcpport1).concat('&tcpport2=').concat(tcpport2).concat('&tcpport3=').concat(tcpport3)
	  .concat('&interval1=').concat(interval1).concat('&interval2=').concat(interval2).concat('&interval3=').concat(interval3).concat('&interval4=').concat(interval4)
	  .concat('&udpe=').concat(udpe).concat('&httpe=').concat(httpe).concat('&httpse=').concat(httpse)
	  .concat('&tcpe0=').concat(tcpe0).concat('&tcpe1=').concat(tcpe1).concat('&tcpe2=').concat(tcpe2).concat('&tcpe3=').concat(tcpe3)
	  .concat('&tcps0=').concat(tcps0).concat('&tcps1=').concat(tcps1).concat('&tcps2=').concat(tcps2).concat('&tcps3=').concat(tcps3).concat('&flowctl=').concat(flowctl).concat('&obm_modem_enable=').concat(obm_modem_enable)
	  .concat('&tcpmode0=').concat(tcpmode0).concat('&tcpmode1=').concat(tcpmode1).concat('&tcpmode2=').concat(tcpmode2).concat('&tcpmode3=').concat(tcpmode3)
	  .concat('&rfmc=').concat(rfmc).concat('&passthr=').concat(passthr).concat('&aux232=').concat(aux232).concat('&obm=').concat(obm).concat('&nmea=').concat(nmea).concat('&mxpconsole=').concat(mxpconsole)
	  .concat('&hdgid=').concat(hdgid).concat('&shplongt=').concat(shplongt).concat('&shplat=').concat(shplat).concat('&icuconsole=').concat(icuconsole)
	  .concat('&msg4=').concat(msg4).concat('&msg1=').concat(msg1).concat('&msg2=').concat(msg2).concat('&msg3=').concat(msg3)
	  .concat('&usbmode=').concat(usbmode).concat('&gyro=').concat(gyro).concat('&manualgyro=').concat(manualgyro)
	  .concat('&selant=').concat(selant).concat('&xmodemlock=').concat(xmodemlock).concat('&lockinpol=').concat(lockinpol).concat('&lockinvolt=').concat(lockinvolt).concat('&lockinpull=').concat(lockinpull)
	  .concat('&blkoutpol=').concat(blkoutpol).concat('&blkoutpull=').concat(blkoutpull).concat('&xmodemtype=').concat(xmodemtype).concat('&xmodemio=').concat(xmodemio)
	  .concat('&consolemode=').concat(consolemode).concat('&gyroport=').concat(gyroport).concat('&gpsport=').concat(gpsport).concat('&gpsid=').concat(gpsid)
	  .concat('&alarm1e=').concat(alarm1e).concat('&alarm2e=').concat(alarm2e).concat('&alarm1c=').concat(alarm1c).concat('&alarm2c=').concat(alarm2c);
	  
	  
	  return urlParams;
	  
  }
  
function disableRadioBtns() {
	var temp = document.intcfgform.elements["xmodemtype"].selectedIndex;
	var mdmType = document.intcfgform.elements["xmodemtype"].options[temp].value;
	temp = document.intcfgform.elements["xmodemio"].selectedIndex;
	var mdmIO = document.intcfgform.elements["xmodemio"].options[temp].value;

	var radioButtons = new Array("lockinpol", "lockinvolt", "lockinpull", "blkoutpol", "blkoutpull");
	var i = 0, j = 0;

	if(!Array.prototype.indexOf) {
		Array.prototype.indexOf = function(obj, start) {
		for (var i = (start || 0), j = this.length; i < j; i++) {
			if (this[i] === obj) { return i; }
		}
		return -1;
		}
	}
	
	for (i = 0; i < document.intcfgform.elements.length; i++) {
		if (document.intcfgform.elements[i].id == "xmodemlock") {
			document.intcfgform.elements[i].disabled = false;
		}
		else if (radioButtons.indexOf(document.intcfgform.elements[i].id) >= 0) {
			document.intcfgform.elements[i].disabled = true;
		}
	}

	if (mdmType == "CUSTOM") {
		if (mdmIO == "MODEM_RJ45") {
			for (i = 0; i < document.intcfgform.elements.length; i++) {
				if (document.intcfgform.elements[i].id == "lockinpol" || document.intcfgform.elements[i].id == "blkoutpol") {
					document.intcfgform.elements[i].disabled = false;
				}
			}
		} else if (mdmIO == "TMS_2" || mdmIO == "TMS_1") {
			for (i = 0; i < document.intcfgform.elements.length; i++) {
				if (radioButtons.indexOf(document.intcfgform.elements[i].id) >= 0) {
					document.intcfgform.elements[i].disabled = false;
				}
			}
		}
	} 
}
	  
 
  function performChkSel(){
  
      var udpe = document.getElementById('udpe');
	  var httpe = document.getElementById('httpe');
	  var httpse = document.getElementById('httpse');
	  var tcpe0 = document.getElementById('tcpe0');
	  var tcpe1 = document.getElementById('tcpe1');
	  var tcpe2 = document.getElementById('tcpe2');
	  var tcpe3 = document.getElementById('tcpe3');
	  var tcps0 = document.getElementById('tcps0');
	  var tcps1 = document.getElementById('tcps1');
	  var tcps2 = document.getElementById('tcps2');
	  var tcps3 = document.getElementById('tcps3');
	  var flowctl = document.getElementById('flowctl'); 
	  var obm_modem_enable = document.getElementById('obm_modem_enable'); 
	  var chkBoxs = new Array("udpe", "httpe", "httpse", "flowctl", "tcpe0", "tcpe1", "tcpe2", "tcpe3","alarm1e","alarm2e","obm_modem_enable");		
	  var posHttp = -1;
	  var posUdp = -1;
	  var posTcp = -1;
	  var tcpIndex="0";
	  var chkObj,tcpPortId,tcpModeId,tcpSecureId,eId,imgId;
	
	  for (i=0; i < chkBoxs.length; i++){
	  
		  chkObj = document.intcfgform.elements[chkBoxs[i]];
		  posTcp = chkBoxs[i].indexOf('tcpe');
		  tcpIndex = chkBoxs[i].substring(chkBoxs[i].length-1,chkBoxs[i].length);	
		 
	      if (chkObj.value == 'ON'){
	    	  
	    	  chkObj.checked = true;
	    	  
	      }else if(!chkObj.checked){
		  
			 posHttp = chkBoxs[i].indexOf('http');
			 posUdp = chkBoxs[i].indexOf('udp');
			 
			 if (posTcp != -1){
			  	tcpPortId= chkBoxs[i].substring(0, 3).concat('port').concat(tcpIndex); 
				tcpModeId= chkBoxs[i].substring(0, 3).concat('mode').concat(tcpIndex);
			    document.getElementById(tcpPortId).disabled = true;
				document.getElementById(tcpModeId).disabled = true;
			 }else if (posHttp != -1 || posUdp != -1){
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
	      
	      if (posTcp != -1 && chkObj.checked){
    		  
			   eId='tcps'.concat(tcpIndex);
			   imgId='tcpsecure'.concat(tcpIndex);
			   if(document.getElementById(eId).value=='OFF'){
				   document.getElementById(imgId).src='image/unlock.jpg';
			   }else if(document.getElementById(eId).value=='ON'){
				   document.getElementById(imgId).src='image/lock.jpg';
			   }
    	  }else if (posTcp != -1 && !chkObj.checked){   		   
    		   tcpSecureId= chkBoxs[i].substring(0, 3).concat('secure').concat(tcpIndex);
			   document.getElementById(tcpSecureId).src='image/disablelock.jpg'; 	  
    	  }
	 }
	  
	  
	 var selDropLst = new Array("tcpmode0", "tcpmode1", "tcpmode2", "tcpmode3", "rfmc", "passthr", "aux232", "obm", "nmea", "mxpconsole", "icuconsole","msg4", "msg1", "msg2", "msg3", "consolemode", "usbmode", "gyro","xmodemtype","gpsport");
	 var sel,dropLstObj;
	 
	 for (i=0; i < selDropLst.length; i++){
	      sel = document.getElementById(selDropLst[i].concat('Sel')).value;
		  dropLstObj = document.intcfgform.elements[selDropLst[i]];
		  parent.markSelected(dropLstObj, sel);
		  	      
	      if(selDropLst[i].indexOf('tcpmode') != -1 && sel=='OPENAMIP'){
	    	  checkOpenAmip(i);
	      }
	 }
	  	 
     var radioLst = new Array("selant","xmodemlock","lockinpol","lockinvolt","lockinpull","blkoutpol","blkoutpull");
     var radioClk,radioObjs,radioObjId,radioObjClk;
	 
     for (i=0; i < radioLst.length; i++){
	   radioObjId=radioLst[i];
	   radioObjClk=radioLst[i].concat('Clk');
       radioClk = document.intcfgform.elements[radioObjClk].value;
       radioObjs = document.intcfgform.elements[radioObjId];	   
       parent.markClicked(radioObjs, radioClk);
     }
	 
     selant = document.intcfgform.elements['selantClk'].value;
	 selModemType = document.intcfgform.elements['xmodemtypeSel'].value;  
     grayoutSecRefl();
	 showManulGyroNmea();
	 showGpsId();
	 
	 if (parent.isSysLocked()){
		 disablePage();
	 }
	 
 }

 function performNmeaChkSel(){
	 var sel = document.getElementById('hdgidSel').value;
     var dropLstObj = document.intcfgform.elements["hdgid"];
     parent.markSelected(dropLstObj, sel);	 
	 
	 sel = document.getElementById('gyroportSel').value;
     dropLstObj = document.intcfgform.elements["gyroport"];
     parent.markSelected(dropLstObj, sel);	  
 }
  
 function performGpsIdChkSel(){
	 var sel = document.getElementById('gpsidSel').value;
     var dropLstObj = document.intcfgform.elements["gpsid"];
     parent.markSelected(dropLstObj, sel);	  
 }
 
 function reapplyGrayout(){
	  
	  var chkBoxs = new Array("tcpe0", "tcpe1", "tcpe2", "tcpe3");		
	  var posTcp = -1;
	  var tcpIndex="0";
	  var chkObj,tcpPortId,tcpModeId,tcpSecureId;
	  
	  for (i=0; i < chkBoxs.length; i++){
	  
		  chkObj = document.intcfgform.elements[chkBoxs[i]];
		  posTcp = chkBoxs[i].indexOf('tcpe');
		  tcpIndex = chkBoxs[i].substring(chkBoxs[i].length-1,chkBoxs[i].length);	
		 
	      if(!chkObj.checked && posTcp != -1){
		  
			  	tcpPortId= chkBoxs[i].substring(0, 3).concat('port').concat(tcpIndex); 
				tcpModeId= chkBoxs[i].substring(0, 3).concat('mode').concat(tcpIndex);
			    document.getElementById(tcpPortId).disabled=true;
				document.getElementById(tcpModeId).disabled=true;
			
    		    tcpSecureId= chkBoxs[i].substring(0, 3).concat('secure').concat(tcpIndex);
			    document.getElementById(tcpSecureId).src='image/disablelock.jpg'; 	  
		  }
	 }
	  
	 grayoutSecRefl();   
 }

 
function toggle(chkbox,id1,id2,id3) { 
	
    var toDisabled = (chkbox.checked) ? false : true; 
	document.getElementById(id1).disabled=toDisabled;
	document.getElementById(id2).disabled=toDisabled; 
	
	if (toDisabled){
	   var sel = document.getElementById(id2).value;	   
	   if(sel=='OPENAMIP'){
		   checkOpenAmip(i);
	   }else{
		   document.getElementById(id3).src='image/disablelock.jpg'; 
	   }
	}else{
	   var i = id3.substring(id3.length-1,id3.length);	
	   toggleLock(i, toDisabled);
	} 
} 


function checkOpenAmip(i){
	
	var eId='tcps'.concat(i);
	var selectObjId='tcpmode'.concat(i);	
    var dropLstObj = document.intcfgform.elements[selectObjId]; 
    var selval = parent.getSelValue(dropLstObj);
        
    if (selval=='OPENAMIP'){
    	var imgId='tcpsecure'.concat(i);
    	document.getElementById(imgId).src='image/unlock_gry.jpg';
    	document.getElementById(eId).value='OFF'
    }else{
    	unCheckOpenAmip(i);
    }
}

function unCheckOpenAmip(i){
	 
   var j=i;
   var eId='tcps'.concat(j);
   var imgId='tcpsecure'.concat(j);   
   var eImg = document.getElementsByTagName('img')[j].src;
   var imgs = eImg.split("index.html");
   var imgNum = imgs.length-1;
   var curImg = imgs[imgNum];
      
   if(curImg=='unlock_gry.jpg'){
      document.getElementById(imgId).src='image/unlock.jpg';
	  document.getElementById(eId).value='OFF'
   }
}

function toggleLock(i, toDisabled){
	 
   var j=i;
   var eId='tcps'.concat(j);
   var imgId='tcpsecure'.concat(j);   
   var eImg = document.getElementsByTagName('img')[j].src;
   var imgs = eImg.split("index.html");
   var imgNum = imgs.length-1;
   var curImg = imgs[imgNum];
   
   if(curImg=='lock.jpg'){
      document.getElementById(imgId).src='image/unlock.jpg';
	  document.getElementById(eId).value='OFF'
   }else if(curImg=='unlock.jpg'){
      document.getElementById(imgId).src='image/lock.jpg';
	  document.getElementById(eId).value='ON'
   }else if (curImg=='disablelock.jpg' && !toDisabled){
      if (document.getElementById(eId).value=='ON'){
	      document.getElementById(imgId).src='image/lock.jpg';
	  }else{
	      document.getElementById(imgId).src='image/unlock.jpg';
	  }
   }
}

function loadReflParams(selRef){

   if(selRef==2){
	   selant='SECONDARY_REFLECTOR';
   }else{
	   selant='PRIMARY_REFLECTOR';
   }
	 
   var url='cgi-bin/getSysPriSecParams?reflectorSel='.concat(selant);
   var xmlhttp = parent.getAjaxReqObj();

   xmlhttp.open('GET',url,false);
   xmlhttp.send(null);
    
   if (xmlhttp.readyState == 4) {   
       if (xmlhttp.status!=200){ 
   		  xmlhttp.abort();
       } 
    }
   
   window.location.reload(true);
    
}

function validateIP(elem) {
    var ipAddress = elem.value;
    var addresses = ipAddress.split('.');
    
    touched.push(elem.id);
    
    if ( addresses && addresses.length > 0 ) {
        if ( addresses.length == 4 ) {
            for ( var i = 0; i < addresses.length; i++ ) {
                var num = Number(addresses[i]);
                if ( ( isNaN(parseInt(addresses[i])) && !isFinite(parseInt(addresses[i])) ) || num < 0 || num > 255 ) {
                    alert(addresses[i] + ' must be a number between or equal to 0 or 255');
                    setTimeout(function() {
                        elem.focus();
                        elem.select();}, 50);
                    break;
                }
            }
        }
        else {
            alert('IP address '+ ipAddress + ' must be in the format ###.###.###.### where ### must be a number greater than or equal to zero and less than 256');
            setTimeout(function() {
                        elem.focus();
                        elem.select();}, 50);
        }
    }
    else {
        alert('IP address '+ ipAddress + 'is too short.');
        setTimeout(function() {
                        elem.focus();
                        elem.select(); }, 50);
    }
}

function verifyIpMaskGw(paramId){
	
	var url='cgi-bin/verifyIpMaskGw?';
	var toProceed = true;
	var ip = document.getElementById('ip').value;
	var bucip = document.getElementById('bucip').value;
	var netmask = document.getElementById('netmask').value;
	var gateway = document.getElementById('gateway').value;
	var ipold = document.getElementById('ipold').value;
	var netmaskold = document.getElementById('netmaskold').value;
	var gatewayold = document.getElementById('gatewayold').value;
	
	// only pass the param with changes for verification
	if (ip == ipold){
		ip = '';
	}
	if (netmask == netmaskold){
		netmask = '';
	}
	if (gateway == gatewayold){
		gateway = '';
	}
	
	url = url.concat('netmask=').concat(netmask).concat('&gateway=').concat(gateway);
	if (paramId == 5){  
		url = url.concat('&bucip=').concat(bucip);
	}else{
		url = url.concat('&ip=').concat(ip);
	}
    	
    var xmlhttp = parent.getAjaxReqObj();
    
    xmlhttp.open('GET',url,false);
    xmlhttp.send(null);
    
    if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 
    	     var resp = parent.trimLeadingBlankElements(xmlhttp.responseText);  		     
	         if (resp != null && resp != 'OK'){
	    	    toProceed = false;
	    	    alert(resp);
	         }
        } else{
    	    xmlhttp.abort();
        }
    }
    
    if (toProceed && (paramId == 1)){
	    showHideMsgIp(paramId);
    }else if (toProceed && paramId == 2){  
	    showHideMsgIp(paramId);
    }else if (toProceed && paramId == 3){
        showHideMsg();
    }
 }



function resetModemIoParams(selXmodType){

	var xmodemio,xmodemlock,lockinpol,lockinvolt,lockinpull,blkoutpol,blkoutpull,ioallow;
	var paramVals;  

    var url='cgi-bin/getXmodemIOParams?xmodemtype='.concat(selXmodType).concat('&selant=').concat(selant);
    var xmlhttp = parent.getAjaxReqObj();
    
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
    
 	for (i=0; i<spairs.length; i++)
	{
         
       var pairStr = spairs[i];   
       var pair = pairStr.split('=');
	  
       if (pair[0] == 'xmodemio'){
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
	   }else if (pair[0] == 'ioallow'){
		   ioallow = pair[1];	   	   
	   }
    }
 		
    var dropLstObj = document.intcfgform.elements['xmodemio'];
    document.getElementById('xmodemioSel').value = xmodemio;
    parent.markSelected(dropLstObj, xmodemio);	
	  
    var radioLst = new Array("xmodemlock","lockinpol","lockinvolt","lockinpull","blkoutpol","blkoutpull");
    var radioClk,radioObjs,radioObjId,radioObjClk;
    
    for (i=0; i < radioLst.length; i++){
	   radioObjId=radioLst[i];
	   radioObjClk=radioLst[i].concat('Clk');
	   
	   if (radioObjClk == 'xmodemlockClk'){
		   document.intcfgform.elements[radioObjClk].value = xmodemlock; 
	   }else if (radioObjClk == 'lockinpolClk'){
		   document.intcfgform.elements[radioObjClk].value = lockinpol;
	   }else if (radioObjClk == 'lockinvoltClk'){
		   document.intcfgform.elements[radioObjClk].value = lockinvolt;	   
	   }else if (radioObjClk == 'lockinpullClk'){
		   document.intcfgform.elements[radioObjClk].value = lockinpull;
	   }else if (radioObjClk == 'blkoutpolClk'){
		   document.intcfgform.elements[radioObjClk].value = blkoutpol;
	   }else if (radioObjClk == 'blkoutpullClk'){	   
		   document.intcfgform.elements[radioObjClk].value = blkoutpull;
	   }
	   
       radioClk = document.intcfgform.elements[radioObjClk].value;
       radioObjs = document.intcfgform.elements[radioObjId];	   
       parent.markClicked(radioObjs, radioClk);
    }
}


