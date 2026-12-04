/***************************************************************************GET
//! 
//! cfgDnUp.js
//! 
//! define variables and functions for configuration file download and upload
//!
//! author: Fwu
//!
//! created: 9/22/2011
//! last updated: 6/17/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
  
 function downloadCfg(){
     var tmp = 'a:\\htdocs\\';
     var url='cgi-bin/getDnFileNamePath';
     var xmlhttp = parent.parent.getAjaxReqObj();
   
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
	exportLog(url);
 }
 
 function exportLog(url){
    var left = (screen.width/2) - 100;
    var top = (screen.height/2) - 100;
		   
    window.open (url, 'PopWin', 'toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=5, height=5, top='+top+', left='+left);
 }	

 