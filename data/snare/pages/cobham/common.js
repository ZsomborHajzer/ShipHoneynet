/***************************************************************************
//! 
//! common.js
//! 
//! define variables and functions for common usage
//!
//! author: Fwu
//!
//! created: 2/2/2011
//! last update: 10/18/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
var t=0;
var popWin;

function loginCtl(){

     // following code will force user logout if last login-user becomes current login user.
	 // embedding those code in HTML page will speed up loading.
	
	 var keepgoing = true;
     var myId = getMyLoginId();
	 
	 if (myId == 'none'){
		 alert('Login first please');
	     parent.parent.location.href='Login.html';
	     keepgoing = false; 
	 }
	 
     //alert(' myId = ' + myId + '  ipLogin = ' +  ipLogin);	 
	 
	 //to enable single user login, uncomment out the following 3 lines 
	 /*
	   var ipLogin = document.getElementById('iplogin').value; 
	   if (keepgoing && myId != ipLogin){
   	     alert('The administrator has logged in, system will log you out');
         parent.location.href='Login.html';
        }
	 */
	 return keepgoing;
 }

 function goLogin(errMsg){
    var actionMsg=errMsg;
	   if (actionMsg == 'goLogin'){
		   alert('Not saved yet. Login first please');
		   parent.parent.location.href='Login.html';
	   }else{
		   alert(errMsg);
	   }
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
 
 function getSelValue(selObj){
     var retVal = '0';
     if (selObj != null){
        if ( selObj.selectedIndex != undefined && selObj.selectedIndex != 'undefined' ) {
            retVal= selObj.options[selObj.selectedIndex].value;
        }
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
 
 function stopXmlHttpReq(){
     clearTimeout(t);
 }
  
 function getSatAGC(){

     var agc=100;
	 var url='cgi-bin/getSatAGC';
      
     try {
       xmlhttp = new XMLHttpRequest();
     } catch (trymicrosoft) {
       alert('Failed to initilize XMLHttpRequest!');
     }
  
     xmlhttp.open('GET',url,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState == 4) {   
        if (xmlhttp.status==200){ 
        	agc = trimLeadingBlankElements(xmlhttp.responseText,'|'); 
    	}else{ 
    	    xmlhttp.abort();
    	    backlogin();
        } 
     }
     
     return agc;
 }
 
 function getMyLoginId(){

     var myId;
	 var url='cgi-bin/getMyLoginId';
	 var tmp;
      
     try {
       xmlhttp = new XMLHttpRequest();
     } catch (trymicrosoft) {
       alert('Failed to initilize XMLHttpRequest!');
     }
  
     xmlhttp.open('GET',url,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState == 4) {   
        if (xmlhttp.status==200){ 
        	myId=trimLeadingBlankElements(xmlhttp.responseText);
    	}else{ 
    	    xmlhttp.abort();
        } 
     }
     
     return myId;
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
 
 function displayLoading(){
    var left = (screen.width/2) - 100;
	var top = (screen.height/2) - 100;	
	var width  = 300;
	var height = 250;
	popWin = window.open('Loading.html','_blank','scrollbars=no,resizable=1,width='+width+',height='+height+',left='+left+',top='+top);  
 }
 
 function backlogin(){
	 window.location.href='Login.html';
 }
 
 function allEvent(e){
	  
	var evt= (window.event)? window.event: e;
	var eObj= evt;
	
	if(!evt || !evt.type){
	    return false;
	}
	
	if(eObj.type.indexOf('key')!= -1){
		if(eObj.type.indexOf('keypress')!= -1){
			eObj.key= (evt.keyCode)? evt.keyCode: ((evt.charCode)? evt.charCode: evt.which);
		}else{
		  eObj.key= evt.charCode;
		  if(eObj.key){ 
		    eObj.letter= String.fromCharCode(eObj.key);
		  }
		}  
	}
	return eObj;
 }
 
 function isIE(){
     if (navigator.appVersion.indexOf('MSIE') != -1){	 
	    return true;   
	 }else{
		 return false;
	 } 
 }
 
 function isIE9(){
     if (navigator.appVersion.indexOf('MSIE 9.') != -1){	 
	    return true;   
	 }else{
		 return false;
	 } 
 }
 
 function isSafari(){
	 if (navigator.appVersion.indexOf("Safari") != -1){	 
	    return true;   
	 }else{
		 return false;
	 } 
 }
 
 
 function isFF(){
     if (navigator.userAgent.indexOf('Firefox') != -1){
	    return true;   
	 }else{
		 return false;
	 } 
 }
 
 function isChrome(){
     if (navigator.userAgent.indexOf('Chrome') != -1){
	    return true;   
	 }else{
		 return false;
	 } 
 }
 
 function isHttps(){
	 var scheme = document.getElementById('scheme').value; 
	 if (scheme=='HTTPS'){
		 return true;
	 }else{
		 return false;
	 }
 }
 
  
 function showHideSave(p, progLayer){
		
	 if(progLayer.style.display=='none'){
		  progLayer.style.display='block';
		  progLayer.backgroundPosition='bottom';
		  progLayer.style.visibility = 'visible';
	 } else { 
		  progLayer.style.display='none';
	 }
	 toggleLinks(p);
 }
 
 function disablePage(){
	 
	 for (i=0;i<document.forms[0].length;i++) { 
        document.forms[0].elements[i].disabled=true; 
     } 
 }

 function enablePage(){ 
     for (i=0;i<document.forms[0].length;i++) { 
        document.forms[0].elements[i].disabled=false; 
     }  
 }

 function disableParentPage(){
	
	for (i=0;i<window.parent.document.forms[0].length;i++) { 
		parent.window.document.forms[0].elements[i].disabled=true; 
    } 
 }

 function enableParentPage(){ 
     for (i=0;i<window.parent.document.forms[0].length;i++) { 
    	parent.window.document.forms[0].elements[i].disabled=false;
     }  
 }
 
 function disableAnchor(disable, obj, level,hilevel){
	 
	  var href = obj.getAttribute('href');
	 
	  if(disable){
	    if(href && href != '' && href != null){
	       obj.setAttribute('href_bak', href);
	    }
	    obj.removeAttribute('href');
	    obj.style.color="#D8D8D8";
	    
	  }else{
	    obj.setAttribute('href', obj.attributes['href_bak'].nodeValue);
	    if (hilevel == 0){
	    	obj.style.color="#FFFFFF";
	    }else{
	    	obj.style.color="#8A084B";
	    }
	 }
 }
	 
 function toggleLinks(gp) {
	 
     var numlevel = 1;
	 if (gp != null){
		 numlevel = gp; 
	 }
	 
	 if (numlevel == 1){
		 setHref(0,0);
		 setHref(1,1);
	 }else {
		 setHref(0,1);
	 }
 }

 function setHref(level, hilevel) {
	 
	 var href;
	 var i = 0;
	 var linkObj;
	 var isForm;
	 var isParentForm; 
	 var objId = 'link';
	 var tackObjId = new Array("tackonbtn","tackoffbtn");
	 
	 // links
	 for (i=0; i <= 16; i++){
		 
		if (level == 0){
		 	try {
		 		linkObj = parent.window.document.getElementById(objId.concat(i));
		 	}catch(e){
		 		//Ok if no links in parent level
		 	} 	 	
	 	}else if (level == 1){
	 		try {
		 		linkObj = parent.window.parent.window.document.getElementById(objId.concat(i));
		 	}catch(e){
		 		//Ok if no links in granparent level
		 	} 
	 	}
		
		try{
			isForm = parent.window.document.forms[0];
		}catch(e){
	 		//Ok if no form in parent level
	 	} 
		
		try{
			isParentForm = parent.window.parent.window.document.forms[0];
		}catch(e){
	 		//Ok if no form in parent's parent level
	 	} 
		
	    if (linkObj != null){
				  
	    	 href = linkObj.getAttribute('href');
	    	
		     if(href && href != '' && href != null){
		    	 
		        disableAnchor(true,linkObj,level,hilevel);
		        
		        //track buttons
		        if (i < 2){
		        	
		        	if (level == 0 && isForm != null && isForm.elements[i] != null){
		        		isForm.elements[i].disabled=true; 
			        }else if (level == 1 && isParentForm != null && isParentForm.elements[i] != null){
			        	isParentForm.elements[i].disabled=true;
			        }    
		        }    
		        
		     }else{
		    	 
		        disableAnchor(false,linkObj,level,hilevel);
		        
		        //track buttons
		        if (i < 2){
		        	if (level == 0 && isForm != null && isForm.elements[i] != null){
		        		isForm.elements[i].disabled=false; 
		        	}else if (level == 1 && isParentForm != null && isParentForm.elements[i] != null){
		        		 isParentForm.elements[i].disabled=false; 
			        }
		        }
		        
		     }
	     }
	 } 
 }
 
 
 function showHideMsg(msgLayer){
	   
	   if(msgLayer.style.display=='none')
	   {
		   msgLayer.style.display='block';
		   msgLayer.backgroundPosition='top';
	   } else { 
		   msgLayer.style.display='none';
	   }
 }

 function showHideSubmit(p, progLayer){
		
	 if(progLayer.style.display=='none'){
		  progLayer.style.display='block';
		  progLayer.backgroundPosition='bottom';
		  progLayer.style.visibility = 'visible';
	 } else { 
		  progLayer.style.display='none';
	 }
	 toggleLinks(p);
 }
 
 function getAjaxReqObj() 
 { 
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

