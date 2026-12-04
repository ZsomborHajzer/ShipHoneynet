/***************************************************************************
//! 
//! clicmd.js
//! 
//! define variables and functions for executing single CLI command
//!
//! author: Fwu
//!
//! created: 5/26/2011
//! last updated: 5/30/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/   

 function checkDisablePg(){
	 if (parent.isSysLocked()){
		  disablePage();
	 }
 }

 function exeKeyInCmd(){
   
       var cliCmdParam = document.getElementById('cmdparam').value;

 	   if (cliCmdParam == ''){
	      alert('Please type in a CLI command');
		  return false;
	   }
   
	   cliCmdParam = cliCmdParam.toUpperCase();
	
	   if (cliCmdParam.indexOf('REBOOT') != -1){   
		   if (parent.isSysAdmin()){
		       alert('Not authorized to reboot the system');
		       return false;   
	       }else {
		       rebootAll();
		   }
	   }else{
		   exeCmd(cliCmdParam);
	   }
   }

  function exeCmd(cliCmdParam){
	  
	  var url='cgi-bin/cmdDiag'; 
      var grandParent = false;
      var xmlhttp;
	  
	  if (cliCmdParam.indexOf('&')){
		  cliCmdParam = cliCmdParam.replace('&','%26');
	  }
	  
      var urlParams = 'cmdparam='.concat(cliCmdParam);
      
      try{
    	  xmlhttp = parent.getAjaxReqObj();
      }catch(e){
    	  xmlhttp = parent.parent.getAjaxReqObj();
    	  grandParent = true;
      }
      
      if (grandParent){
    	  if (!parent.parent.serverAlive){	
   		      alert(parent.parent.serverDnMsg); 
   		     return false;
   	      }  
      }else{
    	  if (!parent.serverAlive){	
   		     alert(parent.serverDnMsg); 
   		     return false;
   	      }  
      }
      
      xmlhttp.onreadystatechange=function(){
      if (xmlhttp.readyState==4){
            if (xmlhttp.status==200){
            	
               var resp=null;
               try{
            	   
            	   if (grandParent){
            	        resp = parent.parent.trimLeadingBlankElements(xmlhttp.responseText); 
            	   }else{
            		    resp = parent.trimLeadingBlankElements(xmlhttp.responseText);
            	   }
               }catch(e){
             	   //
               }
                         
               if (resp == null || (resp != null && resp.length < 1 )){
            	   resp ='Command executed successfully';
               }
 
               if ( document.getElementById('resp')!= null){
            	   document.getElementById('resp').value = resp;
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
  
          
  function cliCmdEnterKey(e){
	  
     var key = parent.allEvent(e).keyCode; 
      
     if (key == 13) {	 
    	 exeKeyInCmd();
    	 return false;
     }else{
        return true;
	 }
  } 
  
  
  function exeGraphKeyInCmd(){
	   
       var cliCmdParam = document.getElementById('cmdparam').value;

	   if (cliCmdParam == ''){
	      alert('Please type in a CLI command');
		  return false;
	   }
	   
	   cliCmdParam = cliCmdParam.toUpperCase();
	   
	   if (cliCmdParam.indexOf('SET') == -1){
		  alert('Can execut SET comand only within grah pages');
		  return false;
	   }
  
       exeCmd(cliCmdParam);
  }
  
  function cliCmdGraphEnterKey(e){
	  
     var key = parent.parent.allEvent(e).keyCode; 
     
     if (key == 13) {    	 
    	 exeGraphKeyInCmd();
    	 return false;
     }else{
        return true;
	 }
  } 
  
  function downloadCliManual(){
	    var left = (screen.width/2) - 100;
	    var top = (screen.height/2) - 100;
  		var url = 'https://share.seatel.com/app?operation=pubopp&amp;id=1389728482158X192A168A0A99FiYhs';
	
	    window.open (url, 'PopWin', 'toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=yes, copyhistory=no, top='+top+', left='+left);
  }	
  
  