/***************************************************************************GET
//! 
//! swdn.js
//! 
//! define variables and functions for software download
//!
//! author: Fwu
//!
//! created: 5/26/2011
//! last updated: 8/16/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

 function showSearchNoRslt(){
     parent.headerview.location='HeaderBar.html';
	 parent.signalview.polling_stop(); 
     parent.signalview.polling_start(0);
 }
    
 function checkDnSw(urlIndicator){
	 var msg = 'Website is down, please check the latest software upgrade later';
     var url='cgi-bin/getWebPage?url='.concat(urlIndicator);	 
	 var xmlhttp = parent.parent.getAjaxReqObj();
	 
     xmlhttp.open('GET.html',url,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState==4 && xmlhttp.status==200){ 
        
    	var resp = null;  
        try{
        	resp=xmlhttp.responseText; 
        }catch(e){
      	   //
        }
       
	    if (resp!=null && isOK(resp) == 'YES'){	    	
	    	var swlistHtml="<div style='overflow:auto; width:400px; height:90px;'>";
	    	swlistHtml+=getParsePgContent(resp); 
	    	swlistHtml+="</div>";
	        
	    	var d = document.getElementById('swUpgradeLst');
	        d.innerHTML = swlistHtml;
            scrollToBtm();
        }else{
	        alert(msg);
	    }  
    }else{ 
        alert(msg);
        xmlhttp.abort();
    }  
  }
 
  function isOK(resp){
      
	  var isOK = 'NO';
      var resppairs = resp.split('^');
      var err = resppairs[2];
	  
	  if (err=='OK'){
	     isOK ='YES';
	  }
	  
	  return isOK;
  }	
	
  function getParsePgContent(resp){
 
      var resppairs = resp.split('^');
      var pgContent = resppairs[0];
      var ipUrl=resppairs[1];  		     
      var newIpUrl='<a href=\"'.concat(ipUrl);
      var pos1= pgContent.indexOf("<li>");
      var pos2= pgContent.indexOf("</li>");
      var pos3 = pgContent.indexOf("</ul>");
    
      if (pos1!= -1){
        pgContent='<ul>'+pgContent.substring(pos2+5, pos3+5);     
      }
                  
      return pgContent.replace(/<a href=\"/g,newIpUrl);
  }
  
  function scrollToBtm(){
	 var doch=document.body.scrollHeight;
	 var clienth=document.body.clientHeight;
	 var moveDist=(doch-clienth);
  
	 if(doch>clienth){
	    window.scrollTo(0,moveDist);
	 }
  }
 



	
  
 
 
 	