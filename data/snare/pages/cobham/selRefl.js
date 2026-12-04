/***************************************************************************
//! 
//! selRefl.js
//! 
//! define variables and functions for Reflector selection
//!
//! author: Fwu
//!
//! created: 8/21/2012
//! last updated: 8/21/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/ 
  
var selReflector = "PRIMARY_REFLECTOR";

function performReflClkSel(){
    
	 var radioClk = document.getElementById('selantClk').value;
     var radioObjs = document.reflform.elements["selant"];	 
	 selReflector = radioClk;
	 parent.markClicked(radioObjs, radioClk); 

	 grayoutSecRefl();
	 
	 if (radioClk=="PRIMARY_REFLECTOR"){
	     populateSys(1);
	 }else{
	     populateSys(2);
	 }
  }
  
 
  function populateSys(priSecIndicator){
  	  
     var selantSel ='PRIMARY_REFLECTOR';
     if (priSecIndicator==2){
	    selantSel ='SECONDARY_REFLECTOR';
	 }
     var url='cgi-bin/getSysPriSecParams?reflectorSel='+selantSel;
 	 var xmlhttp = parent.getAjaxReqObj();
  
     xmlhttp.open('GET',url.replace(/\0+$/,''),false);    
     try{
    	 xmlhttp.send(null);
     }catch(e){
    	 //
     }
     
     if (xmlhttp.readyState == 4) {  
        if (xmlhttp.status==200){ 	        	
        	setTimeout('refreshReflPage()',500);
        } else{
        	xmlhttp.abort();
        	//refreshReflPage();
        	setTimeout('refreshReflPage()',1000);
        }
     }
  }
  
  function refreshReflPage(){
      document.getElementById('reflcfgview').src='Reflectors.html';
  }
  
  function loadReflParams(selant){

      if(selant==2){
	     selReflector="SECONDARY_REFLECTOR";
	  }else{
	     selReflector="PRIMARY_REFLECTOR";
	  }
	  populateSys(selant); 	  
  }

  function getSelReflector(){
      return selReflector;
  }
  
  