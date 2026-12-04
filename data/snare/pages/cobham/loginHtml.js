/***************************************************************************
//! 
//! loginHtml.js
//! 
//! define variables and functions for generating login input
//!
//! author: Fwu
//!
//! created: 2/6/2013
//! last updated: 2/21/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2013 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

function showLogin(){
	   
     var pwdd = document.loginform.elements['pwdd'].value; 
     var wizard = document.loginform.elements['wizard'].value;  
     var loginHtml="<table cellspacing='0' cellpadding='0'>";
      
     if (wizard == 'ON'){
    	 
    	 loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";    
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
         loginHtml+="<tr><td colspan='6'><span id='xlgfont'>Welcome to Commissioning Wizard</span></td></tr>"; 
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
         loginHtml+="<tr>"; 
         loginHtml+="    <td align='right' colspan='6'><button type='button' class='hbtnmd0' onClick='startWizard();'><span id='lgfont'>Start</span></button></td>"; 	  
         loginHtml+="</tr>";
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>"; 
 	 
     }else if (pwdd == 'ON'){
    	 
    	 loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";    
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";     
         loginHtml+="<tr>"; 
         loginHtml+="    <td align='center' colspan='6'><button type='button' id='dealerBtn' name='dealerBtn' class='btnmd0' onClick='goMenuByBtn(3);'>Dealer</button>&nbsp;&nbsp;&nbsp;<button type='button' id='sysadminBtn' name='sysadminBtn' class='btnmd0' onClick='goMenuByBtn(2);'>SysAdmin</button>&nbsp;&nbsp;&nbsp;<button type='button' id='userBtn' name='userBtn' class='btnmd0' onClick='goMenuByBtn(1);'>User</button></td>"; 	  
         loginHtml+="</tr>";
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";    
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
 
     }else{
    	 
    	 loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";    
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>";  
         loginHtml+="<tr>"; 
         loginHtml+="   <td align='right' colspan='3'>Login Id &nbsp;</td><td align='left' colspan='3'><input type='text' id='userid' name='userid' value='' size='15' maxlength='25'></td>"; 
         loginHtml+="</tr>"; 
         loginHtml+="<tr>";   
         loginHtml+="   <td align='right' colspan='3'>Password &nbsp;</td><td align='left' colspan='3'><input type='password' id='pwd' name='pwd' value='' size='15' maxlength='25' OnKeyPress='handleEnterKey(event);'></td>"; 	 
         loginHtml+="</tr>"; 
         loginHtml+="<tr><td colspan='6'>&nbsp;</td></tr>"; 
         loginHtml+="<tr>"; 
         loginHtml+="    <td align='center' colspan='6'><button type='button' id='submitBtn' name='submitBtn' class='btnsm' onClick='if (validateInput()){goMenu();}'>Submit</button>&nbsp;<button type='button' id='cancelBtn' name='cancelBtn' class='btnsm' onClick='clearInput();'>Cancel</button></td>"; 	  
         loginHtml+="</tr>"; 
	    
     }	    
     
     loginHtml+="</table>";
 	  
 	 var d = document.getElementById('idpwdbtndiv');
 	 d.innerHTML = loginHtml; 
 	
 	 if (pwdd == 'OFF' && wizard == 'OFF'){
 	    start();
 	 }
 	 
 	 
     if (navigator.appVersion.indexOf('MSIE 6.') != -1){
    	 
         var ajaxReqObj; 
         try { 
             // IE, Firefox, Safari, Chrome and Opera
        	 ajaxReqObj = new XMLHttpRequest(); 
         } catch (e) { 
             // old IE  
        	 // it seems that some capabilities available on Windows XP are no longer available on Windows 7.
        	 // it looks that Window7 and newer window versions do not support ajaxReqObj = new ActiveXObject("Msxml2.XMLHTTP") or  ajaxReqObj = new ActiveXObject("Microsoft.XMLHTTP") any more   	
        	 // therefore, need code below....
           	 if (ajaxReqObj == null || ajaxReqObj == 'undefined'){
           		 
        		 alert('Your browser is too old to support some features. Please upgrade.');
         
        		 if (pwdd == 'ON'){
        			 document.getElementById('dealerBtn').disabled = true;
            		 document.getElementById('sysadminBtn').disabled=true;
            		 document.getElementById('userBtn').disabled=true;       			 
        		 }else{        
	        		 document.getElementById('userid').disabled = true;
	        		 document.getElementById('pwd').disabled = true;
	        		 document.getElementById('submitBtn').disabled=true;
	        		 document.getElementById('cancelBtn').disabled=true;
        		 }
        	 }       	        	 
         }
    	 
 	    return false;   
 	 }
 	 
 }

 function startWizard(){
	 window.location.href='Wizard.html';
 }
  
