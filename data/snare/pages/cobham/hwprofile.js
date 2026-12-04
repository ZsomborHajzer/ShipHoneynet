/***************************************************************************GET
//! 
//! hwprofile.js
//! 
//! define variables and functions for hardware profile management
//!
//! author: Fwu
//!
//! created: 9/27/2011
//! last updated: 1/29/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
 
  function init(){
	  
	  displaySecRefl(); 
	  
	  if (parent.parent.isSysLocked()){
	     disablePage();
	  }
  }

  function displaySecRefl(){
	  
      var numrefl = document.getElementById('pfnumrefl').value;  
      
      if (numrefl == 2){	  
          document.getElementById('pSecRef').style.visibility = 'visible'; 
      }else{
          document.getElementById('pSecRef').style.visibility = 'hidden';
      }
  }

  function setProfile(){
	  
	   var url='cgi-bin/setProfileCurrent';
	   var xmlhttp = parent.parent.getAjaxReqObj();
	   var isgx = 'false';
	   
	   try{
		   isgx = document.getElementById('isgx').value; 
	   }catch(e){
		   isgx = 'false';
	   }
	   
	   if (!parent.parent.serverAlive){	
		   alert(parent.parent.serverDnMsg); 
		   return false;
	   }   
	
       xmlhttp.open('GET.html',url,false);
       xmlhttp.send(null);
        
       if (xmlhttp.readyState == 4) {   
           if (xmlhttp.status==200){        	   
        	  
              var errMsg=null;
              try{
            	   errMsg = parent.parent.trimLeadingBlankElements(xmlhttp.responseText);
              }catch(e){
            	   //
              }
        	  
        	  if (errMsg == 'goLogin'){
        		  alert('Profile not active yet. Login first please');
        		  parent.parent.location.href='Login.html';
        	  }else if (errMsg != 'OK'){
			      alert('Failed to set profile');
			  }else{
				  if (isgx=='true'){
					  rebootAll(); 
				  }else{
					  alert('Profile is active');
					  rebootAll(); 
				  }
			  }
        	  
      	   }else{ 
      		  xmlhttp.abort();
           } 
      }  
  }
  
 function answerYes(ans){
	 
	goShowHideMsg();
	
	if (ans==1){	
		setProfile();
	}
 }
 
 function goShowHideMsg(){
	 var msgLayer = document.getElementById('msgnotify');
	 parent.parent.showHideMsg(msgLayer);
 }
 
 function rebootAll(){
     parent.parent.startSysReboot();
 }
 
 

 